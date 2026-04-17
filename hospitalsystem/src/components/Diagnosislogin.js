import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import './hospital.css';

function Diagnosislogin() {
  const [form, setForm] = useState({
    diagnosis_id: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/diagnosis/login/",
        form
      );

      setMessage("Login Successful");
      localStorage.setItem("diagnosis_id", res.data.diagnosis_id);
      setTimeout(() => navigate("/diagnosis-dashboard"), 1000);
    } catch (err) {
      console.error(err);
      setMessage("Login Failed: Unauthorized Access");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page lab">
      {/* Animated Background */}
      <div className="login-bg-particles">
        <div className="particle particle-1"></div>
        <div className="particle particle-2"></div>
        <div className="particle particle-3"></div>
        <div className="particle particle-4"></div>
      </div>

      <div className="login-card animated-card">
        <div className="login-header">
          <div className="logo-wrapper">
            <span className="logo-icon">🔬</span>
            <div className="logo-ring"></div>
          </div>
          <h2>Laboratory Login</h2>
          <p className="subtitle">Diagnostic Center & Lab Access Portal</p>
        </div>

        <div className="login-form">
          <div className="form-group animated-input-group">
            <label className="label">
              <span className="label-icon">🆔</span>
              LABORATORY ID
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                name="diagnosis_id"
                placeholder="Enter your Lab ID"
                value={form.diagnosis_id}
                onChange={handleChange}
                className="animated-input"
              />
              <span className="input-icon">👤</span>
            </div>
          </div>

          <div className="form-group animated-input-group">
            <label className="label">
              <span className="label-icon">🔒</span>
              PASSWORD
            </label>
            <div className="input-wrapper">
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                className="animated-input"
              />
              <span className="input-icon">🔐</span>
            </div>
          </div>

          <button
            className={`primary-btn login-btn ${loading ? 'loading' : ''}`}
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Verify & Login</span>
                <span className="btn-arrow">→</span>
              </>
            )}
          </button>

          {message && (
            <div className={`message-card ${message.includes("Failed") ? "error" : "success"} animated-message`}>
              <span className="message-icon">{message.includes("Failed") ? "❌" : "✅"}</span>
              <span className="message-text">{message}</span>
            </div>
          )}
        </div>

        <div className="login-footer">
          <a href="/" className="back-link">
            <span className="back-arrow">←</span>
            Back to Homepage
          </a>
        </div>

        <div className="decorative-line"></div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(5deg); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        @keyframes ripple {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }

        .animated-card {
          animation: slideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* Background Particles */
        .login-bg-particles {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(251, 191, 36, 0.1) 100%);
          animation: float 8s ease-in-out infinite;
        }

        .particle-1 {
          width: 200px;
          height: 200px;
          top: 10%;
          left: 5%;
          animation-delay: 0s;
        }

        .particle-2 {
          width: 120px;
          height: 120px;
          top: 60%;
          right: 10%;
          animation-delay: 2s;
        }

        .particle-3 {
          width: 150px;
          height: 150px;
          bottom: 15%;
          left: 15%;
          animation-delay: 4s;
        }

        .particle-4 {
          width: 100px;
          height: 100px;
          top: 40%;
          right: 25%;
          animation-delay: 1.5s;
        }

        .login-card {
          position: relative;
          z-index: 10;
          overflow: hidden;
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .logo-wrapper {
          position: relative;
          width: 100px;
          height: 100px;
          margin: 0 auto 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo-icon {
          font-size: 3.5rem;
          z-index: 1;
          animation: pulse 3s ease-in-out infinite;
        }

        .logo-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 3px solid rgba(245, 158, 11, 0.3);
          border-radius: 50%;
          animation: ripple 2s ease-out infinite;
        }

        .login-card h2 {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.85rem;
          font-weight: 800;
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .subtitle {
          color: #64748b;
          font-size: 0.95rem;
          font-weight: 500;
        }

        .login-form {
          padding: 0.5rem 0;
        }

        .animated-input-group {
          animation: fadeIn 0.5s ease-out;
        }

        .animated-input-group:nth-child(2) {
          animation-delay: 0.1s;
        }

        .label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          font-weight: 800;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }

        .label-icon {
          font-size: 0.9rem;
        }

        .input-wrapper {
          position: relative;
        }

        .animated-input {
          width: 100%;
          padding: 1rem 3rem 1rem 1.25rem;
          border: 2px solid #e2e8f0;
          border-radius: 14px;
          font-size: 1rem;
          background: #f8fafc;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .animated-input:focus {
          outline: none;
          background: white;
          border-color: #f59e0b;
          box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.15);
          transform: translateY(-2px);
        }

        .input-icon {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          font-size: 1.1rem;
          opacity: 0.5;
          transition: opacity 0.3s ease;
        }

        .animated-input:focus + .input-icon {
          opacity: 1;
        }

        .login-btn {
          width: 100%;
          padding: 1rem 1.5rem;
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          border: none;
          border-radius: 14px;
          color: white;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 1.5rem;
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3);
        }

        .login-btn:hover:not(.loading) {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(245, 158, 11, 0.4);
        }

        .login-btn:hover:not(.loading) .btn-arrow {
          transform: translateX(5px);
        }

        .btn-arrow {
          transition: transform 0.3s ease;
        }

        .login-btn.loading {
          opacity: 0.8;
          cursor: wait;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .message-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-radius: 12px;
          margin-top: 1.5rem;
          font-weight: 600;
          animation: slideUp 0.4s ease-out;
        }

        .message-card.success {
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #16a34a;
        }

        .message-card.error {
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #dc2626;
        }

        .message-icon {
          font-size: 1.3rem;
        }

        .message-text {
          font-size: 0.95rem;
        }

        .login-footer {
          margin-top: 1.5rem;
          text-align: center;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: #f59e0b;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          padding: 0.5rem 1rem;
          border-radius: 50px;
          transition: all 0.3s ease;
        }

        .back-link:hover {
          background: rgba(245, 158, 11, 0.1);
          transform: translateX(-5px);
        }

        .back-arrow {
          transition: transform 0.3s ease;
        }

        .back-link:hover .back-arrow {
          transform: translateX(-3px);
        }

        .decorative-line {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60%;
          height: 3px;
          background: linear-gradient(90deg, transparent 0%, #f59e0b 50%, transparent 100%);
          border-radius: 3px;
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 2rem 1.5rem;
          }

          .logo-wrapper {
            width: 80px;
            height: 80px;
          }

          .logo-icon {
            font-size: 2.5rem;
          }

          .login-card h2 {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}

export default Diagnosislogin;