import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./hospital.css";

function Doctorlogin() {
  const [form, setForm] = useState({
    doctor_id: "",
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
        "http://127.0.0.1:8000/api/doctor/login/",
        {
          doctor_id: Number(form.doctor_id),
          password: form.password
        }
      );

      setMessage("Login Successful");
      localStorage.setItem("doctor_id", res.data.doctor_id);
      navigate("/doctor-dashboard");
    } catch (err) {
      console.error(err);
      setMessage("Login Failed: Invalid Credentials");
    }
  };

  return (
    <div className="login-page doctor">
      <div className="login-card">
        <h2>Doctor Login</h2>
        <p style={{ color: 'var(--pro-text-muted)', marginBottom: '2rem' }}>Access your clinical dashboard and patient records</p>
        
        <div style={{ marginBottom: '1.25rem' }}>
          <label className="label">DOCTOR ID</label>
          <input
            type="text"
            name="doctor_id"
            placeholder="Enter your unique ID"
            value={form.doctor_id}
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

        <button className="primary-btn" onClick={handleLogin}>Access Portal →</button>

        {message && <p className={`message ${message.includes("Failed") ? "error" : "success"}`}>{message}</p>}
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <a href="/" style={{ color: 'var(--pro-accent)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>← Back to Homepage</a>
        </div>
      </div>
    </div>
  );
}

export default Doctorlogin;