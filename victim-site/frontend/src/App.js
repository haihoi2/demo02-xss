import { useEffect, useState } from "react";

const API_BASE = "http://localhost:8000";

function App() {
  const [subject, setSubject] = useState("");
  const [msg, setMsg] = useState("Chua tim kiem.");
  const [results, setResults] = useState([]);

  const runSearch = async (nextSubject) => {
    const res = await fetch(
      `${API_BASE}/api/search?subject=${encodeURIComponent(nextSubject)}`,
      { credentials: "include" }
    );
    const data = await res.json();
    setMsg(data.msg || "");
    setResults(data.data || []);
  };

  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const fromUrl = qs.get("subject") || "";
    setSubject(fromUrl);
    if (fromUrl) {
      runSearch(fromUrl);
    }
  }, []);

  const login = async () => {
    await fetch(`${API_BASE}/login`, { credentials: "include" });
    alert("Dang nhap thanh cong. Cookie session_id da duoc set.");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = subject.trim();
    const nextUrl = next ? `/?subject=${encodeURIComponent(next)}` : "/";
    window.history.pushState({}, "", nextUrl);
    if (next) {
      await runSearch(next);
    } else {
      setMsg("Chua tim kiem.");
      setResults([]);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Trang quan ly diem (Victim Site)</h1>
      <p>Demo Reflected XSS tai luong tim kiem mon hoc.</p>
      <p style={{ fontSize: 13, color: "#555" }}>
        Luu y: payload dang &lt;script&gt;...&lt;/script&gt; chen qua innerHTML{" "}
        <strong>khong chay</strong> tren hau het browser — dung &lt;img onerror=...&gt; trong lab.
      </p>

      <button onClick={login} style={{ marginBottom: 16 }}>
        Dang nhap
      </button>

      <form onSubmit={onSubmit}>
        <input
          style={{ width: "100%", padding: 8 }}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Nhap mon hoc, VD: Toan"
        />
        <button type="submit" style={{ marginTop: 8 }}>
          Tim kiem
        </button>
      </form>

      <hr />
      <h2>Ket qua</h2>
      <div style={{ padding: 10, background: "#f6f6f6", border: "1px solid #ddd" }}>
        <div dangerouslySetInnerHTML={{ __html: msg }} />
      </div>

      <ul>
        {results.map((item, idx) => (
          <li key={`${item.name}-${idx}`}>
            {item.name} - {item.subject} - {item.grade}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
