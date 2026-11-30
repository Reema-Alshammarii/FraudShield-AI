
# FraudShield AI

## Project Overview

FraudShield AI is an intelligent financial fraud detection system that uses machine learning to identify potentially fraudulent financial transactions.

The system integrates a trained machine learning model, a secure backend API, a PostgreSQL database, an email service, and an interactive web interface to support financial transaction analysis, fraud monitoring, risk assessment, and report generation.

## Project Objectives

- Detect potentially fraudulent financial transactions using machine learning.
- Provide transaction classification and fraud risk assessment.
- Store and manage financial transactions and prediction results.
- Generate fraud alerts and analytical reports.
- Provide secure authentication and role-based access control.
- Present financial fraud statistics through an interactive dashboard.
- Provide secure account recovery and password management.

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
- Email-based password recovery.
- Secure password reset links.
- Password reset token expiration.
- Single-use password reset tokens.
- Previous reset token invalidation.
- Password recovery rate limiting.
- Session invalidation after password changes.
- Arabic and English language support.
- Light and dark themes.
- Responsive user interface.
- Session verification and invalid token handling.
- Real dataset samples for transaction analysis.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Cloud Database | Neon |
| Machine Learning | Random Forest |
| Data Processing | Pandas, NumPy |
| Model Serialization | Joblib |
| Authentication | JWT |
| Password Hashing | Argon2 |
| Reset Token Hashing | SHA-256 |
| Rate Limit Identifier Hashing | HMAC-SHA256 |
| Database Connectivity | Psycopg |
| Email Service | Brevo |
| API Documentation | Swagger UI |
| Version Control | Git |
| Source Code Repository | GitHub |
| Backend Deployment Platform | Render |
| Frontend Deployment Platform | Vercel |

## System Architecture

The system consists of five integrated components:

1. Frontend: Provides the user interface and communicates with the backend through REST API requests.
2. Backend: Handles authentication, authorization, business logic, database operations, account recovery, and machine learning integration.
3. Machine Learning Model: Analyzes transaction features and generates fraud predictions and risk probabilities.
4. Database: Stores users, transactions, prediction results, fraud alerts, reports, password reset tokens, and rate limit records.
5. Email Service: Delivers password recovery emails containing secure password reset links.

### Data Flow

User Interface → FastAPI Backend → Machine Learning Model

FastAPI Backend ↔ PostgreSQL Database

FastAPI Backend → Prediction Results → User Interface

FastAPI Backend → Brevo Email API → User Email

User Email → Password Reset Page → FastAPI Backend → PostgreSQL Database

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
│   │   └── fraud_sample.json
│   ├── .env.example
│   ├── database_schema.sql
│   ├── database.py
│   ├── email_service.py
│   ├── main.py
│   ├── requirements.txt
│   └── security.py
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Alerts.jsx
│   │   │   ├── Analyze.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── PasswordRecoveryLayout.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Transactions.jsx
│   │   │   └── Users.jsx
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
│   ├── scripts/
│   │   ├── prepare_data.py
│   │   └── verify_samples.py
│   ├── vercel.json
│   └── vite.config.js
├── .gitattributes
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

The trained machine learning model and generated transaction samples are included in the project. Downloading the original dataset is not required to run the application or perform transaction predictions.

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
- Approximate model file size: 1.78 MiB.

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

Neon provides the cloud-hosted PostgreSQL database. The backend also supports a local PostgreSQL connection through environment configuration.

### Database Tables

| Table | Description |
|---|---|
| users | Stores user accounts, password hashes, roles, and token versions. |
| transactions | Stores financial transactions and transaction features. |
| fraud_results | Stores fraud classifications and risk scores. |
| alerts | Stores fraud alerts and their status. |
| reports | Stores generated analytical reports. |
| password_reset_tokens | Stores hashed password reset tokens, expiration times, and usage status. |
| password_reset_rate_limits | Stores persistent password recovery request limits. |

### Database Relationships

- Users are associated with transactions.
- Transactions are associated with fraud prediction results.
- Fraud prediction results are associated with alerts.
- Users are associated with generated reports.
- Users are associated with password reset tokens.

