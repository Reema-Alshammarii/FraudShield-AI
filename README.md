# FraudShield AI

## Project Overview

FraudShield AI is an intelligent financial fraud detection system that uses machine learning to identify potentially fraudulent financial transactions.

The system integrates a trained machine learning model, a secure backend API, a PostgreSQL database, and an interactive web interface to support financial transaction analysis, fraud monitoring, risk assessment, and report generation.

## Project Objectives

- Detect potentially fraudulent financial transactions using machine learning.
- Provide transaction classification and fraud risk assessment.
- Store and manage financial transactions and prediction results.
- Generate fraud alerts and analytical reports.
- Provide secure authentication and role-based access control.
- Present financial fraud statistics through an interactive dashboard.

## System Features

- User registration and authentication.
- Role-based access control.
- Interactive dashboard and analytical charts.
- Financial transaction analysis.
- Machine learning-based fraud prediction.
- Fraud risk probability and percentage.
- Transaction history and filtering.
- Fraud alert monitoring and resolution.
- Report generation and storage.
- CSV export and report printing.
- Administrator user management.
- Password management.
- Arabic and English language support.
- Light and dark themes.
- Session verification and invalid token handling.
- Real dataset samples for transaction analysis.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Machine Learning | Random Forest |
| Data Processing | Pandas, NumPy |
| Model Serialization | Joblib |
| Authentication | JWT |
| Password Hashing | Argon2 |
| Database Connectivity | Psycopg |
| API Documentation | Swagger UI |

## System Architecture

The system consists of four integrated components:

1. Frontend: Provides the user interface and communicates with the backend through REST API requests.
2. Backend: Handles authentication, authorization, business logic, database operations, and machine learning integration.
3. Machine Learning Model: Analyzes transaction features and generates fraud predictions and risk probabilities.
4. Database: Stores users, transactions, prediction results, fraud alerts, and reports.

### Data Flow

User Interface → FastAPI Backend → Machine Learning Model

FastAPI Backend ↔ PostgreSQL Database

FastAPI Backend → Prediction Results → User Interface

## Project Structure

