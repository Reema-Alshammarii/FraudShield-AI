import re
from contextlib import asynccontextmanager
from typing import Annotated
import os
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from psycopg.errors import UniqueViolation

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
    initialize_reports_table,
    resolve_alert,
    save_prediction_record,
    update_user_password,
    update_user_role,
)

from security import (
    create_access_token,
    verify_access_token,
    verify_password,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_reports_table()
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

    user_id = verify_access_token(credentials.credentials)

    if user_id is None:
        raise unauthorized

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT user_id, name, email, role
                FROM users
                WHERE user_id = %s
                """,
                (user_id,),
            )

            user = cursor.fetchone()

    finally:
        connection.close()

    if user is None:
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


@app.get("/", tags=["System"])
def home():
    return {
        "message": "FraudShield AI API is running",
        "status": "success",
    }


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

    token = create_access_token(new_user[0])

    return {
        "message": "User registered successfully",
        "token": token,
        "token_type": "bearer",
        "user": user_data,
    }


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
        authenticated_user["user_id"]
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


@app.get(
    "/auth/me",
    tags=["Authentication"],
)
def read_current_user(current_user: CurrentUser):
    return current_user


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
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return {
        "message": "Password changed successfully"
    }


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


@app.get(
    "/transactions",
    tags=["Transactions"],
)
def list_transactions(current_user: CurrentUser):
    return get_all_transactions(
        user_id=current_user["id"],
        is_admin=current_user["role"] == "admin",
    )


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