The database schema includes primary keys, foreign keys, unique email constraints, sequences, report scope constraints, token expiration constraints, and rate limit constraints.

## Installation Requirements

- Python 3.12.
- Node.js and npm compatible with the frontend dependencies.
- A PostgreSQL database hosted locally or through Neon.
- PostgreSQL 17 with a compatible, updated psql client for local schema restoration.
- A Brevo account with a verified sender and transactional email API key for password recovery.
- Git.
- Visual Studio Code or another code editor.
- A modern web browser.

The following local setup instructions are intended for Windows PowerShell.

## Database Setup

### Option 1: Neon Cloud PostgreSQL

Create a PostgreSQL database using Neon.

Initialize an empty database using the provided database_schema.sql file and a compatible PostgreSQL client.

Configure the backend DATABASE_URL environment variable using the database connection string provided by Neon.

The backend uses an SSL-enabled database connection when DATABASE_URL is configured.

Do not expose the database connection string publicly.

### Option 2: Local PostgreSQL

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

The database time zone may be configured using PostgreSQL:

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
DATABASE_URL=
DB_NAME=fraudshield_ai
DB_USER=postgres
DB_HOST=localhost
DB_PORT=5432
DB_PASSWORD=your_postgresql_password
JWT_SECRET_KEY=your_generated_secret_key
FRONTEND_URL=
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_email
BREVO_SENDER_NAME=FraudShield AI
PASSWORD_RESET_URL=http://localhost:5173/reset-password
```

Replace the placeholder values with the appropriate configuration values.

For Neon, configure DATABASE_URL with the cloud database connection string.

For local PostgreSQL, leave DATABASE_URL empty and configure the local database credentials.

Configure the Brevo API key and verified sender email to enable password recovery.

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

Localhost password reset links must be opened on the device running the frontend development server.

## Email Service Configuration

The system uses the Brevo Transactional Email API to deliver password recovery emails.

To configure the email service:

1. Create a Brevo account.
2. Configure and verify a sender email address.
3. Generate a transactional email API key.
4. Configure BREVO_API_KEY in the backend environment.
5. Configure BREVO_SENDER_EMAIL and BREVO_SENDER_NAME.
6. Configure PASSWORD_RESET_URL with the frontend password reset page URL.

Email delivery is handled by email_service.py.

The Brevo API key must remain on the backend and must never be included in frontend source code or public configuration.

## Password Recovery

The system provides email-based account recovery.

### Password Recovery Workflow

1. The user selects Forgot Password.
2. The user submits an email address.
3. The backend applies password recovery rate limits.
4. The backend returns a generic response to avoid directly revealing whether an account exists.
5. For an eligible registered account, the backend generates a secure random reset token.
6. The token is hashed using SHA-256 before database storage.
7. Previous unused reset tokens for the account are invalidated.
8. A password reset link is delivered through Brevo.
9. The user opens the link and enters a new password.
10. The backend validates the token and password requirements.
11. The new password is hashed using Argon2 and stored in the database.
12. The reset token is marked as used.
13. Existing authentication sessions are invalidated.
14. The user is redirected to the login page.

### Password Reset Token Security

- Cryptographically secure random token generation.
- SHA-256 token hashing.
- Fifteen-minute expiration period.
- Single-use token enforcement.
- Previous token invalidation.
- Database-backed token validation.
- Atomic password update and token consumption.
- Invalid and expired token rejection.

### Password Recovery Rate Limiting

| Operation | Limit |
|---|---|
| Password recovery requests per email | 3 requests per 15 minutes |
| Password recovery requests per IP | 10 requests per 15 minutes |
| Password reset requests per IP | 10 requests per 15 minutes |

Rate limit records are stored in PostgreSQL.

Rate limit identifiers are protected using HMAC-SHA256.

Expired rate limit records are periodically eligible for cleanup, with cleanup performed during backend startup.

## Authentication and Session Security

The system uses JSON Web Tokens for authenticated API requests.

Access tokens expire after 60 minutes.

Each user account has a token_version value stored in the database.

The current token version is included in newly issued authentication tokens and validated during protected API requests.

When a user changes or resets their password, the token version is incremented. Previously issued tokens with an outdated version are rejected.

After a successful password change or reset, the frontend clears the current authentication session and redirects the user to the login page.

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
| Password recovery | Yes | Yes |

## Administrator Account Setup

Newly registered accounts receive the standard user role.

To create the initial administrator account:

1. Register a new account through the application.
2. Open the PostgreSQL Query Tool or Neon SQL Editor.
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

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | / | API status | Public |
| POST | /auth/register | Register a user | Public |
| POST | /auth/login | Authenticate a user | Public |
| POST | /forgot-password | Request a password reset link | Public |
| POST | /reset-password | Reset a password | Public |
| GET | /auth/me | Retrieve the authenticated user | Authenticated |
| POST | /auth/change-password | Change the current password | Authenticated |
| GET | /dashboard/stats | Retrieve dashboard statistics | Authenticated |
| POST | /predict | Analyze a financial transaction | Authenticated |
| GET | /transactions | Retrieve transaction history | Authenticated |
| GET | /alerts | Retrieve fraud alerts | Authenticated |
| PATCH | /alerts/{alert_id}/resolve | Resolve a fraud alert | Administrator |
| POST | /reports | Generate a report | Authenticated |
| GET | /reports | Retrieve saved reports | Authenticated |
| GET | /users | Retrieve users | Administrator |
| PATCH | /users/{user_id} | Update a user role | Administrator |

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
- SSL-enabled cloud database connectivity.
- Invalid and expired token handling.
- Session verification.
- Password recovery using secure random tokens.
- SHA-256 password reset token hashing.
- HMAC-SHA256 rate limit identifier hashing.
- Password reset token expiration.
- Single-use password reset tokens.
- Previous reset token invalidation.
- Generic password recovery responses.
- Database-backed password recovery rate limiting.
- Session invalidation after password changes.
- Prevention of administrator self-demotion.
- Transactional storage of predictions and associated fraud alerts.
- Git exclusion rules for sensitive configuration files.
- Git exclusion rules for temporary database test scripts.
- Frontend security headers configured for Vercel deployment.
- Referrer policy configured to prevent referrer information disclosure.
- Frame embedding restrictions.
- MIME type sniffing protection.

## Dataset Sample Verification

The frontend includes legitimate and fraudulent transaction samples extracted from the original dataset.

To regenerate the samples, activate the backend Python virtual environment from the frontend directory:

```powershell
..\backend\.venv\Scripts\Activate.ps1
```

Generate the dataset samples:

```powershell
python scripts/prepare_data.py
```

Verify the samples against the original dataset:

```powershell
python scripts/verify_samples.py
```

These steps are optional because the generated data.json file is already included.

Both dataset utility scripts are organized in the frontend/scripts directory. The original creditcard.csv file must be placed in the frontend directory when regenerating or verifying samples.

Both scripts passed Python syntax verification after relocation. Full dataset sample verification was not repeated because the original dataset was unavailable in the current local project directory.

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

## Cloud Deployment

The project is configured for deployment using the following services:

| Service | Purpose |
|---|---|
| GitHub | Source code hosting and version control |
| Render | Backend API and machine learning model hosting |
| Vercel | Frontend application hosting |
| Neon | Cloud PostgreSQL database |
| Brevo | Transactional email delivery |

### Backend Deployment on Render

Configure a Python web service connected to the GitHub repository.

Use the following service configuration:

| Setting | Value |
|---|---|
| Root Directory | backend |
| Runtime | Python |
| Build Command | pip install -r requirements.txt |
| Start Command | uvicorn main:app --host 0.0.0.0 --port $PORT |

Configure a Python 3.12 runtime compatible with the project dependencies.

Configure the following backend environment variables:

```env
DATABASE_URL=your_neon_connection_string
JWT_SECRET_KEY=your_generated_secret_key
FRONTEND_URL=https://your-frontend-domain
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_email
BREVO_SENDER_NAME=FraudShield AI
PASSWORD_RESET_URL=https://your-frontend-domain/reset-password
```

Replace the placeholder values with the actual deployment configuration.

The database schema must be initialized before starting the application.

### Frontend Deployment on Vercel

Connect the GitHub repository to Vercel.

Use the following project configuration:

| Setting | Value |
|---|---|
| Framework | Vite |
| Root Directory | frontend |
| Install Command | npm ci |
| Build Command | npm run build |
| Output Directory | dist |

Configure the frontend environment variable:

```env
VITE_API_URL=https://your-backend-domain
```

Replace the placeholder with the actual Render backend URL.

The vercel.json file provides single-page application routing and additional security headers.

### Deployment Integration

After configuring both services:

1. Configure VITE_API_URL with the deployed backend URL.
2. Configure FRONTEND_URL with the deployed frontend origin.
3. Configure PASSWORD_RESET_URL with the deployed frontend password reset page.
4. Verify the Neon database connection.
5. Verify the Brevo email configuration.
6. Deploy or redeploy the backend and frontend services.
7. Verify the deployed application using its public HTTPS URL.

Production password reset links must use the deployed frontend URL instead of localhost.

## System Testing

The project has undergone local functional testing covering:

- User registration and authentication.
- Password validation and password changes.
- Database connectivity.
- Cloud PostgreSQL connectivity.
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
- Brevo email delivery.
- Password reset token generation and hashing.
- Password reset token storage.
- Previous reset token invalidation.
- Expired token rejection.
- Invalid token rejection.
- Successful password reset.
- Password reset token reuse rejection.
- Old password rejection after password reset.
- Authentication using the new password.
- Database-backed rate limit logic.
- Frontend password recovery integration.
- Session invalidation after password changes.
- Arabic and English interfaces.
- Light and dark themes.
- Frontend production build.
- Compiled frontend and backend integration.
- Git exclusion verification for sensitive files.
- Git history verification for the primary environment files.
- Python dependency consistency verification.
- Machine learning model file size verification.

### Deployed Application Testing

The deployed application was functionally tested through its public HTTPS URL.

The following production functional tests were reported as successful:

- User registration and authentication.
- Dashboard statistics and visualization.
- Machine learning-based transaction analysis.
- Transaction history and fraud alerts.
- Report generation and export.
- Administrator user management.
- Password changes.
- Email-based password recovery.
- Password reset token reuse rejection.
- Arabic and English language switching.
- Light and dark theme switching.
- Mobile responsiveness.

The backend and frontend deployments were completed successfully on Render and Vercel, respectively.

These functional testing results do not constitute an independent production security audit.

## Troubleshooting

### Backend Connection Error

Ensure that the backend server is running and that the frontend API URL is configured correctly.

### Database Connection Error

For Neon, verify DATABASE_URL and the database connection settings.

For local PostgreSQL, verify that PostgreSQL is running and that the database name, username, password, and port are correct.

### Authentication Error

Verify that the account credentials are correct and that the JWT secret is configured.

If the password has recently changed, sign in again to obtain a valid authentication token.

### CORS Error

Verify that the frontend origin is included in the backend CORS configuration.

### Machine Learning Model Error

Verify that the model file and metadata are available in the ai_model directory and that the required package versions are installed.

### Password Recovery Email Error

Verify the Brevo API key, verified sender configuration, email address, and service availability.

Check the spam folder if the email is not visible in the inbox.

Password recovery responses do not confirm whether a specific account exists or whether an email was successfully delivered.

### Invalid Password Reset Link

Password reset links expire after 15 minutes and can only be used once.

Request a new password reset link if the previous link has expired, has already been used, or has been invalidated.

If the reset page is refreshed after its token has been removed from the browser URL, reopen the original email link or request a new link.

### Localhost Password Reset Link

Localhost refers to the device opening the link.

During local development, open the password reset link on the device running the frontend development server.

For public deployment, configure PASSWORD_RESET_URL with the deployed frontend HTTPS URL.

### Too Many Requests

Password recovery and password reset requests are subject to rate limiting.

Wait until the applicable rate limit window has expired before submitting another request.

## Project Limitations

- The model requires the same 30 input features used during training.
- Prediction results represent model estimates and do not guarantee fraud detection accuracy.
- Fraud prevention recommendations do not automatically block real banking transactions.
- The system does not connect directly to live banking infrastructure.
- Email delivery depends on the availability and configuration of the external email service.
- Generic password recovery responses do not fully eliminate potential response timing differences.
- Production IP-based rate limiting depends on correct trusted proxy configuration.
- Installation and database restoration on a separate clean machine have not yet been independently verified.
- The deployed application has passed functional testing, but comprehensive production security and dependency auditing remain outside the verified scope.
- Full dataset sample verification was not repeated after relocating the dataset utility scripts because the original dataset was unavailable locally.
- Free-tier cloud hosting is subject to provider usage limits and service policies.
- The Render backend may experience an initial response delay after periods of inactivity.
- The frontend production build may produce a non-blocking JavaScript bundle size warning.
- The application is an academic project and has not undergone an independent production security audit.

## Project Status

The system has completed its planned implementation, component integration, machine learning integration, password recovery integration, local functional testing, and frontend production build verification.

The application has been successfully deployed to the cloud using Render for the backend and machine learning model, Vercel for the frontend, Neon for the PostgreSQL database, and Brevo for transactional email delivery.

Cloud database connectivity and transactional email delivery have been verified.

The deployed application is publicly accessible through its HTTPS frontend URL and operates independently of local development servers.

Production functional testing has been completed successfully based on the reported test results.

The project has completed its planned implementation and deployment scope and is ready for academic documentation, presentation, and evaluation.

The application remains an academic project and has not undergone an independent production security audit.

## Academic Project

FraudShield AI was developed as a collaborative university graduation project under the title:

**Intelligent Financial Fraud Detection System**

The project aims to detect potentially fraudulent financial transactions through an integrated web-based system that combines machine learning, backend services, database management, and an interactive user interface.

The system was developed through teamwork, with responsibilities distributed among team members across backend development, frontend development, and machine learning.

## My Role & Contributions

**Backend Developer | Full-Stack Integration & Cloud Deployment**

As a member of the graduation project team, I was fully responsible for backend development and additionally contributed to frontend development, visual redesign, system integration, security implementation, testing, and cloud deployment.

### Backend Development & Database

- Complete backend development using Python and FastAPI.
- PostgreSQL database design, implementation, integration, and management.
- RESTful API development and integration.
- Transaction processing, prediction storage, dashboard statistics, fraud alerts, and report management.

### Authentication & Security

- User authentication, authorization, and role-based access control.
- Password hashing, JWT authentication, session management, and rate limiting.
- Secure password recovery and password change functionality.
- Password reset token generation, expiration, validation, and single-use enforcement.
- Transactional email integration using Brevo.

### Machine Learning Integration

- Integration of the trained Random Forest model provided by the machine learning team.
- Development of prediction API endpoints.
- Integration of fraud prediction results and risk scores with the database and frontend.
- Functional testing and deployment of the trained model.

### Frontend Development & Visual Redesign

- Design and development of the public landing page.
- Visual redesign of the existing login page and internal application interfaces originally developed by the frontend team.
- Redesign of the website's visual identity, color palette, and overall interface styling to establish a consistent visual experience.
- Design and development of the password recovery and password reset interfaces.
- Arabic and English language support and light and dark theme compatibility for the newly developed interfaces.
- Frontend responsiveness improvements and backend API integration.
- Frontend authentication and session management integration.

### Full-Stack Integration & Cloud Deployment

- Integration of frontend, backend, database, and machine learning components.
- Backend and machine learning model deployment using Render.
- Frontend deployment using Vercel.
- Cloud PostgreSQL database configuration using Neon.
- Transactional email service configuration using Brevo.
- Environment configuration and deployment troubleshooting.

### Testing & Technical Documentation

- System testing, debugging, and troubleshooting.
- Local and deployed application functional testing.
- Production build and deployment verification.
- GitHub repository management and project organization.
- Technical documentation and README preparation.

These contributions represent my individual work within the collaborative graduation project. The original frontend implementation and machine learning model development were completed by the respective team members, while my contributions focused on complete backend development, additional frontend development, visual redesign, system integration, security, and cloud deployment.

