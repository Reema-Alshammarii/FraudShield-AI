import os
import re
import logging
from contextlib import asynccontextmanager
from typing import Annotated
from urllib.parse import urlencode

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from psycopg.errors import UniqueViolation

from email_service import send_email
from ai_model.predict_helper import predict_transaction

from database import (
    authenticate_user,
    create_report,
    create_user,
    get_all_alerts,
    get_all_reports,
    get_all_transactions,
    get_all_users,
    get_average_risk,
    get_db_connection,
    get_fraud_alerts_count,
    get_fraud_trend,
    get_recent_transactions,
    get_risk_distribution,
    get_total_transactions,
    get_user_password_hash,
    check_password_reset_rate_limit,
    initialize_password_reset_rate_limits_table,
    initialize_password_reset_table,
    initialize_reports_table,
    cleanup_password_reset_rate_limits,
    resolve_alert,
    save_prediction_record,
    update_user_password,
    update_user_role,
    get_user_by_email,
    save_password_reset_token,
    reset_user_password,
)

from security import (
    create_access_token,
    verify_access_token,
    verify_password,
    generate_password_reset_token,
)


logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_reports_table()
    initialize_password_reset_table()
    initialize_password_reset_rate_limits_table()
    cleanup_password_reset_rate_limits()
    yield


app = FastAPI(
    title="FraudShield AI API",
    description="Secure Backend API for FraudShield AI",
    version="1.0.0",
    lifespan=lifespan,
)


allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]

frontend_origins = os.getenv("FRONTEND_URL", "")

