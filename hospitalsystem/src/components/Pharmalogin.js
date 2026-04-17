import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./hospital.css";

function Pharmalogin() {
  const [form, setForm] = useState({
    pharmacy_id: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/pharmacy/login/",
        {
          pharmacy_id: form.pharmacy_id,
          password: form.password
        }
      );

      setMessage("Login Successful ✅");
      localStorage.setItem("pharmacy_id", res.data.pharmacy_id);
      navigate("/pharmacy-dashboard");
    } catch (err) {
      console.error(err.response?.data);
      setMessage(err.response?.data?.error || "Login Failed ❌");
    }
  };

  return (
    <div className="login-page pharma">
      <div className="login-card">
        <h2>Pharmacy Portal</h2>
        <p style={{ color: 'var(--pro-text-muted)', marginBottom: '2rem' }}>Authenticate to manage medicine dispensing</p>
        
        <div style={{ marginBottom: '1.25rem' }}>
          <label className="label">PHARMACY ID</label>
          <input
            type="text"
            name="pharmacy_id"
            placeholder="Enter Pharmacy ID"
            value={form.pharmacy_id}
            onChange={handleChange}
          />
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label className="label">PASSWORD</label>
          <input
            type="password"
            name="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
          />
        </div>

        <button className="primary-btn" onClick={handleLogin}>Log In</button>

        {message && <p className={`message ${message.includes("Failed") ? "error" : "success"}`}>{message}</p>}
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <a href="/" style={{ color: 'var(--pharma-accent)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>← Back to Homepage</a>
        </div>
      </div>
    </div>
  );
}

export default Pharmalogin;