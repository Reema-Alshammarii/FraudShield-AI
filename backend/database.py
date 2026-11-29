import os
import re
import hashlib
import hmac
from datetime import datetime, timedelta, timezone
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.types.json import Jsonb

from security import (
    hash_password,
    verify_password,
    hash_reset_token,
    RESET_TOKEN_EXPIRE_MINUTES,
)


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL")
DB_NAME = os.getenv("DB_NAME", "fraudshield_ai")
DB_USER = os.getenv("DB_USER", "postgres")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_PASSWORD = os.getenv("DB_PASSWORD")





def get_db_connection():
    if DATABASE_URL:
        return psycopg.connect(
            DATABASE_URL,
            sslmode="require",
            connect_timeout=10,
        )

    if not DB_PASSWORD:
        raise RuntimeError("DB_PASSWORD is not set")

    return psycopg.connect(
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        host=DB_HOST,
        port=DB_PORT,
        connect_timeout=10,
    )



def get_all_users():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT user_id, name, email, role
                FROM users
                ORDER BY user_id
                """
            )

            return cursor.fetchall()

    finally:
        connection.close()


def update_user_role(user_id: int, role: str, admin_id: int):
    if role not in ("admin", "user"):
        raise ValueError("Invalid user role")

    if user_id == admin_id and role != "admin":
        raise ValueError(
            "You cannot remove your own administrator role"
        )

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                UPDATE users
                SET role = %s
                WHERE user_id = %s
                RETURNING user_id, name, email, role
                """,
                (role, user_id),
            )

            updated_user = cursor.fetchone()

        connection.commit()

        if updated_user is None:
            return None

        return {
            "id": updated_user[0],
            "name": updated_user[1],
            "email": updated_user[2],
            "role": updated_user[3],
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def create_user(name: str, email: str, password: str):
    name = name.strip()
    email = email.strip().lower()

    if not name:
        raise ValueError("Name is required")

    if not email:
        raise ValueError("Email is required")

    if not 8 <= len(password) <= 15:
        raise ValueError(
            "Password must be between 8 and 15 characters"
        )

    if not re.search(r"[A-Z]", password):
        raise ValueError(
            "Password must contain at least one uppercase letter"
        )

    if not re.search(r"[a-z]", password):
        raise ValueError(
            "Password must contain at least one lowercase letter"
        )

    if not re.search(r"[0-9]", password):
        raise ValueError(
            "Password must contain at least one number"
        )

    if not re.search(r"[^A-Za-z0-9\s]", password):
        raise ValueError(
            "Password must contain at least one special character"
        )

    hashed_password = hash_password(password)

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO users (
                    name,
                    email,
                    password_hash,
                    role
                )
                VALUES (%s, %s, %s, %s)
                RETURNING
                    user_id,
                    name,
                    email,
                    role,
                    token_version
                """,
                (name, email, hashed_password, "user"),
            )

            new_user = cursor.fetchone()

        connection.commit()

        return new_user

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()




def get_user_by_email(email: str):
    email = email.strip().lower()

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    user_id,
                    name,
                    email,
                    password_hash,
                    role,
                    token_version
                FROM users
                WHERE LOWER(email) = %s
                """,
                (email,),
            )

            return cursor.fetchone()

    finally:
        connection.close()


def authenticate_user(email: str, password: str):
    user = get_user_by_email(email)

    if user is None or not verify_password(password, user[3]):
        return None

    return {
        "user_id": user[0],
        "name": user[1],
        "email": user[2],
        "role": user[4],
        "token_version": user[5],
    }





