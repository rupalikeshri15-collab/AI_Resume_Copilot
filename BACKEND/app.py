import os
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from dotenv import load_dotenv
from db import Base, engine, SessionLocal
import models
import PyPDF2
import docx
import json
from ai import analyzer_resume

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "fallback-secret-key")

app.config.update(
    SESSION_COOKIE_SAMESITE="None",
    SESSION_COOKIE_SECURE=True,
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "https://vercel.app",
]

CORS(app, supports_credentials=True, origins=allowed_origins)

@app.after_request
def add_cors_headers(response):
    origin = request.headers.get("Origin")
    if origin and (origin in allowed_origins or origin.endswith(".vercel.app")):
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    return response


Base.metadata.create_all(bind=engine)

@app.route("/api/signup", methods=["POST"])
def signup():
    try:
        data = request.get_json()
        db = SessionLocal()
        if db.query(models.User).filter_by(email=data["email"]).first():
            return jsonify({"error": "User already exists"}), 400
        user = models.User(email=data["email"], password=data["password"])
        db.add(user)
        db.commit()
        return jsonify({"message": "Signup successful"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/login", methods=["POST"])
def login():
    try:
        data = request.get_json()
        db = SessionLocal()
        user = db.query(models.User).filter_by(email=data["email"], password=data["password"]).first()
        if user:
            session["user"] = user.email
            return jsonify({"user": user.email})
        return jsonify({"error": "Invalid email or password"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/me", methods=["GET"])
def get_me():
    if "user" in session:
        return jsonify({"user": session["user"]})
    return jsonify({"user": None}), 401

@app.route("/api/analyze", methods=["POST"])
def analyze():
    if "user" not in session:
        return jsonify({"error": "Please login first"}), 401

    user_goal = request.form.get("role")
    resume_text = request.form.get("resume", "")
    file = request.files.get("file")

    if file and file.filename != "":
        if file.filename.endswith(".pdf"):
            pdf_reader = PyPDF2.PdfReader(file)
            resume_text = "".join(page.extract_text() or "" for page in pdf_reader.pages)
        elif file.filename.endswith(".docx"):
            doc = docx.Document(file)
            resume_text = "\n".join(para.text for para in doc.paragraphs)

    if not resume_text or not user_goal:
        return jsonify({"error": "Resume aur Target Role dono zaroori hain"}), 400

    result = analyzer_resume(resume_text, user_goal)

    db = SessionLocal()
    user = db.query(models.User).filter_by(email=session["user"]).first()
    report = models.Reports(user_id=user.id, resume_text=resume_text, result=json.dumps(result))
    db.add(report)
    db.commit()

    return jsonify(result)

@app.route("/api/history", methods=["GET"])
def history():
    if "user" not in session:
        return jsonify({"error": "Please login first"}), 401
    db = SessionLocal()
    user = db.query(models.User).filter_by(email=session["user"]).first()
    reports = db.query(models.Reports).filter_by(user_id=user.id).all()
    output = []
    for r in reports:
        try:
            parsed = json.loads(r.result)
        except:
            parsed = {}
        output.append({"id": r.id, "resume": r.resume_text[:150], "result": parsed})
    return jsonify(output)

@app.route("/api/logout", methods=["POST"])
def logout():
    session.pop("user", None)
    return jsonify({"message": "Logged out"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
