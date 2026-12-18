import { useState, useEffect } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  withCredentials: true,
});

const toArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string" && val.trim()) return [val];
  if (val && typeof val === "object") return Object.values(val).flat();
  return [];
};


export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [resume, setResume] = useState("");
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [historyList, setHistoryList] = useState([]);

  useEffect(() => {
    api.get("/api/me")
      .then((res) => {
        if (res.data.user) {
          setUser(res.data.user);
          setPage("dashboard");
        }
      })
      .catch(() => {});
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (page === "signup") {
        await api.post("/api/signup", { email, password });
        alert("Account created successfully! Please log in.");
        setPage("login");
      } else {
        const res = await api.post("/api/login", { email, password });
        setUser(res.data.user);
        setPage("dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Network Error");
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData();
    formData.append("role", role);
    formData.append("resume", resume);
    if (file) formData.append("file", file);

    try {
      const res = await api.post("/api/analyze", formData);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    setPage("history");
    try {
      const res = await api.get("/api/history");
      setHistoryList(res.data);
    } catch (err) {
      setError("Failed to load history");
    }
  };

  const handleLogout = async () => {
    await api.post("/api/logout");
    setUser(null);
    setResult(null);
    setPage("login");
  };

  if (!user) {
    return (
      <div className="auth-box">
        <h2>{page === "login" ? "Welcome Back" : "Create Account"}</h2>
        <p className="sub-text">AI Career Copilot — React Edition</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleAuth}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="primary-btn">
            {page === "login" ? "Login" : "Sign Up"}
          </button>
        </form>
        <p className="switch-link">
          {page === "login" ? (
            <>Don't have an account? <span onClick={() => setPage("signup")}>Sign Up</span></>
          ) : (
            <>Already have an account? <span onClick={() => setPage("login")}>Login</span></>
          )}
        </p>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar">
        <h1>AI Career Copilot</h1>
        <div className="nav-links">
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => setPage("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={page === "history" ? "active" : ""}
            onClick={loadHistory}
          >
            History
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container">
        {page === "dashboard" && (
          <>
            <h2 style={{ marginBottom: "16px" }}>Welcome, {user}</h2>
            <div className="card">
              <h3>Resume Analyser</h3>
              {error && <div className="error-msg">{error}</div>}
              <form onSubmit={handleAnalyze}>
                <textarea
                  placeholder="Paste your resume text here (optional)..."
                  value={resume}
                  onChange={(e) => setResume(e.target.value)}
                />
                <p style={{ marginTop: "12px", fontSize: "14px", color: "#475569" }}>
                  OR upload PDF / DOCX file:
                </p>
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <input
                  type="text"
                  placeholder="What do you want to become? (e.g. Backend Engineer)"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? "Analysing with AI..." : "Analyse Resume"}
                </button>
              </form>
            </div>

            {result && (
              <div className="card">
                {result.error && <div className="error-msg">{result.error}</div>}
                <h3>Matched Skills</h3>
                <div className="badge-list">
                  {toArray(result.skills).map((s, i) => (
                    <span key={i} className="badge-green">{s}</span>
                  ))}
                </div>

                <h3>Missing Skills</h3>
                <div className="badge-list">
                  {toArray(result.missing_skills).map((s, i) => (
                    <span key={i} className="badge-red">{s}</span>
                  ))}
                </div>

                <h3>Learning Roadmap</h3>
                <ul className="clean-list">
                  {toArray(result.roadmap).map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>

                <h3>Interview Questions</h3>
                <ul className="clean-list">
                  {toArray(result.interview_questions).map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {page === "history" && (
          <>
            <h2 style={{ marginBottom: "16px" }}>Analysis History</h2>
            {error && <div className="error-msg">{error}</div>}
            {(!Array.isArray(historyList) || historyList.length === 0) && (
              <p>No analysis history found yet.</p>
            )}
            {(Array.isArray(historyList) ? historyList : []).map((item, idx) => {
              const resData = item?.result || {};
              return (
                <div className="card" key={item?.id || idx}>
                  <p style={{ color: "#475569", marginBottom: "12px" }}>
                    <strong>Resume Preview:</strong> {item?.resume || ""}...
                  </p>
                  <h4>Matched Skills</h4>
                  <div className="badge-list">
                    {toArray(resData.skills).map((s, i) => (
                      <span key={i} className="badge-green">{String(s)}</span>
                    ))}
                  </div>
                  <h4>Missing Skills</h4>
                  <div className="badge-list">
                    {toArray(resData.missing_skills).map((s, i) => (
                      <span key={i} className="badge-red">{String(s)}</span>
                    ))}
                  </div>
                  <h4>Roadmap</h4>
                  <ul className="clean-list">
                    {toArray(resData.roadmap).map((r, i) => (
                      <li key={i}>{String(r)}</li>
                  ))}
                  </ul>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}


