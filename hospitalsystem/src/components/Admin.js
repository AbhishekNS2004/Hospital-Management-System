import React, { useState } from "react";
import axios from "axios";
import './hospital.css';

function Admin() {
  const [doctor, setDoctor] = useState({ name: "", password: "" });
  const [pharmacy, setPharmacy] = useState({ name: "", password: "" });
  const [diagnosis, setDiagnosis] = useState({ name: "", password: "" });
  const [billing, setBilling] = useState({ name: "", password: "" });

  const [message, setMessage] = useState("");
  const [generatedId, setGeneratedId] = useState("");

  const handleCreate = async (endpoint, data) => {
    setMessage("");
    setGeneratedId("");
    try {
      const res = await axios.post(`http://127.0.0.1:8000/api/admin/${endpoint}/`, data);
      const idKey = Object.keys(res.data).find(key => key.endsWith('_id'));
      setGeneratedId(res.data[idKey]);
      setMessage("Account Created Successfully ✅");
    } catch (err) {
      console.error(err.response?.data || err);
      setMessage("Error creating account ❌");
    }
  };

  return (
    <div className="dashboard-wrapper admin-dashboard">
      <div className="navbar">
        <h2>🛡️ Administrative Control</h2>
        <button onClick={() => window.location.href = "/"}>Exit Panel</button>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          
          {/* Create Doctor */}
          <div className="card">
            <h3>👨‍⚕️ Create Doctor Account</h3>
            <input 
              placeholder="Doctor Full Name" 
              onChange={(e) => setDoctor({ ...doctor, name: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <input 
              type="password" 
              placeholder="System Password" 
              onChange={(e) => setDoctor({ ...doctor, password: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <button className="primary-btn" onClick={() => handleCreate('create-doctor', doctor)}>Generate Doctor ID</button>
          </div>

          {/* Create Pharmacy */}
          <div className="card">
            <h3>💊 Create Pharmacy Account</h3>
            <input 
              placeholder="Pharmacy Branch Name" 
              onChange={(e) => setPharmacy({ ...pharmacy, name: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <input 
              type="password" 
              placeholder="System Password" 
              onChange={(e) => setPharmacy({ ...pharmacy, password: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <button className="primary-btn" onClick={() => handleCreate('create-pharmacy', pharmacy)}>Generate Pharmacy ID</button>
          </div>

          {/* Create Diagnosis */}
          <div className="card">
            <h3>🔬 Create Lab Account</h3>
            <input 
              placeholder="Laboratory Center Name" 
              onChange={(e) => setDiagnosis({ ...diagnosis, name: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <input 
              type="password" 
              placeholder="System Password" 
              onChange={(e) => setDiagnosis({ ...diagnosis, password: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <button className="primary-btn" onClick={() => handleCreate('create-diagnosis', diagnosis)}>Generate Lab ID</button>
          </div>

          {/* Create Billing */}
          <div className="card">
            <h3>💳 Create Billing Account</h3>
            <input 
              placeholder="Billing Agent Name" 
              onChange={(e) => setBilling({ ...billing, name: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <input 
              type="password" 
              placeholder="System Password" 
              onChange={(e) => setBilling({ ...billing, password: e.target.value })} 
              style={{ marginBottom: '1rem' }}
            />
            <button className="primary-btn" onClick={() => handleCreate('create-billing', billing)}>Generate Billing ID</button>
          </div>

        </div>

        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`} style={{ marginTop: '2rem', maxWidth: '600px', margin: '2rem auto' }}>
            {message} 
            {generatedId && <div style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>Generated ID: <strong>{generatedId}</strong></div>}
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;