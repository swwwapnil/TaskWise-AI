# TaskWise AI

TaskWise AI is a full-stack AI-powered task and knowledge management system built with FastAPI, React, MySQL, and semantic search.

It has two roles: Admin and User. Admin can assign tasks, upload knowledge documents, and view analytics. Users can view their assigned tasks, mark them as completed, and search uploaded documents using AI-powered search.

The main idea of this project is to keep tasks, documents, and useful knowledge in one place so users can work faster and find relevant information easily.

---

## Features

- JWT-based login
- Admin and User role-based access
- Admin can create and assign tasks
- User can view and complete assigned tasks
- Admin can upload `.txt` documents
- AI-powered semantic search using embeddings
- Activity logging for key actions
- Basic analytics for tasks and searches
- React frontend connected with FastAPI backend

---

## Tech Stack

### Backend

- Python
- FastAPI
- MySQL
- SQLAlchemy
- JWT Authentication
- ChromaDB
- Sentence Transformers
- Uvicorn

### Frontend

- React.js
- Vite
- Axios
- CSS

---

## Project Structure

```text
TaskWise-AI/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── seed.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── sample_documents/
│   └── sample.txt
│
├── README.md
└── .gitignore
```

---

## Main APIs

| API | Purpose |
|---|---|
| `/auth/login` | User login and JWT token generation |
| `/tasks/` | Create, view, and filter tasks |
| `/tasks/{task_id}/complete` | Mark task as completed |
| `/documents/upload` | Upload knowledge documents |
| `/documents/` | View uploaded documents |
| `/search/` | Search uploaded documents using AI |
| `/analytics/` | View task and search analytics |

---

## AI Search Flow

When an Admin uploads a `.txt` document, the text is split into smaller chunks. These chunks are converted into embeddings using Sentence Transformers and stored in ChromaDB.

When a user searches something, the query is also converted into an embedding. The system compares it with stored document embeddings and returns the most relevant result.

---

## Database Setup

This project uses MySQL.

Create the database first:

```sql
CREATE DATABASE ai_task_system;
```

Update the database URL inside:

```text
backend/app/database.py
```

Example:

```python
DATABASE_URL = "mysql+pymysql://root:your_mysql_password@localhost/ai_task_system"
```

Replace `your_mysql_password` with your local MySQL password.

---

## Backend Setup

Go to the backend folder:

```bash
cd backend
```

Create virtual environment:

```bash
python -m venv venv
```

Activate virtual environment:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Run backend server:

```bash
python -m uvicorn app.main:app --reload
```

Backend will run on:

```text
http://127.0.0.1:8000
```

Swagger API docs:

```text
http://127.0.0.1:8000/docs
```

---

## Seed Default Users

After setting up the backend, run this command from the backend folder:

```bash
python seed.py
```

Default login details:

```text
Admin: admin@gmail.com / admin123
User: user@gmail.com / user123
```

---

## Frontend Setup

Go to the frontend folder:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Run frontend:

```bash
npm run dev
```

Frontend usually runs on:

```text
http://localhost:5173
```

If this port is busy, Vite may run it on `5174`.

---

## Sample Document

A sample file is added for testing document upload and AI search:

```text
sample_documents/sample.txt
```

Upload this file from the Admin dashboard and try searches like:

```text
refund policy
who can upload documents
task progress
```

---

## Dynamic Filtering

The task API supports basic filtering.

Examples:

```text
/tasks/?status=completed
/tasks/?status=pending
/tasks/?assigned_to=2
```

---

## Notes

The following folders are not pushed to GitHub because they are generated locally:

```text
backend/venv/
frontend/node_modules/
backend/chroma_db/
backend/app/uploads/
__pycache__/
```

These can be recreated using setup commands and document upload.

---

## Future Improvements

- Add PDF and DOCX upload support
- Add task deadline and priority
- Add user creation from Admin dashboard
- Add better analytics charts
- Add document delete and update options

---

## Project Summary

TaskWise AI is a role-based task and knowledge management system where Admin can manage tasks and documents, while Users can complete assigned tasks and search documents using AI-powered semantic search.