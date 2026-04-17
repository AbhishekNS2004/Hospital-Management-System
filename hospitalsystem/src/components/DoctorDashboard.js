import React, { useState, useEffect } from "react";
import axios from "axios";
import "./hospital.css";

function Doctordashboard() {
  const [loading, setLoading] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState({ notes: [], tests: [], prescriptions: [] });
  const [notes, setNotes] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [message, setMessage] = useState("");
  const [testName, setTestName] = useState("");
  const [medicine, setMedicine] = useState("");
  const [dosage, setDosage] = useState("");
  const [duration, setDuration] = useState("");
  const [medication_schedule, setMedicationSchedule] = useState("");

  // Report viewing state
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Doctor Assistant (Chatbot) State
  const [chatMessage, setChatMessage] = useState("");
  const [chat, setChat] = useState([]);

  const sendAssistantMessage = async () => {
    if (!chatMessage) return;
    const userMsg = { sender: "user", text: chatMessage };
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/chatbot/suggest/", {
        query: chatMessage
      });

      let botText = "";
      if (res.data.suggestions && res.data.suggestions.length > 0) {
        botText = res.data.suggestions.map(s => `
CONDITION: ${s.condition}
CLASSES: ${s.drug_classes}
DOSAGES: 
${s.dosages.join('\n')}
NOTES: ${s.clinical_notes}
        `).join('\n────────────────\n');
      } else {
        botText = "No specific medical suggestions found. Try symptoms like 'Hypertension', 'Diabetes', or 'Fever'.";
      }

      setChat([...chat, userMsg, { sender: "bot", text: botText.trim() }]);
      setChatMessage("");
    } catch (err) {
      console.error(err);
      setChat([...chat, userMsg, { sender: "bot", text: "Error connecting to Assistant." }]);
    }
  };

  const searchPatient = async () => {
    if (!patientId) {
      setMessage("Please enter Patient ID");
      return;
    }
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/patient/${patientId}/`);
      setPatient(res.data);
      fetchPatientHistory(patientId);
      setMessage("");
    } catch (err) {
      console.error(err);
      setMessage("Patient not found");
      setPatient(null);
    }
  };

  const fetchPatientHistory = async (id) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/history/${id}/`);
      setHistory(res.data);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const viewReport = (test) => {
    if (test.report_url) {
      setSelectedReport(test);
      setShowReportModal(true);
    }
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setSelectedReport(null);
  };

  const addTest = async () => {
    if (!testName) {
      setMessage("Please enter a test name");
      return;
    }
    try {
      await axios.post("http://127.0.0.1:8000/api/add-test/", {
        patient_id: patient.patient_id,
        doctor_id: localStorage.getItem("doctor_id"),
        test_name: testName
      });
      setMessage("Test ordered successfully ✅");
      setTestName("");
      fetchPatientHistory(patientId); // refresh
    } catch (err) {
      console.error(err);
      setMessage("Error ordering test");
    }
  };

  const addPrescription = async () => {
    if (!medicine || !dosage || !duration) {
      setMessage("Please fill all prescription fields");
      return;
    }
    try {
      await axios.post("http://127.0.0.1:8000/api/add-prescription/", {
        patient_id: patient.patient_id,
        doctor_id: localStorage.getItem("doctor_id"),
        medicine: medicine,
        dosage: dosage,
        duration: duration,
        medication_schedule: medication_schedule
      });
      setMessage("Prescription added successfully ✅");
      setMedicine("");
      setDosage("");
      setDuration("");
      setMedicationSchedule("");
      fetchPatientHistory(patientId); // refresh
    } catch (err) {
      console.error(err);
      setMessage("Error adding prescription");
    }
  };

  const submitNotes = async () => {
    if (!notes) {
      setMessage("Please enter clinical notes");
      return;
    }
    try {
      await axios.post("http://127.0.0.1:8000/api/add-notes/", {
        patient_id: patient.patient_id,
        doctor_id: localStorage.getItem("doctor_id"),
        notes: notes,
        consultation_fee: consultationFee || 0
      });
      setMessage("Clinical notes and fee recorded ✅");
      setNotes("");
      setConsultationFee("");
      fetchPatientHistory(patientId); // refresh
    } catch (err) {
      console.error(err);
      setMessage("Error saving notes and fee");
    }
  };

  return (
    <div className="dashboard-wrapper doctor-dashboard">
      {/* Animated Background Particles */}
      <div className="doctor-dashboard-bg">
        <div className="floating-particle particle-1"></div>
        <div className="floating-particle particle-2"></div>
        <div className="floating-particle particle-3"></div>
        <div className="floating-particle particle-4"></div>
      </div>

      <div className="navbar animated-fade-in">
        <div className="navbar-content">
          <span className="navbar-icon">👨‍⚕️</span>
          <h2>Clinical Dashboard</h2>
        </div>
        <div className="navbar-actions">
          <div className="doctor-badge">
            <span className="badge-pulse"></span>
            Online
          </div>
          <button className="logout-btn" onClick={() => {
            localStorage.removeItem("doctor_id");
            window.location.href = "/";
          }}>
            <span>Logout</span>
            <span className="logout-icon">→</span>
          </button>
        </div>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>
        {/* SEARCH SECTION */}
        <div className="search-section animated-slide-up">
          <div className="search-card">
            <div className="search-icon-wrapper">
              <span className="search-icon">🔍</span>
              <div className="search-ring"></div>
            </div>
            <div className="search-content">
              <h3>Patient Search</h3>
              <p>Enter Patient ID to access medical records</p>
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Enter Patient ID (e.g., 123456)"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="animated-input"
                />
                <button
                  className={`search-btn ${loading ? 'loading' : ''}`}
                  onClick={searchPatient}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner"></span>
                  ) : (
                    <>
                      <span>Search</span>
                      <span className="btn-arrow">→</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {patient && (
          <div className="patient-section animated-scale-in">
            {/* PATIENT INFO CARD */}
            <div className="card patient-card">
              <div className="card-header">
                <div className="header-icon">👤</div>
                <h3>Patient Profile</h3>
                <div className="status-badge active">Active</div>
              </div>
              <div className="patient-info-grid">
                <div className="info-item">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">{patient.name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Age / Gender</span>
                  <span className="info-value">{patient.age}Y / {patient.gender}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Patient ID</span>
                  <span className="info-value id-badge">{patient.patient_id}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Primary Concern</span>
                  <span className="info-value concern">{patient.disease || "N/A"}</span>
                </div>
              </div>

              <div className="history-section">
                <h4 className="section-title">
                  <span className="title-icon">📋</span>
                  Diagnosis History
                </h4>
                <div className="history-list">
                  {history.notes.length > 0 ? history.notes.map((n, i) => (
                    <div key={i} className="history-item-animated">
                      <div className="history-date">
                        <span className="date-icon">📅</span>
                        {new Date(n.date).toLocaleDateString()}
                      </div>
                      <div className="history-content">
                        {n.notes}
                      </div>
                    </div>
                  )) : (
                    <div className="empty-state">
                      <span className="empty-icon">📭</span>
                      <p>No previous consultation notes</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* LAB RESULTS CARD */}
            <div className="card lab-card">
              <div className="card-header">
                <div className="header-icon">🔬</div>
                <h3>Lab Results & Reports</h3>
                <div className={`status-badge ${history.tests.some(t => t.result) ? 'ready' : 'pending'}`}>
                  {history.tests.some(t => t.result) ? 'Results Ready' : 'Awaiting Results'}
                </div>
              </div>
              <div className="lab-results-container">
                {history.tests.length > 0 ? (
                  <div className="results-table-wrapper">
                    <table className="animated-table">
                      <thead>
                        <tr>
                          <th><span className="th-icon">🧪</span> Test Name</th>
                          <th><span className="th-icon">📊</span> Result</th>
                          <th><span className="th-icon">📅</span> Date</th>
                          <th><span className="th-icon">📄</span> Report</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.tests.map((t, i) => (
                          <tr key={i} className="table-row-animated" style={{ animationDelay: `${i * 0.1}s` }}>
                            <td className="test-name">{t.test_name}</td>
                            <td>
                              <span className={`result-badge ${t.result ? 'completed' : 'pending'}`}>
                                {t.result ? (
                                  <>
                                    <span className="result-icon">✓</span>
                                    <span>{t.result}</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="pending-spinner">⟳</span>
                                    <span>Pending...</span>
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="test-date">{new Date(t.date).toLocaleDateString()}</td>
                            <td>
                              {t.report_url ? (
                                <button
                                  className="view-report-btn"
                                  onClick={() => viewReport(t)}
                                >
                                  <span className="report-icon">📄</span>
                                  <span>View Report</span>
                                </button>
                              ) : (
                                <span className="no-report">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <span className="empty-icon">🧪</span>
                    <p>No diagnostic tests recorded yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* CONSULTATION CARD */}
            <div className="card consultation-card">
              <div className="card-header">
                <div className="header-icon">📝</div>
                <h3>New Consultation</h3>
                <div className="header-decoration"></div>
              </div>

              <div className="form-section">
                <label className="animated-label">
                  <span className="label-icon">📋</span>
                  Clinical Findings
                </label>
                <textarea
                  className="animated-textarea"
                  placeholder="Document diagnosis, symptoms, and clinical observations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-section">
                <label className="animated-label">
                  <span className="label-icon">💰</span>
                  Consultation Fee (₹)
                </label>
                <div className="fee-input-wrapper">
                  <span className="currency-symbol">₹</span>
                  <input
                    type="number"
                    className="animated-input fee-input"
                    placeholder="Enter session fee"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                  />
                </div>
              </div>

              <button className="submit-btn animated-btn" onClick={submitNotes}>
                <span className="btn-icon">💾</span>
                <span>Save Session</span>
                <span className="btn-sparkle">✨</span>
              </button>
            </div>

            {/* ORDERS & PRESCRIPTION CARD */}
            <div className="card prescription-card">
              <div className="card-header">
                <div className="header-icon">💊</div>
                <h3>Orders & Prescriptions</h3>
              </div>

              {/* Test Order Section */}
              <div className="order-section">
                <div className="section-label">
                  <span className="label-dot"></span>
                  Order Diagnostic Test
                </div>
                <div className="input-action-group">
                  <input
                    className="animated-input"
                    placeholder="Enter test name (e.g., CBC, Lipid Panel)"
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                  />
                  <button className="action-btn test-btn" onClick={addTest}>
                    <span className="btn-icon">+</span>
                    <span>Add Test</span>
                  </button>
                </div>
              </div>

              <div className="divider">
                <span className="divider-icon">💊</span>
              </div>

              {/* Prescription Section */}
              <div className="prescription-section">
                <div className="section-label">
                  <span className="label-dot"></span>
                  Prescribe Medication
                </div>
                <input
                  className="animated-input med-input"
                  placeholder="Medicine Name"
                  value={medicine}
                  onChange={(e) => setMedicine(e.target.value)}
                />
                <div className="med-details-grid">
                  <input
                    className="animated-input"
                    placeholder="Dosage (e.g., 500mg)"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                  />
                  <input
                    className="animated-input"
                    placeholder="Duration (e.g., 7 days)"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                  <input
                    className="animated-input"
                    placeholder="Schedule (e.g., 1-0-1)"
                    value={medication_schedule}
                    onChange={(e) => setMedicationSchedule(e.target.value)}
                  />
                </div>
                <button className="submit-btn prescribe-btn animated-btn" onClick={addPrescription}>
                  <span className="btn-icon">✓</span>
                  <span>Authorize Prescription</span>
                  <span className="btn-sparkle">✨</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success/Error Message */}
        {message && (
          <div className={`message-card animated-message ${message.includes("Error") || message.includes("not found") ? "error" : "success"}`}>
            <span className="message-icon">{message.includes("Error") ? "⚠️" : message.includes("not found") ? "❌" : "✅"}</span>
            <span className="message-text">{message}</span>
          </div>
        )}

        {/* CLINICAL ASSISTANT (CHATBOT) */}
        <div className="card assistant-card animated-slide-up" style={{ marginTop: '3rem' }}>
          <div className="card-header">
            <div className="header-icon assistant-icon">🤖</div>
            <h3>AI Clinical Assistant</h3>
            <div className="assistant-status">
              <span className="status-dot"></span>
              Powered by Medical AI
            </div>
          </div>

          <div className="chat-container">
            <div className="chat-messages">
              {chat.length === 0 ? (
                <div className="chat-welcome">
                  <span className="welcome-emoji">👋</span>
                  <p>Ask me about medical conditions, drug interactions, or treatment protocols</p>
                  <div className="chat-suggestions">
                    <span className="suggestion-chip" onClick={() => setChatMessage("Hypertension treatment")}>Hypertension</span>
                    <span className="suggestion-chip" onClick={() => setChatMessage("Diabetes management")}>Diabetes</span>
                    <span className="suggestion-chip" onClick={() => setChatMessage("Fever differential diagnosis")}>Fever</span>
                  </div>
                </div>
              ) : (
                chat.map((msg, i) => (
                  <div
                    key={i}
                    className={`chat-message ${msg.sender} animated-message-bubble`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    <div className="message-avatar">
                      {msg.sender === 'user' ? '👨‍⚕️' : '🤖'}
                    </div>
                    <div className="message-content">
                      <pre className="message-text">{msg.text}</pre>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="chat-input-area">
            <input
              type="text"
              className="chat-input"
              placeholder="Ask about conditions, medications, or treatment protocols..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendAssistantMessage()}
            />
            <button className="chat-send-btn" onClick={sendAssistantMessage}>
              <span className="send-icon">📤</span>
            </button>
          </div>
        </div>

        {/* REPORT MODAL */}
        {showReportModal && selectedReport && (
          <div className="report-modal-overlay animated-fade-in" onClick={closeReportModal}>
            <div className="report-modal-content animated-scale-in" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div className="modal-title-wrapper">
                  <span className="modal-icon">📄</span>
                  <div>
                    <h3>Diagnostic Report</h3>
                    <p>{selectedReport.test_name} - {new Date(selectedReport.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <button className="close-modal-btn" onClick={closeReportModal}>✕</button>
              </div>
              <div className="modal-body">
                {selectedReport.report_url.match(/\.(jpeg|jpg|gif|png)$/) != null ? (
                  <img src={selectedReport.report_url} alt="Test Report" className="modal-report-image" />
                ) : (
                  <iframe 
                    src={selectedReport.report_url} 
                    title="Report PDF" 
                    className="modal-report-pdf"
                  />
                )}
              </div>
              <div className="modal-footer">
                <a 
                  href={selectedReport.report_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="download-report-btn"
                >
                  <span className="btn-icon">⬇️</span>
                  <span>View Full / Download</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Inline Styles for Animations & Modal */}
      <style>{`
        /* ... existing animations ... */

        .report-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .report-modal-content {
          background: white;
          width: 100%;
          max-width: 900px;
          height: 85vh;
          border-radius: 24px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .modal-header {
          padding: 1.5rem 2rem;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modal-title-wrapper {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .modal-icon {
          font-size: 2.5rem;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 1.25rem;
          color: #1e293b;
        }

        .modal-header p {
          margin: 0;
          font-size: 0.85rem;
          color: #64748b;
        }

        .close-modal-btn {
          background: #f1f5f9;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          font-size: 1.25rem;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }

        .close-modal-btn:hover {
          background: #fee2e2;
          color: #ef4444;
          transform: rotate(90deg);
        }

        .modal-body {
          flex: 1;
          background: #f1f5f9;
          overflow: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .modal-report-image {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .modal-report-pdf {
          width: 100%;
          height: 100%;
          border: none;
          background: white;
        }

        .modal-footer {
          padding: 1.5rem 2rem;
          background: white;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: center;
        }

        .download-report-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
          text-decoration: none;
          border-radius: 14px;
          font-weight: 700;
          transition: all 0.3s ease;
        }

        .download-report-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
        }

        .view-report-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .view-report-btn:hover {
          background: #dbeafe;
          transform: scale(1.05);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .animated-fade-in {
          animation: fadeIn 0.6s ease-out;
        }

        .animated-slide-up {
          animation: slideUp 0.6s ease-out;
        }

        .animated-scale-in {
          animation: scaleIn 0.5s ease-out;
        }

        /* Background Particles */
        .doctor-dashboard-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .floating-particle {
          position: absolute;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(99, 102, 241, 0.15) 100%);
          animation: float 8s ease-in-out infinite;
        }

        .particle-1 {
          width: 150px;
          height: 150px;
          top: 10%;
          left: 5%;
          animation-delay: 0s;
        }

        .particle-2 {
          width: 100px;
          height: 100px;
          top: 60%;
          right: 10%;
          animation-delay: 2s;
        }

        .particle-3 {
          width: 120px;
          height: 120px;
          bottom: 15%;
          left: 15%;
          animation-delay: 4s;
        }

        .particle-4 {
          width: 80px;
          height: 80px;
          top: 40%;
          right: 25%;
          animation-delay: 1s;
        }

        /* Navbar Styles */
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2.5rem;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(79, 70, 229, 0.1);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.05);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .navbar-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .navbar-icon {
          font-size: 2rem;
          animation: pulse 3s ease-in-out infinite;
        }

        .navbar h2 {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 800;
          font-size: 1.35rem;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .doctor-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(16, 185, 129, 0.1);
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 600;
          color: #10b981;
        }

        .badge-pulse {
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1.2rem;
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.85rem;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(239, 68, 68, 0.2);
        }

        .logout-icon {
          transition: transform 0.3s ease;
        }

        .logout-btn:hover .logout-icon {
          transform: translateX(4px);
        }

        /* Search Section */
        .search-section {
          margin-bottom: 2rem;
        }

        .search-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(79, 70, 229, 0.02) 100%);
          border: 1px solid rgba(79, 70, 229, 0.15);
          border-radius: 20px;
          padding: 2rem;
          display: flex;
          gap: 1.5rem;
          align-items: center;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease;
        }

        .search-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 50px rgba(79, 70, 229, 0.15);
          border-color: rgba(79, 70, 229, 0.3);
        }

        .search-icon-wrapper {
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .search-icon {
          font-size: 2.5rem;
          z-index: 1;
        }

        .search-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 3px solid rgba(79, 70, 229, 0.3);
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        .search-content {
          flex: 1;
        }

        .search-content h3 {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          font-size: 1.35rem;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .search-content p {
          color: #64748b;
          font-size: 0.9rem;
          margin-bottom: 1.5rem;
        }

        .search-input-group {
          display: flex;
          gap: 1rem;
        }

        .search-input-group input {
          flex: 1;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(79, 70, 229, 0.2);
          border-radius: 14px;
          font-size: 1rem;
          background: white;
          transition: all 0.3s ease;
        }

        .search-input-group input:focus {
          outline: none;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        .search-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem 1.5rem;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          border: none;
          border-radius: 14px;
          color: white;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 140px;
          justify-content: center;
        }

        .search-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(79, 70, 229, 0.3);
        }

        .search-btn .btn-arrow {
          transition: transform 0.3s ease;
        }

        .search-btn:hover .btn-arrow {
          transform: translateX(4px);
        }

        .search-btn.loading {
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

        /* Patient Card */
        .patient-card .card-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid rgba(79, 70, 229, 0.1);
        }

        .header-icon {
          font-size: 2rem;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .card-header h3 {
          flex: 1;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          font-size: 1.2rem;
          color: #1e293b;
        }

        .status-badge {
          padding: 0.4rem 0.8rem;
          border-radius: 50px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .status-badge.active {
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
          color: #16a34a;
        }

        .status-badge.ready {
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #2563eb;
        }

        .status-badge.pending {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          color: #d97706;
        }

        .patient-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .info-item {
          padding: 1rem;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 12px;
          border: 1px solid rgba(79, 70, 229, 0.1);
          transition: all 0.3s ease;
        }

        .info-item:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(79, 70, 229, 0.1);
        }

        .info-label {
          display: block;
          font-size: 0.75rem;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }

        .info-value {
          display: block;
          font-weight: 600;
          font-size: 1rem;
          color: #1e293b;
        }

        .info-value.id-badge {
          color: #4f46e5;
          background: rgba(79, 70, 229, 0.1);
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          display: inline-block;
        }

        .info-value.concern {
          color: #ef4444;
        }

        .history-section {
          margin-top: 1.5rem;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          font-size: 1rem;
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .title-icon {
          font-size: 1.2rem;
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .history-item-animated {
          padding: 1rem 1.25rem;
          background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
          border: 1px solid rgba(79, 70, 229, 0.1);
          border-radius: 12px;
          transition: all 0.3s ease;
          animation: slideInRight 0.4s ease-out;
        }

        .history-item-animated:hover {
          border-color: rgba(79, 70, 229, 0.3);
          box-shadow: 0 4px 15px rgba(79, 70, 229, 0.1);
          transform: translateX(5px);
        }

        .history-date {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: #64748b;
          margin-bottom: 0.5rem;
        }

        .date-icon {
          font-size: 0.9rem;
        }

        .history-content {
          color: #1e293b;
          font-size: 0.95rem;
          line-height: 1.5;
        }

        .empty-state {
          text-align: center;
          padding: 2rem;
          color: #94a3b8;
        }

        .empty-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .empty-state p {
          font-size: 0.9rem;
        }

        /* Lab Results Table */
        .animated-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }

        .animated-table thead th {
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          padding: 1rem;
          text-align: left;
          font-weight: 700;
          font-size: 0.8rem;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: none;
        }

        .th-icon {
          margin-right: 0.5rem;
        }

        .table-row-animated {
          transition: all 0.3s ease;
          animation: fadeIn 0.4s ease-out forwards;
        }

        .table-row-animated:hover {
          background: linear-gradient(135deg, rgba(79, 70, 229, 0.02) 0%, rgba(79, 70, 229, 0.05) 100%);
          transform: scale(1.01);
        }

        .table-row-animated td {
          padding: 1rem;
          border-bottom: 1px solid rgba(79, 70, 229, 0.1);
          font-size: 0.9rem;
        }

        .test-name {
          font-weight: 600;
          color: #1e293b;
        }

        .result-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.8rem;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .result-badge.completed {
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
          color: #16a34a;
        }

        .result-badge.pending {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          color: #d97706;
        }

        .result-icon {
          font-weight: 800;
        }

        .pending-spinner {
          animation: spin 1.5s ease-in-out infinite;
          display: inline-block;
        }

        .test-date {
          color: #64748b;
          font-size: 0.85rem;
        }

        /* Form Styles */
        .form-section {
          margin-bottom: 1.5rem;
        }

        .animated-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.75rem;
        }

        .label-icon {
          font-size: 1rem;
        }

        .animated-textarea {
          width: 100%;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(79, 70, 229, 0.2);
          border-radius: 14px;
          font-size: 0.95rem;
          font-family: inherit;
          resize: vertical;
          min-height: 100px;
          transition: all 0.3s ease;
          background: white;
        }

        .animated-textarea:focus {
          outline: none;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        .fee-input-wrapper {
          position: relative;
        }

        .currency-symbol {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          font-weight: 700;
          color: #64748b;
          font-size: 1.1rem;
        }

        .fee-input {
          padding-left: 2.5rem !important;
        }

        .animated-input {
          width: 100%;
          padding: 0.875rem 1.125rem;
          border: 2px solid rgba(79, 70, 229, 0.2);
          border-radius: 12px;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          background: white;
        }

        .animated-input:focus {
          outline: none;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        /* Buttons */
        .submit-btn, .action-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem 1.5rem;
          border: none;
          border-radius: 14px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
        }

        .submit-btn {
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
        }

        .prescribe-btn {
          background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
        }

        .test-btn {
          width: auto;
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          color: white;
        }

        .submit-btn:hover, .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        }

        .submit-btn:hover .btn-sparkle {
          animation: pulse 0.5s ease-in-out;
        }

        .btn-icon {
          font-size: 1.1rem;
        }

        .btn-sparkle {
          font-size: 1.2rem;
        }

        /* Order Section */
        .order-section, .prescription-section {
          margin-bottom: 1.5rem;
        }

        .section-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.75rem;
        }

        .label-dot {
          width: 8px;
          height: 8px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          border-radius: 50%;
        }

        .input-action-group {
          display: flex;
          gap: 0.75rem;
        }

        .input-action-group input {
          flex: 1;
        }

        .med-details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .divider {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 1.5rem 0;
          position: relative;
        }

        .divider::before {
          content: '';
          position: absolute;
          width: 100%;
          height: 1px;
          background: linear-gradient(90deg, transparent 0%, rgba(79, 70, 229, 0.2) 50%, transparent 100%);
        }

        .divider-icon {
          background: white;
          padding: 0.5rem 1rem;
          position: relative;
          z-index: 1;
          font-size: 1.2rem;
        }

        /* Message Cards */
        .message-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.5rem;
          border-radius: 14px;
          margin: 2rem auto;
          max-width: 500px;
          animation: slideUp 0.4s ease-out;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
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
          font-size: 1.5rem;
        }

        .message-text {
          font-weight: 600;
          font-size: 0.95rem;
        }

        /* Assistant Card */
        .assistant-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(79, 70, 229, 0.02) 100%);
          border: 2px solid rgba(79, 70, 229, 0.2);
        }

        .assistant-icon {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .assistant-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          color: #10b981;
          font-weight: 600;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        .chat-container {
          margin: 1.5rem 0;
        }

        .chat-messages {
          max-height: 350px;
          overflow-y: auto;
          padding: 1rem;
          background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
          border-radius: 14px;
          border: 1px solid rgba(79, 70, 229, 0.1);
        }

        .chat-welcome {
          text-align: center;
          padding: 2rem;
          color: #64748b;
        }

        .welcome-emoji {
          font-size: 3rem;
          display: block;
          margin-bottom: 1rem;
        }

        .chat-suggestions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          justify-content: center;
          margin-top: 1rem;
        }

        .suggestion-chip {
          padding: 0.5rem 1rem;
          background: rgba(79, 70, 229, 0.1);
          border: 1px solid rgba(79, 70, 229, 0.2);
          border-radius: 50px;
          font-size: 0.8rem;
          color: #4f46e5;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .suggestion-chip:hover {
          background: rgba(79, 70, 229, 0.2);
          transform: translateY(-2px);
        }

        .chat-message {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
          animation: slideInRight 0.4s ease-out;
        }

        .chat-message.user {
          flex-direction: row-reverse;
        }

        .message-avatar {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          flex-shrink: 0;
        }

        .chat-message.user .message-avatar {
          background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
        }

        .message-content {
          flex: 1;
          max-width: 80%;
        }

        .message-text {
          white-space: pre-wrap;
          font-family: inherit;
          background: white;
          padding: 0.875rem 1rem;
          border-radius: 12px;
          display: inline-block;
          color: #1e293b;
          font-size: 0.9rem;
          line-height: 1.5;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
        }

        .chat-message.user .message-text {
          background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
        }

        .chat-input-area {
          display: flex;
          gap: 0.75rem;
        }

        .chat-input {
          flex: 1;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(79, 70, 229, 0.2);
          border-radius: 14px;
          font-size: 0.95rem;
          transition: all 0.3s ease;
        }

        .chat-input:focus {
          outline: none;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        .chat-send-btn {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          border: none;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .chat-send-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);
        }

        .send-icon {
          font-size: 1.2rem;
          filter: grayscale(1);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .search-card {
            flex-direction: column;
            text-align: center;
          }

          .search-input-group {
            flex-direction: column;
          }

          .search-btn {
            width: 100%;
          }

          .patient-info-grid {
            grid-template-columns: 1fr;
          }

          .med-details-grid {
            grid-template-columns: 1fr;
          }

          .input-action-group {
            flex-direction: column;
          }

          .test-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

export default Doctordashboard;