allowed_origins.extend(
    origin.strip().rstrip("/")
    for origin in frontend_origins.split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Authorization", "Content-Type"],
)


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
):
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required or token expired",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise unauthorized

    token_data = verify_access_token(credentials.credentials)

    if token_data is None:
        raise unauthorized

    user_id, token_version = token_data

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT user_id, name, email, role, token_version
                FROM users
                WHERE user_id = %s
                """,
                (user_id,),
            )

            user = cursor.fetchone()

    finally:
        connection.close()

    if user is None or user[4] != token_version:
        raise unauthorized

    return {
        "id": user[0],
        "name": user[1],
        "email": user[2],
        "role": user[3],
    }


def require_admin(
    current_user: Annotated[
        dict,
        Depends(get_current_user),
    ],
):
    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator permission required",
        )

    return current_user


CurrentUser = Annotated[dict, Depends(get_current_user)]
AdminUser = Annotated[dict, Depends(require_admin)]


# ==================================================
# System
# ==================================================


@app.get("/", tags=["System"])
def home():
    return {
        "message": "FraudShield AI API is running",
        "status": "success",
    }


# ==================================================
# User Registration
# ==================================================


class UserRegister(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str


@app.post(
    "/auth/register",
    status_code=201,
    tags=["Authentication"],
)
@app.post(
    "/register",
    status_code=201,
    include_in_schema=False,
)
def register_user(user: UserRegister):
    try:
        new_user = create_user(
            user.name,
            str(user.email),
            user.password,
        )

    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Email already registered",
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        )

    user_data = {
        "id": new_user[0],
        "name": new_user[1],
        "email": new_user[2],
        "role": new_user[3],
    }

    token = create_access_token(
        new_user[0],
        new_user[4],
    )

    return {
        "message": "User registered successfully",
        "token": token,
        "token_type": "bearer",
        "user": user_data,
    }


# ==================================================
# User Login
# ==================================================


class UserLogin(BaseModel):
    email: EmailStr
    password: str


@app.post(
    "/auth/login",
    tags=["Authentication"],
)
@app.post(
    "/login",
    include_in_schema=False,
)
def login_user(user: UserLogin):
    authenticated_user = authenticate_user(
        str(user.email),
        user.password,
    )

    if authenticated_user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(
        authenticated_user["user_id"],
        authenticated_user["token_version"],
    )

    return {
        "message": "Login successful",
        "token": token,
        "token_type": "bearer",
        "user": {
            "id": authenticated_user["user_id"],
            "name": authenticated_user["name"],
            "email": authenticated_user["email"],
            "role": authenticated_user["role"],
        },
    }


# ==================================================
# Current User
# ==================================================


@app.get(
    "/auth/me",
    tags=["Authentication"],
)
def read_current_user(current_user: CurrentUser):
    return current_user


# ==================================================
# Change Password
# ==================================================


class ChangePasswordInput(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str


@app.post(
    "/auth/change-password",
    tags=["Authentication"],
)
def change_password(
    data: ChangePasswordInput,
    current_user: CurrentUser,
):
    stored_hash = get_user_password_hash(
        current_user["id"]
    )

    if stored_hash is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    if not verify_password(
        data.current_password,
        stored_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect",
        )

    if data.new_password != data.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="New passwords do not match",
        )

    if data.new_password == data.current_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password",
        )

    password = data.new_password

    if not 8 <= len(password) <= 15:
        raise HTTPException(
            status_code=422,
            detail="Password must be between 8 and 15 characters",
        )

    if not re.search(r"[A-Z]", password):
        raise HTTPException(
            status_code=422,
            detail="Password must contain an uppercase letter",
        )

    if not re.search(r"[a-z]", password):
        raise HTTPException(
            status_code=422,
            detail="Password must contain a lowercase letter",
        )

    if not re.search(r"[0-9]", password):
        raise HTTPException(
            status_code=422,
            detail="Password must contain a number",
        )

    if not re.search(r"[^A-Za-z0-9\s]", password):
        raise HTTPException(
            status_code=422,
            detail="Password must contain a special character",
        )

    updated = update_user_password(
        current_user["id"],
        data.new_password,
        stored_hash,
    )

    if not updated:
        raise HTTPException(
            status_code=409,
            detail="Password has changed. Please sign in again.",
        )

    return {
        "message": "Password changed successfully",
    }


# ==================================================
# AI Fraud Detection
# ==================================================


class FraudPredictionInput(BaseModel):
    Time: float

    V1: float
    V2: float
    V3: float
    V4: float
    V5: float
    V6: float
    V7: float
    V8: float
    V9: float
    V10: float

    V11: float
    V12: float
    V13: float
    V14: float
    V15: float
    V16: float
    V17: float
    V18: float
    V19: float
    V20: float

    V21: float
    V22: float
    V23: float
    V24: float
    V25: float
    V26: float
    V27: float
    V28: float

    Amount: float = Field(ge=0)


@app.post(
    "/predict",
    tags=["Fraud Detection"],
)
@app.post(
    "/transactions/predict",
    include_in_schema=False,
)
def predict_fraud(
    transaction: FraudPredictionInput,
    current_user: CurrentUser,
):
    features = transaction.model_dump()

    result = predict_transaction(features)

    saved_record = save_prediction_record(
        amount=transaction.Amount,
        features=features,
        prediction=result["prediction"],
        risk_score=result["risk_probability"],
        user_id=current_user["id"],
    )

    return {
        **result,
        "transaction_id": saved_record["transaction_id"],
        "result_id": saved_record["result_id"],
    }


# ==================================================
# Dashboard
# ==================================================


@app.get(
    "/dashboard/stats",
    tags=["Dashboard"],
)
def get_dashboard_stats(current_user: CurrentUser):
    user_id = current_user["id"]
    is_admin = current_user["role"] == "admin"

    return {
        "total": get_total_transactions(user_id, is_admin),
        "fraud_alerts": get_fraud_alerts_count(user_id, is_admin),
        "avg_risk": get_average_risk(user_id, is_admin),
        "trend": get_fraud_trend(user_id, is_admin),
        "distribution": get_risk_distribution(user_id, is_admin),
        "recent": get_recent_transactions(user_id, is_admin),
    }


# ==================================================
# Transactions
# ==================================================


@app.get(
    "/transactions",
    tags=["Transactions"],
)
def list_transactions(current_user: CurrentUser):
    return get_all_transactions(
        user_id=current_user["id"],
        is_admin=current_user["role"] == "admin",
    )


# ==================================================
# Fraud Alerts
# ==================================================


@app.get(
    "/alerts",
    tags=["Alerts"],
)
def list_alerts(current_user: CurrentUser):
    return get_all_alerts(
        user_id=current_user["id"],
        is_admin=current_user["role"] == "admin",
    )


@app.patch(
    "/alerts/{alert_id}/resolve",
    tags=["Alerts"],
)
def resolve_fraud_alert(
    alert_id: int,
    current_user: AdminUser,
):
    updated = resolve_alert(alert_id)

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Alert not found",
        )

    return {
        "message": "Alert resolved successfully",
        "alert_id": alert_id,
        "status": "Resolved",
    }


# ==================================================
# Reports
# ==================================================


class CreateReportInput(BaseModel):
    days: int = Field(ge=1, le=365)


@app.post(
    "/reports",
    status_code=201,
    tags=["Reports"],
)
def generate_report(
    data: CreateReportInput,
    current_user: CurrentUser,
):
    try:
        return create_report(
            days=data.days,
            user_id=current_user["id"],
            is_admin=current_user["role"] == "admin",
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        )


@app.get(
    "/reports",
    tags=["Reports"],
)
def list_reports(current_user: CurrentUser):
    return get_all_reports(
        user_id=current_user["id"],
        is_admin=current_user["role"] == "admin",
    )


# ==================================================
# User Management
# ==================================================


@app.get(
    "/users",
    tags=["Users"],
)
def list_users(current_user: AdminUser):
    users = get_all_users()

    return [
        {
            "id": user[0],
            "name": user[1],
            "email": user[2],
            "role": user[3],
        }
        for user in users
    ]


class UpdateUserRoleInput(BaseModel):
    role: str


@app.patch(
    "/users/{user_id}",
    tags=["Users"],
)
def change_user_role(
    user_id: int,
    data: UpdateUserRoleInput,
    current_user: AdminUser,
):
    try:
        updated_user = update_user_role(
            user_id=user_id,
            role=data.role,
            admin_id=current_user["id"],
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    if updated_user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return updated_user


# ==================================================
# Password Recovery Models
# ==================================================


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=43, max_length=43)
    new_password: str = Field(min_length=8, max_length=15)
    confirm_password: str = Field(min_length=8, max_length=15)


# ==================================================
# Forgot Password
# ==================================================


@app.post(
    "/forgot-password",
    tags=["Authentication"],
)
def forgot_password(
    request: ForgotPasswordRequest,
    http_request: Request,
):
    response = {
        "message": (
            "If an account exists with this email, "
            "a password reset link will be sent."
        )
    }

    reset_url = os.getenv("PASSWORD_RESET_URL")

    if not reset_url:
        raise HTTPException(
            status_code=503,
            detail="Password reset service unavailable",
        )

    email = str(request.email).strip().lower()

    client_ip = (
        http_request.client.host
        if http_request.client
        else "unknown"
    )

    if not check_password_reset_rate_limit(
        "forgot_ip",
        client_ip,
        10,
    ):
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please try again later.",
            headers={"Retry-After": "900"},
        )

    if not check_password_reset_rate_limit(
        "forgot_email",
        email,
        3,
    ):
        return response

    user = get_user_by_email(email)

    if user is None:
        return response

    token = generate_password_reset_token()

    save_password_reset_token(
        user[0],
        token,
    )

    reset_link = (
        f"{reset_url}?{urlencode({'token': token})}"
    )

    subject = "FraudShield AI - Password Reset"

    html_content = f"""
    <h2>FraudShield AI</h2>

    <p>We received a request to reset your password.</p>

    <p>Click the link below to reset your password:</p>

    <p>
        <a href="{reset_link}">Reset Password</a>
    </p>

    <p>This link expires in 15 minutes.</p>

    <p>
        If you did not request a password reset,
        please ignore this email.
    </p>

    <p>FraudShield AI Team</p>
    """

    try:
        send_email(
            email,
            subject,
            html_content,
        )

    except Exception as error:
        logger.error(
            "Password reset email delivery failed: %s",
            type(error).__name__,
        )

    return response


# ==================================================
# Reset Password
# ==================================================


@app.post(
    "/reset-password",
    tags=["Authentication"],
)
def reset_password(
    request: ResetPasswordRequest,
    http_request: Request,
):
    client_ip = (
        http_request.client.host
        if http_request.client
        else "unknown"
    )

    if not check_password_reset_rate_limit(
        "reset_ip",
        client_ip,
        10,
    ):
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please try again later.",
            headers={"Retry-After": "900"},
        )

    if request.new_password != request.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="Passwords do not match",
        )

    password = request.new_password

    if not (
        re.search(r"[A-Z]", password)
        and re.search(r"[a-z]", password)
        and re.search(r"[0-9]", password)
        and re.search(r"[^A-Za-z0-9\s]", password)
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Password must contain an uppercase letter, "
                "a lowercase letter, a number, "
                "and a special character"
            ),
        )

    success = reset_user_password(
        request.token,
        password,
    )

    if not success:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired password reset token",
        )

    return {
        "message": "Password reset successfully",
    }