import React, { useEffect, useState } from "react";
import axios from "axios";
import './hospital.css';

function Dashboardpatient() {
  const [patientId, setPatientId] = useState("");
  const [patient, setPatient] = useState({});
  const [history, setHistory] = useState({ notes: [], tests: [], prescriptions: [] });
  const [doctors, setDoctors] = useState([]);
  const [billSummary, setBillSummary] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");

  // Chatbot State
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  const sendMessage = async () => {
    if (!message) return;

    const userMsg = { sender: "user", text: message };

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/chatbot/", {
        message: message
      });

      const botMsg = { sender: "bot", text: res.data.reply };

      setChat([...chat, userMsg, botMsg]);
      setMessage("");
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const id = localStorage.getItem("patient_id");
    if (id) {
      setPatientId(id);
      fetchDashboardData(id);
    } else {
      window.location.href = "/";
    }
  }, []);

  const fetchDashboardData = async (id) => {
    try {
      const pRes = await axios.get(`http://127.0.0.1:8000/api/patient/${id}/`);
      setPatient(pRes.data);

      const hRes = await axios.get(`http://127.0.0.1:8000/api/history/${id}/`);
      setHistory(hRes.data);

      const dRes = await axios.get(`http://127.0.0.1:8000/api/specialists/`);
      setDoctors(dRes.data);

      const bRes = await axios.get(`http://127.0.0.1:8000/api/billing/${id}/`);
      setBillSummary(bRes.data);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    }
  };

  return (
    <div className="dashboard-wrapper">
      <div className="navbar">
        <h2>Patient Portal</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className={`primary-btn ${activeTab === 'profile' ? '' : 'btn-outline'}`}
            style={{ width: 'auto', background: activeTab === 'profile' ? 'var(--primary)' : 'transparent', color: activeTab === 'profile' ? 'white' : 'var(--primary)', border: '1px solid var(--primary)' }}
            onClick={() => setActiveTab("profile")}>Profile</button>
          <button className={`primary-btn ${activeTab === 'history' ? '' : 'btn-outline'}`}
            style={{ width: 'auto', background: activeTab === 'history' ? 'var(--primary)' : 'transparent', color: activeTab === 'history' ? 'white' : 'var(--primary)', border: '1px solid var(--primary)' }}
            onClick={() => setActiveTab("history")}>History</button>
          <button className={`primary-btn ${activeTab === 'doctors' ? '' : 'btn-outline'}`}
            style={{ width: 'auto', background: activeTab === 'doctors' ? 'var(--primary)' : 'transparent', color: activeTab === 'doctors' ? 'white' : 'var(--primary)', border: '1px solid var(--primary)' }}
            onClick={() => setActiveTab("doctors")}>Doctors</button>
          <button onClick={() => { localStorage.removeItem("patient_id"); window.location.href = "/"; }}>Logout</button>
        </div>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>

        {activeTab === "profile" && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            <div className="card">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👤</div>
              <h3>Welcome, {patient?.name}</h3>
              <div style={{ textAlign: 'left', marginTop: '1.5rem' }}>
                <p><strong>Patient ID:</strong> {patientId}</p>
                <p><strong>Token No:</strong> {patient?.token_number}</p>
                <p><strong>Age:</strong> {patient?.age}</p>
                <p><strong>Gender:</strong> {patient?.gender}</p>
                <p><strong>Condition:</strong> {patient?.disease || "N/A"}</p>
              </div>
            </div>

            <div className="card">
              <h3>💳 Billing Overview</h3>
              {billSummary ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', padding: '1rem 0' }}>
                    ₹{parseFloat(billSummary.total_bill).toFixed(2)}
                  </div>
                  <button className="primary-btn" onClick={() => window.location.href = "/billing-dashboard"}>Detailed Bill</button>
                </div>
              ) : <p>No billing data found.</p>}
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="card">
              <h3>📝 Consultation Records</h3>
              {history.notes.length > 0 ? history.notes.map((n, i) => (
                <div key={i} className="history-item">
                  <p><strong>Diagnosis Note:</strong> {n.notes}</p>
                  <small>{new Date(n.date).toLocaleString()}</small>
                </div>
              )) : <p>No consultation records found.</p>}
            </div>

            <div className="card">
              <h3>🔬 Diagnostic Reports</h3>
              {history.tests.length > 0 ? (
                <table className="invoice-table">
                  <thead><tr><th>Test</th><th>Result</th><th>Date</th></tr></thead>
                  <tbody>{history.tests.map((t, i) => (
                    <tr key={i}>
                      <td>{t.test_name}</td>
                      <td style={{ color: t.result ? 'var(--secondary)' : 'var(--accent)', fontWeight: 600 }}>
                        {t.result || "Awaiting Results..."}
                      </td>
                      <td>{new Date(t.date).toLocaleDateString()}</td>
                      
        
                    </tr>
                  ))}</tbody>
            
                </table>
              ) : <p>No diagnostic tests recorded.</p>}
            </div>

            <div className="card">
              <h3>💊 Active Prescriptions</h3>
              {history.prescriptions.length > 0 ? history.prescriptions.map((p, i) => (
                <div key={i} className="medicine-item">
                  <p><strong>{p.medicine}</strong> ({p.dosage})</p>
                  <p style={{ fontSize: '0.85rem' }}>Schedule: {p.medication_schedule || "N/A"}</p>
                  <p style={{ fontSize: '0.85rem' }}>Duration: {p.duration}</p>
                </div>
              )) : <p>No prescriptions found.</p>}
            </div>
          </div>
        )}

        {activeTab === "doctors" && (
          <div className="card">
            <h3>🏥 Our Medical Specialists</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {doctors.map((d, i) => (
                <div key={i} className="history-item" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem' }}>👨‍⚕️</div>
                  <h4 style={{ margin: '0.5rem 0' }}>Dr. {d.name}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{d.specialization}</p>
                  <div style={{ marginTop: '1rem', fontWeight: 700, color: 'var(--secondary)' }}>
                    Consultation Fee: ₹{d.consultation_fee}
                  </div>
                  <button className="primary-btn" style={{ marginTop: '1rem' }}>Request Appointment</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card">
          <h3>🤖 Hospital Assistant</h3>
          <div className="chat-box">
            {chat.map((msg, index) => (
              <div key={index} className={msg.sender}>
                {msg.text}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Ask about hospital..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ marginBottom: 0 }}
            />
            <button className="primary-btn" style={{ width: 'auto' }} onClick={sendMessage}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboardpatient;