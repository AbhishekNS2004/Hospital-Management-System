import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import './hospital.css';

function Userregistration() {
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    disease: "",
    password: "",
  });
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState("");
  const [tokenNumber, setTokenNumber] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.age || !form.gender) {
      setMessage("⚠️ Please fill in all required fields.");
      setMessageType("error");
      return;
    }
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/admin/create-patient/", form);
      setPatientId(res.data.patient_id);
      setTokenNumber(res.data.token_number || "Awaiting");
      setMessage("✅ Registration successful!");
      setMessageType("success");
    } catch (err) {
      console.error(err);
      setMessage("❌ Registration failed. Please try again.");
      setMessageType("error");
    }
  };

  return (
    <div className="hms-auth-root">
      <div className="hms-page">
        <div className="hms-card" style={{ maxWidth: '600px' }}>
          {/* Icon */}
          <div className="hms-card-icon">⚡</div>

          <h2 className="hms-card-title">Join Us</h2>
          <p className="hms-card-subtitle">Complete your medical profile to generate your Patient ID.</p>

          {!patientId ? (
            <>
              <div className="hms-grid-form">
                {/* Name */}
                <div className="hms-form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="hms-label">Full Name</label>
                  <input
                    id="reg-name"
                    name="name"
                    placeholder="e.g. John Doe"
                    className="hms-input"
                    onChange={handleChange}
                  />
                </div>

                {/* Age */}
                <div className="hms-form-group">
                  <label className="hms-label">Age</label>
                  <input
                    id="reg-age"
                    name="age"
                    type="number"
                    placeholder="Age"
                    className="hms-input"
                    onChange={handleChange}
                  />
                </div>

                {/* Gender */}
                <div className="hms-form-group">
                  <label className="hms-label">Gender</label>
                  <select
                    id="reg-gender"
                    name="gender"
                    className="hms-input"
                    onChange={handleChange}
                    defaultValue=""
                    style={{ appearance: 'auto' }}
                  >
                    <option value="" disabled>Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Disease */}
                <div className="hms-form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="hms-label">Primary Medical Concern (Optional)</label>
                  <input
                    id="reg-disease"
                    name="disease"
                    placeholder="e.g. Routine Checkup"
                    className="hms-input"
                    onChange={handleChange}
                  />
                </div>

                {/* Password */}
                <div className="hms-form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="hms-label">Password</label>
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    placeholder="Choose a strong password"
                    className="hms-input"
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                id="register-btn"
                onClick={handleSubmit}
                className="hms-btn-primary"
              >
                Create Account →
              </button>
            </>
          ) : (
            <div style={{ animation: 'slideUp 0.8s ease' }}>
               <div className="hms-message success" style={{ marginBottom: '1.5rem' }}>
                 Congratulations! Your medical profile is active.
               </div>
               
               <div className="hms-patient-id-badge">
                 <div style={{ position: 'relative', zIndex: 1 }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                     <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--hms-primary)' }}>PATIENT CARD</div>
                     <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>CITY HOSPITAL</div>
                   </div>
                   
                   <div style={{ marginBottom: '1.5rem' }}>
                      <div className="label">Patient Name</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{form.name}</div>
                   </div>

                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                      <div>
                        <div className="label">Registration ID</div>
                        <div className="id-value">{patientId}</div>
                      </div>
                      <div>
                        <div className="label">Access Token</div>
                        <div className="id-value" style={{ color: 'var(--hms-secondary)' }}>{tokenNumber}</div>
                      </div>
                   </div>
                 </div>
               </div>

               <button 
                 className="hms-btn-primary" 
                 onClick={() => navigate('/patient-login')}
                 style={{ background: 'white', color: 'var(--hms-primary)', border: '1px solid var(--hms-primary)' }}
               >
                 Proceed to Login
               </button>
            </div>
          )}

          {/* Message */}
          {!patientId && message && (
            <p className={`hms-message ${messageType}`}>{message}</p>
          )}

          <div className="hms-divider">or</div>

          <div className="hms-card-footer">
            Already have an account?{" "}
            <Link to="/patient-login">Sign in</Link>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/" style={{ fontSize: '0.75rem', opacity: 0.7 }}>← Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Userregistration;