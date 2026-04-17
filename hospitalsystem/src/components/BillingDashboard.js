import React, { useState } from "react";
import axios from "axios";
import "./hospital.css";

function BillingDashboard() {
  const [patientId, setPatientId] = useState("");
  const [billDetails, setBillDetails] = useState(null);
  const [message, setMessage] = useState("");
  const agentName = localStorage.getItem("billing_name") || "Agent";

  const fetchBill = async () => {
    if (!patientId) {
      setMessage("Please enter Patient ID");
      return;
    }
    setMessage("");
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/billing/${patientId}/`);
      setBillDetails(res.data);
    } catch (err) {
      console.error(err);
      setMessage("Patient records not found or error calculating bill.");
      setBillDetails(null);
    }
  };

  const printInvoice = () => {
    window.print();
  };
  const [showQR, setShowQR] = useState(false);
  
    
  

  return (
    <div className="dashboard-wrapper billing-dashboard">
      <div className="navbar">
        <h2>🧾 Billing & Revenue</h2>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <button onClick={() => window.print()} className="no-print" style={{ background: "var(--pro-accent)", borderColor: "var(--pro-accent)", color: "white" }}>
            Print Invoice
          </button>
          <button onClick={() => {
            localStorage.removeItem("billing_id");
            window.location.href = "/";
          }}>
            Logout
          </button>
        </div>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>
        
        {/* PATIENT SEARCH */}
        <div className="card no-print">
          <h3>💰 Invoice Generator</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Search for a patient to generate their consolidated hospital bill.</p>
          <div style={{ display: 'flex', gap: '10px', maxWidth: '500px' }}>
            <input
              type="number"
              placeholder="Enter Patient ID (e.g., 123456)"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
            <button className="primary-btn" style={{ width: 'auto' }} onClick={fetchBill}>Generate Bill</button>
          </div>
        </div>

        {billDetails && (
          <div className="card invoice-container" style={{ animation: 'fadeIn 0.5s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h1 style={{ color: 'var(--primary)', fontWeight: 800 }}>INVOICE</h1>
                <p style={{ color: 'var(--text-muted)' }}>Date: {new Date().toLocaleDateString()}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h3>Hospital Management System</h3>
                <p>123 Healthcare Way, Medcity</p>
                <p>Contact: +1 (555) HMS-HEALTH</p>
              </div>
            </div>

            <div style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '12px' }}>
                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.8rem', textTransform: 'uppercase' }}>BILL TO:</h4>
                <p><strong>Name:</strong> {billDetails.patient_name}</p>
                <p><strong>Patient ID:</strong> {billDetails.patient_id}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.8rem', textTransform: 'uppercase' }}>STATUS:</h4>
                <p style={{ color: 'var(--accent)', fontWeight: 800 }}>UNPAID / PENDING</p>
              </div>
            </div>

            <table className="invoice-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Details</th>
                  <th style={{ textAlign: 'right' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {/* Doctor Fees */}
                {billDetails.doctor_details.map((d, i) => (
                  <tr key={`dr-${i}`}>
                    <td>Doctor Consultation</td>
                    <td>Dr. {d.name}</td>
                    <td style={{ textAlign: 'right' }}>₹{parseFloat(d.fee).toFixed(2)}</td>
                  </tr>
                ))}

                {/* Test Charges */}
                {billDetails.test_details.map((t, i) => (
                  <tr key={`test-${i}`}>
                    <td>Diagnostic Test</td>
                    <td>{t.name}</td>
                    <td style={{ textAlign: 'right' }}>₹{parseFloat(t.cost).toFixed(2)}</td>
                  </tr>
                ))}

                {/* Medicine Costs */}
                {billDetails.medicine_details.map((m, i) => (
                  <tr key={`med-${i}`}>
                    <td>Medication</td>
                    <td>{m.medicine}</td>
                    <td style={{ textAlign: 'right' }}>₹{parseFloat(m.cost) || 0 > 0 ? parseFloat(m.cost).toFixed(2) : "0.00*"}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: '2rem', textAlign: 'right' }}>
              <div className="invoice-total">
                <span style={{ marginRight: '2rem', color: 'var(--text-muted)', fontSize: '1rem' }}>GRAND TOTAL:</span>
                <span style={{ color: 'var(--primary)', fontSize: '2rem' }}>₹{parseFloat(billDetails.total_bill).toFixed(2)}</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>* Medicines marked 0.00 might need pharmacy cost verification.</p>
            </div>

            <div className="no-print" style={{ marginTop: '3rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="primary-btn" style={{ width: '150px', background: 'var(--secondary)' }} onClick={printInvoice}>Print Invoice</button>
              <button onClick={() => setShowQR(true)}>
                 Proceed Payment
              </button>
            </div>
          </div>
        )}

        {message && <p className="message error no-print">{message}</p>}

      </div>

      <style>
        {`
          @media print {
            .no-print { display: none !important; }
            body { background: white; padding: 0; }
            .card { box-shadow: none; border: none; padding: 0; }
            .dashboard-wrapper { padding: 0; }
          }
        `}
      </style>
      {showQR && (
  <div className="payment-box">
    <h3>Scan & Pay</h3>

    <img 
      src="/my scan.jpeg"  
      alt="QR Payment"
      className="qr-image"
    />

    <p>UPI ID: abhishekns142-1@okaxis</p>
  </div>
  )}
    </div>
   
  );
}

export default BillingDashboard;