```text
FraudShield-AI/
├── backend/
│   ├── ai_model/
│   │   ├── best_fraud_detection_model.joblib
│   │   ├── model_comparison.csv
│   │   ├── model_metadata.json
│   │   ├── predict_helper.py
│   │   ├── README.md
│   │   └── requirements.txt
│   ├── test_data/
│   ├── .env.example
│   ├── database_schema.sql
│   ├── database.py
│   ├── main.py
│   ├── requirements.txt
│   └── security.py
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── components.jsx
│   │   ├── context.jsx
│   │   ├── data.json
│   │   ├── i18n.js
│   │   ├── Layout.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── prepare_data.py
│   ├── verify_samples.py
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Machine Learning Model

The system uses a trained Random Forest classification model to detect fraudulent financial transactions.

### Dataset

The model was developed using the Credit Card Fraud Detection dataset available on Kaggle.

Dataset source:
https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud

The original creditcard.csv dataset is not included in the GitHub repository due to its large file size.

To regenerate or verify the frontend transaction samples, download the dataset from Kaggle and place the creditcard.csv file inside the frontend directory.

The trained machine learning model and generated transaction samples are already included. Downloading the original dataset is not required to run the application or perform transaction predictions.

### Dataset License and Attribution

The original Credit Card Fraud Detection dataset was provided by the Machine Learning Group at the Université Libre de Bruxelles (ULB).

Dataset source:
https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud

Database license: Open Database License (ODbL) v1.0
https://opendatacommons.org/licenses/odbl/1-0/

Contents license: Database Contents License (DbCL) v1.0
https://opendatacommons.org/licenses/dbcl/1-0/

The included transaction samples and trained machine learning model are based on this dataset.

### Model Configuration

- Selected algorithm: Random Forest.
- Training and testing split: 80% and 20%.
- Stratified data splitting.
- Class imbalance handling: RandomUnderSampler and SMOTE applied to training data only.
- Number of input features: 30.
- Model format: Joblib.

### Input Features

- Time
- V1 to V28
- Amount

### Classification

| Class | Classification |
|---|---|
| 0 | Legitimate |
| 1 | Fraudulent |

### Model Output

- Prediction.
- Classification.
- Risk probability.
- Risk percentage.

The model is integrated directly into the backend. Transaction predictions are generated using the trained machine learning model rather than simulated prediction logic.

## Database Design

The system uses PostgreSQL to manage persistent application data.

### Database Tables

| Table | Description |
|---|---|
| users | Stores user accounts, password hashes, and roles. |
| transactions | Stores financial transactions and transaction features. |
| fraud_results | Stores fraud classifications and risk scores. |
| alerts | Stores fraud alerts and their status. |
| reports | Stores generated analytical reports. |

### Database Relationships

- Users are associated with transactions.
- Transactions are associated with fraud prediction results.
- Fraud prediction results are associated with alerts.
- Users are associated with generated reports.

The database schema includes primary keys, foreign keys, unique email constraints, sequences, and report scope constraints.

## Installation Requirements

The following software is required:

- Python 3.12.
- PostgreSQL 17 with a compatible, updated psql client.
- Node.js and npm compatible with the frontend dependencies.
- Visual Studio Code or another code editor.
- A modern web browser.

The following setup instructions are intended for Windows PowerShell.

## Database Setup

Create a new PostgreSQL database named:

```text
fraudshield_ai
```

Open a terminal in the backend directory and restore the database schema using psql:

```powershell
psql -U postgres -d fraudshield_ai -v ON_ERROR_STOP=1 --single-transaction -f database_schema.sql
```

If psql is not available in the system PATH, use its full installation path.

The schema file contains the database structure without existing user accounts or transaction records.

Use an empty database when restoring the schema. Do not restore it over an existing application database.

Configure the database time zone using PostgreSQL:

```sql
ALTER DATABASE fraudshield_ai SET timezone TO 'Asia/Riyadh';
```

## Backend Installation

Open a terminal in the project root directory.

Navigate to the backend directory:

```powershell
cd backend
```

Create a Python virtual environment:

```powershell
python -m venv .venv
```

Activate the virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the required Python packages:

```powershell
python -m pip install -r requirements.txt
```

Check the installed dependencies:

```powershell
python -m pip check
```

## Backend Environment Configuration

Create the environment configuration file:

```powershell
Copy-Item .env.example .env
```

Generate a secure random JWT secret:

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Configure the backend .env file:

```env
DB_PASSWORD=your_postgresql_password
JWT_SECRET_KEY=your_generated_secret_key
DB_NAME=fraudshield_ai
```

Replace the placeholder values with the actual PostgreSQL password and the generated JWT secret.

The default database connection uses:

| Setting | Default Value |
|---|---|
| Database Host | localhost |
| Database Port | 5432 |
| Database User | postgres |
| Database Name | fraudshield_ai as configured in .env |

Never publish or share the actual backend .env file.

## Running the Backend

From the backend directory, with the virtual environment activated, run:

```powershell
python -m uvicorn main:app --reload
```

Backend API:

```text
http://localhost:8000
```

Swagger API documentation:

```text
http://localhost:8000/docs
```

## Frontend Installation

Open a new terminal in the project root directory.

Navigate to the frontend directory:

```powershell
cd frontend
```

Install the required dependencies:

```powershell
npm ci
```

Create the frontend environment configuration file:

```powershell
Copy-Item .env.example .env
```

Configure the frontend .env file:

```env
VITE_API_URL=http://localhost:8000
```

## Running the Frontend

Start the frontend development server:

```powershell
npm run dev
```

Open the application in a web browser:

```text
http://localhost:5173
```

Both the backend and frontend servers must be running for the application to operate correctly.

## User Roles and Permissions

The system supports two user roles.

| Feature | User | Administrator |
|---|---|---|
| Transaction analysis | Yes | Yes |
| Dashboard | Personal data | System-wide data |
| Transaction history | Personal data | System-wide data |
| Fraud alerts | Personal data | System-wide data |
| Generate reports | Personal reports | Global reports |
| View reports | Personal reports | All reports |
| Resolve fraud alerts | No | Yes |
| Manage user roles | No | Yes |
| Change own password | Yes | Yes |

## Administrator Account Setup

Newly registered accounts receive the standard user role.

To create the initial administrator account:

1. Register a new account through the application.
2. Open the PostgreSQL Query Tool for the fraudshield_ai database.
3. Execute the following SQL statement after replacing the example email with the registered account email.

```sql
UPDATE public.users
SET role = 'admin'
WHERE email = 'admin@example.com';
```

Verify the administrator role:

```sql
SELECT user_id, name, email, role
FROM public.users
WHERE email = 'admin@example.com';
```

Sign out and sign in again to access administrator features.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API status |
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Retrieve the authenticated user |
| POST | /auth/change-password | Change the current password |
| GET | /dashboard/stats | Retrieve dashboard statistics |
| POST | /predict | Analyze a financial transaction |
| GET | /transactions | Retrieve transaction history |
| GET | /alerts | Retrieve fraud alerts |
| PATCH | /alerts/{alert_id}/resolve | Resolve a fraud alert |
| POST | /reports | Generate a report |
| GET | /reports | Retrieve saved reports |
| GET | /users | Retrieve users |
| PATCH | /users/{user_id} | Update a user role |

Protected endpoints require a valid authentication token.

Administrator endpoints require administrator permissions.

## Security Features

- JWT-based authentication.
- Argon2 password hashing.
- Password strength validation.
- Role-based access control.
- User-specific data access restrictions.
- Parameterized database queries.
- Environment-based secret configuration.
- Restricted CORS configuration.
- Invalid and expired token handling.
- Session verification.
- Prevention of administrator self-demotion.
- Transactional storage of predictions and associated fraud alerts.

## Dataset Sample Verification

The frontend includes legitimate and fraudulent transaction samples extracted from the original dataset.

To regenerate the samples, activate the backend Python virtual environment from the frontend directory:

```powershell
..\backend\.venv\Scripts\Activate.ps1
```

Generate the dataset samples:

```powershell
python prepare_data.py
```

Verify the samples against the original dataset:

```powershell
python verify_samples.py
```

These steps are optional because the generated data.json file is already included.

## Production Build

Navigate to the frontend directory and execute:

```powershell
npm run build
```

The compiled frontend files will be generated in the dist directory.

To preview the compiled application locally:

```powershell
npm run preview
```

Open:

```text
http://localhost:4173
```

The backend must remain running.

The backend CORS configuration supports both local development and local preview origins.

The Vite preview server is intended for local build verification, not public production hosting.

## System Testing

The project has undergone local functional testing covering:

- User registration and authentication.
- Password validation and password changes.
- Database connectivity.
- Machine learning model integration.
- Legitimate and fraudulent transaction analysis.
- Transaction storage.
- Fraud alert generation and resolution.
- Dashboard statistics.
- Report generation and persistence.
- Role-based authorization.
- User-specific data isolation.
- Session restoration and recovery.
- Invalid token handling.
- Arabic and English interfaces.
- Light and dark themes.
- Frontend production build.
- Compiled frontend and backend integration.

## Troubleshooting

### Backend Connection Error

Ensure that the backend server is running on port 8000 and that the frontend API URL is configured correctly.

### Database Connection Error

Verify that PostgreSQL is running and that the database name, username, password, and port are correct.

### Authentication Error

Verify that the account credentials are correct and that the JWT secret is configured.

### CORS Error

Verify that the frontend origin is included in the backend CORS configuration.

### Machine Learning Model Error

Verify that the model file and metadata are available in the ai_model directory and that the required package versions are installed.

## Project Limitations

- The model requires the same 30 input features used during training.
- Prediction results represent model estimates and do not guarantee fraud detection accuracy.
- Fraud prevention recommendations do not automatically block real banking transactions.
- The system does not connect directly to live banking infrastructure.
- The project has been tested in a local development environment.
- Installation and database restoration on a separate clean machine have not yet been independently verified.
- Public production deployment requires additional security, infrastructure, and performance validation.

## Project Status

The system has completed its planned local implementation, component integration, functional testing, and frontend build verification.

## Academic Project

FraudShield AI was developed as a graduation project under the title:

Financial Fraud Detection Using Machine Learning.