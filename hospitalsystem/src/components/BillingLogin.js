import React, { useState } from "react";
import axios from "axios";
import "./hospital.css";

function BillingLogin() {
  const [billingId, setBillingId] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/billing/login/", {
        billing_id: billingId,
        password: password,
      });

      localStorage.setItem("billing_id", res.data.billing_id);
      localStorage.setItem("billing_name", res.data.name);
      window.location.href = "/billing-dashboard";
    } catch (err) {
      setMessage(err.response?.data?.error || "Invalid Credentials");
    }
  };

  return (
    <div className="login-page billing">
      <div className="login-card">
        <h2>Billing Department</h2>
        <p style={{ color: 'var(--pro-text-muted)', marginBottom: '2rem' }}>Access patient financial records & invoices</p>
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="label">AGENT ID</label>
            <input
              type="text"
              placeholder="Enter your Agent ID"
              value={billingId}
              onChange={(e) => setBillingId(e.target.value)}
              required
            />
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <label className="label">PASSWORD</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="primary-btn">Secure Login</button>
        </form>
        
        {message && <p className="message error">{message}</p>}
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <a href="/" style={{ color: 'var(--billing-accent)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>← Back to Homepage</a>
        </div>
      </div>
    </div>
  );
}

export default BillingLogin;
