# 🚀 AI Career Copilot & Resume Analyzer

An intelligent full-stack web application built with React, Python Flask, SQLAlchemy ORM, and TiDB Cloud, powered by OpenAI / Groq AI API. This platform parses resumes, evaluates job readiness, and provides actionable AI-driven career insights.

## ✨ Key Features

✔️ **Secure User Authentication** – Complete signup and login workflow with password hashing and protected routes.
✔️ **AI-Powered Resume & Profile Analysis** – Upload PDF resumes (parsed via PyPDF2) to get instant ATS feedback, skill gap analysis, and improvement suggestions via OpenAI / Groq LLM.
✔️ **Cloud-Native Database** – Persistent storage for user profiles and analysis history using TiDB Serverless Cloud and SQLAlchemy ORM.
✔️ **Interactive & Responsive Dashboard** – Clean, fast UI built with React and Vite for seamless user experience.
✔️ **RESTful API Architecture** – Modular Flask backend with clear separation of database models, AI logic, and routes.

## 🛠️ Tech Stack

* **Frontend:** React.js, Vite, JavaScript (ES6+), HTML5, CSS3
* **Backend:** Python 3, Flask, Flask-CORS, SQLAlchemy ORM, PyMySQL, PyPDF2
* **Database:** TiDB Cloud (MySQL-compatible serverless database)
* **AI Integration:** OpenAI / Groq API (LLM inference)
* **Version Control:** Git & GitHub

## 📂 Project Structure

```text
AI_Resume_copilot/
├── BACKEND/
│   ├── ai.py              # OpenAI / Groq API integration & prompt logic
│   ├── app.py             # Main Flask application & API routes
│   ├── db.py              # TiDB Cloud database & SQLAlchemy setup
│   ├── models.py          # Database tables & ORM schema definitions
│   └── .env               # Environment variables (ignored in Git)
│
├── FRONTED/
│   ├── public/            # Static assets
│   ├── src/               # React components, pages, and styles
│   ├── index.html         # Entry HTML file
│   └── package.json       # Frontend dependencies
│
├── .gitignore             # Ignored files (venv, node_modules, .env)
└── README.md              # Project documentation
```

---

## ⚙️ Local Setup & Installation


### 1. Clone the Repository

```bash
git clone https://github.com/rupalikeshri15-collab/AI_Resume_copilot.git
cd AI_Resume_copilot
``` 
### 2. Backend Setup (Flask + TiDB)

```bash
cd BACKEND
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Install required packages
pip install flask flask-cors sqlalchemy pymysql python-dotenv openai PyPDF2
```

Create a `.env` file inside the BACKEND folder and add your credentials:
```env
GROQ_API_KEY=your_api_key
DATABASE_URL=mysql+pymysql://user:password@host:4000/database_name
SECRET_KEY=your_secret_key
```
Run the Flask server:
```bash
python app.py
```

### 3. Frontend Setup (React + Vite)

Open a new terminal and navigate to the frontend folder:
```bash
cd FRONTED
npm install
npm run dev
```
The application will now be running at `http://localhost:5173`.

---

## 🔌 Core API Endpoints


| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/signup` | Register a new user account |
| `POST` | `/api/login` | Authenticate user and create session |
| `POST` | `/api/analyze` | Analyze PDF resume via AI |

---

## 🔮 Future Enhancements

* Live deployment on Render (Backend) and Vercel (Frontend)
* Multi-format export (Download AI feedback as PDF)
* Job description matching score calculator
