# Luna Women's Health & Period Tracker — FastAPI Backend

This is the production-ready FastAPI backend for **Luna**, built with PostgreSQL, SQLAlchemy 2.0, Alembic migrations, and JWT Authentication.

## Tech Stack
- **Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy 2.0
- **Migrations**: Alembic
- **Authentication**: OAuth2 with JSON Web Tokens (JWT) & bcrypt password hashing
- **Validation**: Pydantic v2

## Setup & Running Locally

### 1. Create Python Virtual Environment
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create a `.env` file inside `backend/` or update `app/config.py`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/luna_db"
SECRET_KEY="your_super_secret_jwt_key_here"
```

### 4. Run Alembic Database Migrations
To create or upgrade your PostgreSQL schema automatically:
```bash
alembic revision --autogenerate -m "Initial schema"
alembic upgrade head
```

### 5. Start FastAPI Server
```bash
uvicorn app.main:app --reload --port 8000
```
Your API will be running at `http://localhost:8000`.
- **Interactive Swagger Docs**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## API Endpoints Overview

### Authentication (`/api/v1/auth`)
- `POST /register`: Register a new user
- `POST /login`: Authenticate and receive a JWT Bearer access token
- `GET /me`: Get current authenticated user profile

### Period Logs (`/api/v1/periods`)
- `GET /`: Retrieve all tracked period cycles
- `POST /`: Log a new period (dates, flow, pain level, blood color)
- `PUT /{id}`: Update an existing period log
- `DELETE /{id}`: Delete a period record

### Daily Logs (`/api/v1/daily-logs`)
- `GET /`: Retrieve all daily logs (mood, symptoms, sleep, water, temperature)
- `GET /{date}`: Retrieve daily log for a specific date
- `POST /`: Create or update daily log

### Medications (`/api/v1/medications`)
- `GET /`: Get active and past medications
- `POST /`: Add medication reminder
- `PUT /{id}`: Toggle status or update dosage
- `DELETE /{id}`: Remove medication

### Journal (`/api/v1/journal`)
- `GET /`: Retrieve daily journal entries with tags and photos
- `POST /`: Write new journal entry
- `DELETE /{id}`: Delete entry

### For Her ❤️ (`/api/v1/for-her`)
- `GET /`: Retrieve scheduled love notes, surprise messages, reminders, comfort checklist items, and shared memories.
- `POST /`: Schedule love note or add reminder.
- `PUT /{id}` / `DELETE /{id}`: Manage special items.

### AI Insights (`/api/v1/insights`)
- `GET /`: Get personalized health and cycle predictions.
