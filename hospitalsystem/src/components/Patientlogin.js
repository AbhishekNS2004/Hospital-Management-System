import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import './hospital.css';

function PatientLogin() {
  const [form, setForm] = useState({
    patient_id: "",
    password: ""
  });
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    if (!form.patient_id || !form.password) {
        setMessage("⚠️ Please enter both credentials.");
        setMessageType("error");
        return;
    }
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/patient/login/",
        {
          patient_id: Number(form.patient_id),
          password: form.password
        }
      );
      setMessage("✅ Welcome back! Securely logging you in...");
      setMessageType("success");
      localStorage.setItem("patient_id", res.data.patient_id);
      setTimeout(() => navigate("/patient-dashboard"), 1200);
    } catch (err) {
      setMessage("❌ Invalid Patient ID or Password. Please try again.");
      setMessageType("error");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="hms-auth-root">
      <div className="hms-page">
        <div className="hms-card">
          {/* Icon */}
          <div className="hms-card-icon">⚡</div>

          <h2 className="hms-card-title">Patient Login</h2>
          <p className="hms-card-subtitle">Securely access your medical portal and history.</p>

          {/* Patient ID */}
          <div className="hms-form-group">
            <label className="hms-label">Patient ID</label>
            <input
              id="patient_id"
              name="patient_id"
              type="number"
              placeholder="e.g. 100001"
              className="hms-input"
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
          </div>

          {/* Password */}
          <div className="hms-form-group">
            <label className="hms-label">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              className="hms-input"
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
          </div>

          {/* Login */}
          <button
            id="login-btn"
            onClick={handleLogin}
            className="hms-btn-primary"
          >
            Sign In →
          </button>

          {/* Message */}
          {message && (
            <p className={`hms-message ${messageType}`}>{message}</p>
          )}

          <div className="hms-divider">or</div>

          <div className="hms-card-footer">
            New to City Hospital?{" "}
            <Link to="/patient-register">Create an account</Link>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/" style={{ fontSize: '0.75rem', opacity: 0.7 }}>← Back to Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientLogin;