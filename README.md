# Multi-Tier Web Application

A full-stack **React + FastAPI + MySQL** web application demonstrating a clean 3-tier architecture ready for AWS deployment.

```
React (Vite) ──▶ FastAPI (Python) ──▶ MySQL 8.0 (Docker)
  :5173              :8000                :3306
```

---

## 🏗️ Architecture

| Tier       | Technology       | Port  |
|------------|-----------------|-------|
| Frontend   | React + Vite    | 5173  |
| Backend    | FastAPI + SQLAlchemy | 8000 |
| Database   | MySQL 8.0 (Docker) | 3306 |

---

## 📋 Prerequisites

- **Docker & Docker Compose** — for the MySQL database
- **Python 3.10+** — for the backend
- **Node.js 18+** — for the frontend
- **Git** — version control

---

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/Multi-tier-webapp.git
cd Multi-tier-webapp
```

### 2. Start the MySQL database

```bash
docker-compose up -d
```

Verify it's running:

```bash
docker-compose ps
```

### 3. Start the Python backend

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment variables
cp .env.example .env            # Edit .env if needed (defaults work with docker-compose)

# Run the API server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at **http://localhost:8000**.  
Interactive docs at **http://localhost:8000/docs**.

### 4. Start the React frontend

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

The app will be available at **http://localhost:5173**.

---

## 🧪 Running Tests

### Backend tests

```bash
cd backend
source venv/bin/activate
pip install -r test_requirements.txt   # Only needed once
pytest -v
```

Tests use an in-memory SQLite database — no MySQL required.

---

## 📁 Project Structure

```
/Multi-tier-webapp
  ├── /frontend                # React application (Vite)
  │    ├── /src
  │    │    ├── App.jsx        # Main component with CRUD UI
  │    │    ├── api.js         # API client module
  │    │    └── index.css      # Design system & styles
  │    ├── /public
  │    ├── package.json
  │    ├── .env.example        # VITE_API_BASE_URL
  │    └── vite.config.js
  │
  ├── /backend                 # Python API (FastAPI)
  │    ├── /app
  │    │    ├── config.py      # Environment-based settings
  │    │    ├── database.py    # SQLAlchemy engine & session
  │    │    ├── models.py      # ORM models
  │    │    ├── schemas.py     # Pydantic validation schemas
  │    │    └── routes.py      # API endpoints
  │    ├── /tests
  │    │    └── test_api.py    # Unit tests
  │    ├── main.py             # FastAPI entry point
  │    ├── requirements.txt
  │    ├── test_requirements.txt
  │    └── .env.example
  │
  ├── docker-compose.yml       # Local MySQL only
  ├── .github/workflows/
  │    └── deploy.yml          # CI/CD pipeline (placeholder)
  ├── .gitignore
  └── README.md
```

---

## 🔌 API Endpoints

| Method   | Endpoint            | Description        |
|----------|--------------------|--------------------|
| `GET`    | `/api/health`      | Health check       |
| `GET`    | `/api/items`       | List all items     |
| `GET`    | `/api/items/{id}`  | Get item by ID     |
| `POST`   | `/api/items`       | Create a new item  |
| `DELETE` | `/api/items/{id}`  | Delete an item     |

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

| Variable       | Default      | Description          |
|---------------|-------------|----------------------|
| `DB_HOST`      | `localhost`  | MySQL host           |
| `DB_PORT`      | `3306`       | MySQL port           |
| `DB_NAME`      | `app_db`     | Database name        |
| `DB_USER`      | `app_user`   | Database user        |
| `DB_PASSWORD`  | `app_pass`   | Database password    |
| `SECRET_KEY`   | `change-me`  | App secret key       |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed origins |

### Frontend (`frontend/.env`)

| Variable            | Default                  | Description    |
|--------------------|--------------------------|----------------|
| `VITE_API_BASE_URL` | `http://localhost:8000`  | Backend API URL |

---

## 🚢 Production Notes

The backend `app` object is importable by **Gunicorn** for production:

```bash
gunicorn main:app -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

No code changes required — the `if __name__ == '__main__'` block is only used for local development.

---

## 📄 License

MIT