def save_transaction(amount: float, features: dict):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO transactions (
                    amount,
                    transaction_time,
                    transformed_features,
                    status
                )
                VALUES (%s, CURRENT_TIMESTAMP, %s, %s)
                RETURNING transaction_id
                """,
                (amount, Jsonb(features), "Analyzed"),
            )

            transaction_id = cursor.fetchone()[0]

        connection.commit()

        return transaction_id

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def save_fraud_result(
    transaction_id: int,
    prediction: int,
    risk_score: float,
):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO fraud_results (
                    transaction_id,
                    prediction,
                    risk_score
                )
                VALUES (%s, %s, %s)
                RETURNING result_id
                """,
                (
                    transaction_id,
                    str(prediction),
                    risk_score,
                ),
            )

            result_id = cursor.fetchone()[0]

        connection.commit()

        return result_id

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def save_prediction_record(
    amount: float,
    features: dict,
    prediction: int,
    risk_score: float,
    user_id: int,
):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO transactions (
                    amount,
                    transaction_time,
                    transformed_features,
                    status,
                    user_id
                )
                VALUES (%s, CURRENT_TIMESTAMP, %s, %s, %s)
                RETURNING transaction_id
                """,
                (
                    amount,
                    Jsonb(features),
                    "Analyzed",
                    user_id,
                ),
            )

            transaction_id = cursor.fetchone()[0]

            cursor.execute(
                """
                INSERT INTO fraud_results (
                    transaction_id,
                    prediction,
                    risk_score
                )
                VALUES (%s, %s, %s)
                RETURNING result_id
                """,
                (
                    transaction_id,
                    str(prediction),
                    risk_score,
                ),
            )

            result_id = cursor.fetchone()[0]

            if prediction == 1:
                cursor.execute(
                    """
                    INSERT INTO alerts (
                        result_id,
                        severity,
                        message,
                        status
                    )
                    VALUES (%s, %s, %s, %s)
                    """,
                    (
                        result_id,
                        "High",
                        "Fraudulent transaction detected",
                        "Open",
                    ),
                )

        connection.commit()

        return {
            "transaction_id": transaction_id,
            "result_id": result_id,
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def get_all_transactions(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            query = """
                SELECT
                    t.transaction_id,
                    t.amount,
                    t.transaction_time,
                    f.risk_score,
                    f.prediction,
                    u.name
                FROM transactions t
                JOIN fraud_results f
                    ON t.transaction_id = f.transaction_id
                LEFT JOIN users u
                    ON t.user_id = u.user_id
            """

            params = ()

            if not is_admin:
                query += " WHERE t.user_id = %s"
                params = (user_id,)

            query += """
                ORDER BY
                    t.transaction_time DESC,
                    t.transaction_id DESC
            """

            cursor.execute(query, params)

            rows = cursor.fetchall()

        return [
            {
                "id": str(row[0]),
                "amount": float(row[1]),
                "time": row[2].isoformat(),
                "risk_score": float(row[3]),
                "prediction": (
                    "Fraud"
                    if str(row[4]).strip().lower() in ("1", "fraud")
                    else "Legitimate"
                ),
                "user": row[5] if row[5] else "Unknown",
            }
            for row in rows
        ]

    finally:
        connection.close()




def get_total_transactions(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            if is_admin:
                cursor.execute(
                    "SELECT COUNT(*) FROM transactions"
                )

            else:
                cursor.execute(
                    """
                    SELECT COUNT(*)
                    FROM transactions
                    WHERE user_id = %s
                    """,
                    (user_id,),
                )

            return cursor.fetchone()[0]

    finally:
        connection.close()


def get_average_risk(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            if is_admin:
                cursor.execute(
                    """
                    SELECT COALESCE(AVG(risk_score), 0)
                    FROM fraud_results
                    """
                )

            else:
                cursor.execute(
                    """
                    SELECT COALESCE(AVG(f.risk_score), 0)
                    FROM fraud_results f
                    JOIN transactions t
                        ON f.transaction_id = t.transaction_id
                    WHERE t.user_id = %s
                    """,
                    (user_id,),
                )

            return round(float(cursor.fetchone()[0]), 4)

    finally:
        connection.close()


def get_fraud_alerts_count(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            if is_admin:
                cursor.execute(
                    """
                    SELECT COUNT(*)
                    FROM alerts
                    WHERE status = %s
                    """,
                    ("Open",),
                )

            else:
                cursor.execute(
                    """
                    SELECT COUNT(*)
                    FROM alerts a
                    JOIN fraud_results f
                        ON a.result_id = f.result_id
                    JOIN transactions t
                        ON f.transaction_id = t.transaction_id
                    WHERE a.status = %s
                      AND t.user_id = %s
                    """,
                    ("Open", user_id),
                )

            return cursor.fetchone()[0]

    finally:
        connection.close()


def get_risk_distribution(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            if is_admin:
                cursor.execute(
                    "SELECT risk_score FROM fraud_results"
                )

            else:
                cursor.execute(
                    """
                    SELECT f.risk_score
                    FROM fraud_results f
                    JOIN transactions t
                        ON f.transaction_id = t.transaction_id
                    WHERE t.user_id = %s
                    """,
                    (user_id,),
                )

            scores = cursor.fetchall()

        buckets = [
            {"range": "0-25%", "count": 0},
            {"range": "25-50%", "count": 0},
            {"range": "50-75%", "count": 0},
            {"range": "75-100%", "count": 0},
        ]

        for row in scores:
            score = float(row[0])

            if score < 0.25:
                buckets[0]["count"] += 1

            elif score < 0.50:
                buckets[1]["count"] += 1

            elif score < 0.75:
                buckets[2]["count"] += 1

            else:
                buckets[3]["count"] += 1

        return buckets

    finally:
        connection.close()


def get_recent_transactions(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            query = """
                SELECT
                    t.transaction_id,
                    t.amount,
                    t.transaction_time,
                    f.risk_score,
                    f.prediction
                FROM transactions t
                JOIN fraud_results f
                    ON t.transaction_id = f.transaction_id
            """

            params = ()

            if not is_admin:
                query += " WHERE t.user_id = %s"
                params = (user_id,)

            query += """
                ORDER BY
                    t.transaction_time DESC,
                    t.transaction_id DESC
                LIMIT 6
            """

            cursor.execute(query, params)

            rows = cursor.fetchall()

        return [
            {
                "id": row[0],
                "amount": float(row[1]),
                "time": row[2].isoformat(),
                "risk_score": float(row[3]),
                "prediction": (
                    "Fraud"
                    if str(row[4]).strip().lower() in ("1", "fraud")
                    else "Legitimate"
                ),
            }
            for row in rows
        ]

    finally:
        connection.close()


def get_fraud_trend(user_id: int, is_admin: bool):
    trend = [
        {
            "day": f"{i * 6}-{(i + 1) * 6}h",
            "fraud": 0,
        }
        for i in range(8)
    ]

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT LOCALTIMESTAMP")

            now = cursor.fetchone()[0]
            start = now - timedelta(hours=48)

            query = """
                SELECT t.transaction_time
                FROM transactions t
                JOIN fraud_results f
                    ON t.transaction_id = f.transaction_id
                WHERE f.prediction = %s
                  AND t.transaction_time >= %s
                  AND t.transaction_time <= %s
            """

            params = ("1", start, now)

            if not is_admin:
                query += " AND t.user_id = %s"
                params += (user_id,)

            cursor.execute(query, params)

            rows = cursor.fetchall()

        for row in rows:
            transaction_time = row[0]

            hours = (
                transaction_time - start
            ).total_seconds() / 3600

            index = min(
                7,
                max(0, int(hours // 6)),
            )

            trend[index]["fraud"] += 1

        return trend

    finally:
        connection.close()




def create_fraud_alert(result_id: int):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO alerts (
                    result_id,
                    severity,
                    message,
                    status
                )
                VALUES (%s, %s, %s, %s)
                RETURNING alert_id
                """,
                (
                    result_id,
                    "High",
                    "Fraudulent transaction detected",
                    "Open",
                ),
            )

            alert_id = cursor.fetchone()[0]

        connection.commit()

        return alert_id

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def get_all_alerts(user_id: int, is_admin: bool):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            query = """
                SELECT
                    a.alert_id,
                    a.result_id,
                    a.severity,
                    a.message,
                    a.status,
                    f.risk_score,
                    t.amount,
                    a.created_at
                FROM alerts a
                JOIN fraud_results f
                    ON a.result_id = f.result_id
                JOIN transactions t
                    ON f.transaction_id = t.transaction_id
            """

            params = ()

            if not is_admin:
                query += " WHERE t.user_id = %s"
                params = (user_id,)

            query += " ORDER BY a.alert_id DESC"

            cursor.execute(query, params)

            rows = cursor.fetchall()

        return [
            {
                "id": row[0],
                "result_id": row[1],
                "severity": row[2],
                "message": row[3],
                "status": row[4],
                "risk_score": (
                    float(row[5])
                    if row[5] is not None
                    else None
                ),
                "amount": (
                    float(row[6])
                    if row[6] is not None
                    else None
                ),
                "created_at": (
                    row[7].isoformat()
                    if row[7] is not None
                    else None
                ),
            }
            for row in rows
        ]

    finally:
        connection.close()


def resolve_alert(alert_id: int):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                UPDATE alerts
                SET status = 'Resolved'
                WHERE alert_id = %s
                RETURNING alert_id
                """,
                (alert_id,),
            )

            updated_alert = cursor.fetchone()

        connection.commit()

        return updated_alert is not None

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()




def update_user_password(
    user_id: int,
    new_password: str,
    expected_hash: str,
):
    hashed_password = hash_password(new_password)

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                UPDATE public.users
                SET password_hash = %s,
                    token_version = token_version + 1
                WHERE user_id = %s
                  AND password_hash = %s
                RETURNING user_id
                """,
                (
                    hashed_password,
                    user_id,
                    expected_hash,
                ),
            )

            updated_user = cursor.fetchone()

            if updated_user is None:
                return False

            cursor.execute(
                """
                UPDATE public.password_reset_tokens
                SET used_at = clock_timestamp()
                WHERE user_id = %s
                  AND used_at IS NULL
                """,
                (user_id,),
            )

        connection.commit()

        return True

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def get_user_password_hash(user_id: int):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT password_hash
                FROM users
                WHERE user_id = %s
                """,
                (user_id,),
            )

            result = cursor.fetchone()

            return result[0] if result else None

    finally:
        connection.close()



def initialize_reports_table():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS reports (
                    report_id BIGSERIAL PRIMARY KEY,
                    created_by BIGINT NOT NULL
                        REFERENCES users(user_id),
                    period_days INTEGER NOT NULL
                        CHECK (period_days BETWEEN 1 AND 365),
                    start_date TIMESTAMPTZ NOT NULL,
                    end_date TIMESTAMPTZ NOT NULL,
                    total_transactions BIGINT NOT NULL,
                    fraudulent_transactions BIGINT NOT NULL,
                    legitimate_transactions BIGINT NOT NULL,
                    average_risk DOUBLE PRECISION NOT NULL,
                    total_amount NUMERIC(18, 2) NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    report_scope VARCHAR(10) NOT NULL
                        DEFAULT 'legacy'
                        CHECK (
                            report_scope IN (
                                'global',
                                'personal',
                                'legacy'
                            )
                        )
                )
                """
            )

            cursor.execute(
                """
                ALTER TABLE reports
                ADD COLUMN IF NOT EXISTS report_scope VARCHAR(10)
                NOT NULL DEFAULT 'legacy'
                CHECK (
                    report_scope IN (
                        'global',
                        'personal',
                        'legacy'
                    )
                )
                """
            )

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def create_report(
    days: int,
    user_id: int,
    is_admin: bool,
):
    if (
        isinstance(days, bool)
        or not isinstance(days, int)
        or not 1 <= days <= 365
    ):
        raise ValueError(
            "Report period must be between 1 and 365 days"
        )

    report_scope = "global" if is_admin else "personal"

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT CURRENT_TIMESTAMP"
            )

            end_date = cursor.fetchone()[0]

            start_date = end_date - timedelta(days=days)

            query = """
                SELECT
                    COUNT(t.transaction_id),
                    COUNT(t.transaction_id) FILTER (
                        WHERE f.prediction IN ('1', 'Fraud', 'fraud')
                    ),
                    COUNT(t.transaction_id) FILTER (
                        WHERE f.prediction IN (
                            '0',
                            'Legitimate',
                            'legitimate'
                        )
                    ),
                    COALESCE(AVG(f.risk_score), 0),
                    COALESCE(SUM(t.amount), 0)
                FROM transactions t
                JOIN fraud_results f
                    ON t.transaction_id = f.transaction_id
                WHERE t.transaction_time >= %s
                  AND t.transaction_time <= %s
            """

            params = (start_date, end_date)

            if not is_admin:
                query += " AND t.user_id = %s"
                params += (user_id,)

            cursor.execute(query, params)

            summary = cursor.fetchone()

            cursor.execute(
                """
                INSERT INTO reports (
                    created_by,
                    period_days,
                    start_date,
                    end_date,
                    total_transactions,
                    fraudulent_transactions,
                    legitimate_transactions,
                    average_risk,
                    total_amount,
                    report_scope
                )
                VALUES (
                    %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, %s
                )
                RETURNING
                    report_id,
                    created_by,
                    period_days,
                    start_date,
                    end_date,
                    total_transactions,
                    fraudulent_transactions,
                    legitimate_transactions,
                    average_risk,
                    total_amount,
                    created_at
                """,
                (
                    user_id,
                    days,
                    start_date,
                    end_date,
                    summary[0],
                    summary[1],
                    summary[2],
                    float(summary[3]),
                    summary[4],
                    report_scope,
                ),
            )

            row = cursor.fetchone()

        connection.commit()

        return format_report(row)

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def format_report(row):
    return {
        "id": row[0],
        "created_by": row[1],
        "days": row[2],
        "start_date": row[3].isoformat(),
        "end_date": row[4].isoformat(),
        "total_transactions": row[5],
        "fraudulent_transactions": row[6],
        "legitimate_transactions": row[7],
        "average_risk": round(float(row[8]), 4),
        "total_amount": float(row[9]),
        "created_at": row[10].isoformat(),
    }


def get_all_reports(
    user_id: int,
    is_admin: bool = False,
):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            query = """
                SELECT
                    report_id,
                    created_by,
                    period_days,
                    start_date,
                    end_date,
                    total_transactions,
                    fraudulent_transactions,
                    legitimate_transactions,
                    average_risk,
                    total_amount,
                    created_at
                FROM reports
            """

            params = ()

            if not is_admin:
                query += """
                    WHERE created_by = %s
                      AND report_scope = %s
                """

                params = (user_id, "personal")

            query += """
                ORDER BY created_at DESC, report_id DESC
            """

            cursor.execute(query, params)

            rows = cursor.fetchall()

        return [
            format_report(row)
            for row in rows
        ]

    finally:
        connection.close()





def initialize_password_reset_table():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS
                public.password_reset_tokens (
                    reset_id BIGSERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL
                        REFERENCES public.users(user_id)
                        ON DELETE CASCADE,
                    token_hash TEXT NOT NULL UNIQUE,
                    created_at TIMESTAMPTZ NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    expires_at TIMESTAMPTZ NOT NULL,
                    used_at TIMESTAMPTZ,
                    CHECK (expires_at > created_at)
                )
                """
            )

            cursor.execute(
                """
                CREATE INDEX IF NOT EXISTS
                idx_password_reset_user_id
                ON public.password_reset_tokens(user_id)
                """
            )

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()




def save_password_reset_token(
    user_id: int,
    token: str,
):
    token_hash = hash_reset_token(token)

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT user_id
                FROM public.users
                WHERE user_id = %s
                FOR UPDATE
                """,
                (user_id,),
            )

            if cursor.fetchone() is None:
                raise ValueError("User not found")

            cursor.execute(
                """
                UPDATE public.password_reset_tokens
                SET used_at = CURRENT_TIMESTAMP
                WHERE user_id = %s
                  AND used_at IS NULL
                """,
                (user_id,),
            )

            cursor.execute(
                """
                INSERT INTO public.password_reset_tokens (
                    user_id,
                    token_hash,
                    expires_at
                )
                VALUES (
                    %s,
                    %s,
                    CURRENT_TIMESTAMP
                    + (%s * INTERVAL '1 minute')
                )
                RETURNING reset_id
                """,
                (
                    user_id,
                    token_hash,
                    RESET_TOKEN_EXPIRE_MINUTES,
                ),
            )

            reset_id = cursor.fetchone()[0]

        connection.commit()

        return reset_id

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def validate_password_reset_token(token: str):
    token_hash = hash_reset_token(token)

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT user_id
                FROM public.password_reset_tokens
                WHERE token_hash = %s
                  AND used_at IS NULL
                  AND expires_at > CURRENT_TIMESTAMP
                """,
                (token_hash,),
            )

            result = cursor.fetchone()

            if result is None:
                return None

            return result[0]

    finally:
        connection.close()





def reset_user_password(
    token: str,
    new_password: str,
) -> bool:
    token_hash = hash_reset_token(token)

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT user_id
                FROM public.password_reset_tokens
                WHERE token_hash = %s
                """,
                (token_hash,),
            )

            result = cursor.fetchone()

            if result is None:
                return False

            user_id = result[0]

            cursor.execute(
                """
                SELECT user_id
                FROM public.users
                WHERE user_id = %s
                FOR UPDATE
                """,
                (user_id,),
            )

            if cursor.fetchone() is None:
                return False

            cursor.execute(
                """
                UPDATE public.password_reset_tokens
                SET used_at = clock_timestamp()
                WHERE token_hash = %s
                  AND user_id = %s
                  AND used_at IS NULL
                  AND expires_at > clock_timestamp()
                RETURNING reset_id
                """,
                (token_hash, user_id),
            )

            if cursor.fetchone() is None:
                return False

            password_hash = hash_password(new_password)

            cursor.execute(
                """
                UPDATE public.users
                SET password_hash = %s,
                    token_version = token_version + 1
                WHERE user_id = %s
                """,
                (password_hash, user_id),
            )

        connection.commit()

        return True

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def initialize_password_reset_rate_limits_table():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS
                public.password_reset_rate_limits (
                    scope VARCHAR(30) NOT NULL,
                    identifier_hash TEXT NOT NULL,
                    request_count INTEGER NOT NULL DEFAULT 1,
                    window_started_at TIMESTAMPTZ NOT NULL
                        DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY (scope, identifier_hash),
                    CHECK (request_count > 0),
                    CHECK (
                        scope IN (
                            'forgot_email',
                            'forgot_ip',
                            'reset_ip'
                        )
                    )
                )
                """
            )

            cursor.execute(
                """
                CREATE INDEX IF NOT EXISTS
                idx_reset_rate_limits_window
                ON public.password_reset_rate_limits(
                    window_started_at
                )
                """
            )

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def check_password_reset_rate_limit(
    scope: str,
    identifier: str,
    max_requests: int,
    window_minutes: int = 15,
) -> bool:
    secret = os.getenv("JWT_SECRET_KEY")

    if not secret:
        raise RuntimeError(
            "JWT_SECRET_KEY is not set"
        )

    identifier_hash = hmac.new(
        secret.encode("utf-8"),
        f"rate-limit:{scope}:{identifier}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO public.password_reset_rate_limits AS limits (
                    scope,
                    identifier_hash,
                    request_count,
                    window_started_at
                )
                VALUES (%s, %s, 1, statement_timestamp())

                ON CONFLICT (scope, identifier_hash)
                DO UPDATE SET

                    request_count = CASE
                        WHEN limits.window_started_at
                            <= statement_timestamp()
                            - (%s * INTERVAL '1 minute')
                        THEN 1
                        ELSE LEAST(
                            limits.request_count + 1,
                            %s
                        )
                    END,

                    window_started_at = CASE
                        WHEN limits.window_started_at
                            <= statement_timestamp()
                            - (%s * INTERVAL '1 minute')
                        THEN statement_timestamp()
                        ELSE limits.window_started_at
                    END

                RETURNING request_count
                """,
                (
                    scope,
                    identifier_hash,
                    window_minutes,
                    max_requests + 1,
                    window_minutes,
                ),
            )

            request_count = cursor.fetchone()[0]

        connection.commit()

        return request_count <= max_requests

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()





def cleanup_password_reset_rate_limits() -> int:
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                DELETE FROM public.password_reset_rate_limits
                WHERE window_started_at
                    < CURRENT_TIMESTAMP - INTERVAL '24 hours'
                """
            )

            deleted_count = cursor.rowcount

        connection.commit()

        return deleted_count

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()