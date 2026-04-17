import React, { useState } from "react";
import axios from "axios";
import "./hospital.css";

function DiagnosisDashboard() {
  const [patientId, setPatientId] = useState("");
  const [notesList, setNotesList] = useState([]);
  const [tests, setTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [result, setResult] = useState("");
  const [editCost, setEditCost] = useState("");
  const [message, setMessage] = useState("");
  const [reportFile, setReportFile] = useState(null);
  const [reportPreview, setReportPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    if (!patientId) {
      setMessage("Please enter Patient ID");
      return;
    }
    setMessage("");
    try {
      const notesRes = await axios.get(`http://127.0.0.1:8000/api/notes/${patientId}/`);
      setNotesList(notesRes.data);
      
      const testsRes = await axios.get(`http://127.0.0.1:8000/api/diagnosis/${patientId}/`);
      setTests(testsRes.data);
      
      if (testsRes.data.length === 0 && notesRes.data.length === 0) {
        setMessage("No data found for this Patient ID");
      }
    } catch (err) {
      console.error(err);
      setMessage("Error fetching data");
    }
  };

  const handleSelectTest = (test) => {
    setSelectedTest(test.test_name);
    setEditCost(test.cost);
    setResult(test.result || "");
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReportFile(file);
      // Create preview URL for images/PDFs
      const previewUrl = URL.createObjectURL(file);
      setReportPreview(previewUrl);
    }
  };

  const submitResult = async () => {
    if (!selectedTest || !result) {
      setMessage("Please select a test and enter the result");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("patient_id", patientId);
      formData.append("test_name", selectedTest);
      formData.append("result", result);
      formData.append("cost", editCost || 0);
      
      if (reportFile) {
        formData.append("report", reportFile);
      }

      const res = await axios.post("http://127.0.0.1:8000/api/add-result/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(res.data.message || "Success");
      setResult("");
      setEditCost("");
      setReportFile(null);
      setReportPreview(null);
      setSelectedTest(null);
      fetchData(); // refresh
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || "Error submitting result. Please check your connection.";
      setMessage(errorMsg);
    } finally {
      setUploading(false);
    }
  };


  const clearReport = () => {
    setReportFile(null);
    setReportPreview(null);
  };

  return (
    <div className="dashboard-wrapper diagnosis-dashboard">
      {/* Animated Background */}
      <div className="dashboard-bg-particles">
        <div className="particle particle-1"></div>
        <div className="particle particle-2"></div>
        <div className="particle particle-3"></div>
      </div>

      <div className="navbar animated-fade-in">
        <div className="navbar-content">
          <span className="navbar-icon">🔬</span>
          <h2>Laboratory & Diagnostics</h2>
        </div>
        <button className="logout-btn" onClick={() => {
          localStorage.removeItem("diagnosis_id");
          window.location.href = "/";
        }}>
          <span>Logout</span>
          <span className="btn-arrow">→</span>
        </button>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>
        {/* SEARCH SECTION */}
        <div className="search-section-animated animated-slide-up">
          <div className="search-card-animated">
            <div className="search-icon-wrapper">
              <span className="search-icon">🔍</span>
              <div className="search-ring-animated"></div>
            </div>
            <div className="search-content">
              <h3>Patient Diagnostic History</h3>
              <p>Search by Patient ID to view test history and pending diagnostics</p>
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Enter Patient ID (e.g., 123456)"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="animated-input"
                  onKeyPress={(e) => e.key === 'Enter' && fetchData()}
                />
                <button className="search-btn" onClick={fetchData}>
                  <span>Fetch History</span>
                  <span className="btn-arrow">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* DOCTOR NOTES CARD */}
          <div className="card notes-card animated-scale-in">
            <div className="card-header">
              <div className="header-icon">📋</div>
              <h3>Doctor's Recommendations</h3>
            </div>
            <div className="card-content">
              {notesList.length > 0 ? (
                <div className="notes-list">
                  {notesList.map((item, index) => (
                    <div key={index} className="note-item animated-item" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="note-icon">📝</div>
                      <div className="note-content">
                        <p className="note-text">{item.notes}</p>
                        <span className="note-date">📅 {new Date(item.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state-animated">
                  <span className="empty-icon">📭</span>
                  <p>No doctor recommendations available</p>
                </div>
              )}
            </div>
          </div>

          {/* PENDING TESTS CARD */}
          <div className="card tests-card animated-scale-in" style={{ animationDelay: '0.1s' }}>
            <div className="card-header">
              <div className="header-icon">🧪</div>
              <h3>Pending Tests</h3>
              <div className="pending-badge">
                {tests.filter(t => !t.result).length} Pending
              </div>
            </div>
            <div className="card-content">
              <p className="card-instruction">Select a test to update results and upload report</p>
              {tests.length > 0 ? (
                <div className="test-chips">
                  {tests.map((test, index) => (
                    <button
                      key={index}
                      className={`test-chip ${selectedTest === test.test_name ? "selected" : ""} ${test.result ? "completed" : ""}`}
                      onClick={() => handleSelectTest(test)}
                      style={{ animationDelay: `${index * 0.08}s` }}
                    >
                      <span className="chip-icon">{test.result ? "✓" : "⏳"}</span>
                      <span className="chip-text">{test.test_name}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="empty-state-animated">
                  <span className="empty-icon">🧪</span>
                  <p>No pending tests found</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* TEST RESULT & REPORT UPLOAD SECTION */}
        {selectedTest && (
          <div className="result-section animated-slide-up">
            <div className="result-card">
              <div className="card-header">
                <div className="header-icon large">🔬</div>
                <div className="header-info">
                  <h3>Submit Test Results</h3>
                  <p className="selected-test-name">
                    <span className="test-label">Test:</span>
                    <span className="test-value">{selectedTest}</span>
                  </p>
                </div>
                <button className="close-btn" onClick={() => {
                  setSelectedTest(null);
                  clearReport();
                }}>
                  ✕
                </button>
              </div>

              <div className="result-form">
                {/* Result Textarea */}
                <div className="form-section">
                  <label className="animated-label">
                    <span className="label-icon">📊</span>
                    Diagnostic Findings
                  </label>
                  <textarea
                    className="animated-textarea"
                    placeholder="Enter detailed test results, observations, and clinical findings..."
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                  />
                </div>

                {/* Cost Input */}
                <div className="form-section">
                  <label className="animated-label">
                    <span className="label-icon">💰</span>
                    Test Cost (₹)
                  </label>
                  <div className="cost-input-wrapper">
                    <span className="currency-symbol">₹</span>
                    <input
                      type="number"
                      className="animated-input cost-input"
                      placeholder="Enter test cost"
                      value={editCost}
                      onChange={(e) => setEditCost(e.target.value)}
                    />
                  </div>
                </div>

                {/* Report Upload Section */}
                <div className="form-section report-upload-section">
                  <label className="animated-label">
                    <span className="label-icon">📄</span>
                    Upload Test Report
                  </label>
                  <p className="upload-hint">Attach lab report, scan, or diagnostic images (PDF, JPG, PNG)</p>

                  {!reportFile ? (
                    <label className="upload-dropzone">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.gif"
                        onChange={handleFileChange}
                        hidden
                      />
                      <div className="upload-placeholder">
                        <span className="upload-icon">📁</span>
                        <span className="upload-text">Click to upload or drag and drop</span>
                        <span className="upload-formats">PDF, JPG, PNG up to 10MB</span>
                      </div>
                    </label>
                  ) : (
                    <div className="upload-preview animated-item">
                      <div className="preview-header">
                        <span className="preview-icon">📄</span>
                        <span className="preview-name">{reportFile.name}</span>
                        <span className="preview-size">({(reportFile.size / 1024).toFixed(2)} KB)</span>
                      </div>
                      {reportFile.type.startsWith('image/') && (
                        <div className="preview-image-wrapper">
                          <img src={reportPreview} alt="Report preview" className="report-preview-image" />
                        </div>
                      )}
                      <button className="remove-report-btn" onClick={clearReport}>
                        <span>🗑️</span>
                        <span>Remove</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  className={`submit-result-btn ${uploading ? 'loading' : ''}`}
                  onClick={submitResult}
                  disabled={uploading || !result}
                >
                  {uploading ? (
                    <>
                      <span className="spinner"></span>
                      <span>Submitting Results...</span>
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">✅</span>
                      <span>Submit Results & Upload Report</span>
                      <span className="btn-sparkle">✨</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FULL HISTORY TABLE */}
        <div className="card history-card animated-slide-up" style={{ marginTop: '2rem' }}>
          <div className="card-header">
            <div className="header-icon">📊</div>
            <h3>Complete Test History</h3>
          </div>
          <div className="table-container">
            {tests.length > 0 ? (
              <table className="animated-table">
                <thead>
                  <tr>
                    <th><span className="th-icon">🧪</span> Test Name</th>
                    <th><span className="th-icon">💰</span> Cost (₹)</th>
                    <th><span className="th-icon">📅</span> Date</th>
                    <th><span className="th-icon">📊</span> Result</th>
                    <th><span className="th-icon">📄</span> Report</th>
                  </tr>
                </thead>
                <tbody>
                  {tests.map((test, index) => (
                    <tr key={index} className="table-row" style={{ animationDelay: `${index * 0.1}s` }}>
                      <td className="test-name-cell">{test.test_name}</td>
                      <td className="cost-cell">₹{test.cost || '0.00'}</td>
                      <td className="date-cell">{new Date(test.date).toLocaleDateString()}</td>
                      <td>
                        {test.result ? (
                          <span className="result-badge completed">
                            <span className="badge-icon">✓</span>
                            <span className="badge-text">{test.result.substring(0, 30)}{test.result.length > 30 ? '...' : ''}</span>
                          </span>
                        ) : (
                          <span className="result-badge pending">
                            <span className="pending-spinner">⟳</span>
                            <span className="badge-text">Pending</span>
                          </span>
                        )}
                      </td>
                      <td>
                        {test.report_url ? (
                          <a href={test.report_url} target="_blank" rel="noopener noreferrer" className="report-link">
                            <span className="report-icon">📄</span>
                            <span>View</span>
                          </a>
                        ) : (
                          <span className="no-report">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state-animated">
                <span className="empty-icon">📊</span>
                <p>No test history available</p>
              </div>
            )}
          </div>
        </div>

        {/* Message Notification */}
        {message && (
          <div className={`message-card ${message.includes("Error") ? "error" : "success"} animated-message`}>
            <span className="message-icon">{message.includes("Error") ? "⚠️" : "✅"}</span>
            <span className="message-text">{message}</span>
          </div>
        )}
      </div>

      {/* Inline Styles */}
      <style>{`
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
          50% { transform: scale(1.05); opacity: 0.8; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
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
        .dashboard-bg-particles {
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
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(251, 191, 36, 0.08) 100%);
          animation: float 8s ease-in-out infinite;
        }

        .particle-1 {
          width: 180px;
          height: 180px;
          top: 5%;
          left: 5%;
          animation-delay: 0s;
        }

        .particle-2 {
          width: 120px;
          height: 120px;
          top: 50%;
          right: 10%;
          animation-delay: 2s;
        }

        .particle-3 {
          width: 140px;
          height: 140px;
          bottom: 10%;
          left: 15%;
          animation-delay: 3s;
        }

        /* Navbar */
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2.5rem;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 2px solid rgba(245, 158, 11, 0.2);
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
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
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

        .logout-btn .btn-arrow {
          transition: transform 0.3s ease;
        }

        .logout-btn:hover .btn-arrow {
          transform: translateX(4px);
        }

        /* Search Section */
        .search-section-animated {
          margin-bottom: 2rem;
        }

        .search-card-animated {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(245, 158, 11, 0.02) 100%);
          border: 2px solid rgba(245, 158, 11, 0.2);
          border-radius: 20px;
          padding: 2rem;
          display: flex;
          gap: 1.5rem;
          align-items: center;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease;
        }

        .search-card-animated:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 50px rgba(245, 158, 11, 0.15);
          border-color: rgba(245, 158, 11, 0.4);
        }

        .search-icon-wrapper {
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .search-icon {
          font-size: 2.5rem;
          z-index: 1;
        }

        .search-ring-animated {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 3px solid rgba(245, 158, 11, 0.3);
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
          border: 2px solid rgba(245, 158, 11, 0.2);
          border-radius: 14px;
          font-size: 1rem;
          background: white;
          transition: all 0.3s ease;
        }

        .search-input-group input:focus {
          outline: none;
          border-color: #f59e0b;
          box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.1);
        }

        .search-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem 1.5rem;
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          border: none;
          border-radius: 14px;
          color: white;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 150px;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3);
        }

        .search-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(245, 158, 11, 0.4);
        }

        .search-btn .btn-arrow {
          transition: transform 0.3s ease;
        }

        .search-btn:hover .btn-arrow {
          transform: translateX(4px);
        }

        /* Dashboard Grid */
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        /* Card Styles */
        .card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(245, 158, 11, 0.15);
          border-radius: 20px;
          padding: 1.5rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease;
        }

        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 50px rgba(245, 158, 11, 0.1);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid rgba(245, 158, 11, 0.1);
        }

        .header-icon {
          font-size: 2rem;
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .header-icon.large {
          font-size: 3rem;
        }

        .card-header h3 {
          flex: 1;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          font-size: 1.2rem;
          color: #1e293b;
          margin: 0;
        }

        .pending-badge {
          padding: 0.4rem 0.8rem;
          border-radius: 50px;
          font-size: 0.75rem;
          font-weight: 700;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          color: #d97706;
        }

        .card-content {
          padding: 0.5rem 0;
        }

        .card-instruction {
          font-size: 0.85rem;
          color: #64748b;
          margin-bottom: 1rem;
          font-style: italic;
        }

        /* Notes List */
        .notes-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          max-height: 350px;
          overflow-y: auto;
        }

        .note-item {
          display: flex;
          gap: 1rem;
          padding: 1rem 1.25rem;
          background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
          border: 1px solid rgba(245, 158, 11, 0.1);
          border-radius: 12px;
          transition: all 0.3s ease;
          animation: slideUp 0.4s ease-out forwards;
          opacity: 0;
        }

        .note-item:hover {
          border-color: rgba(245, 158, 11, 0.3);
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.1);
          transform: translateX(5px);
        }

        .note-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .note-content {
          flex: 1;
        }

        .note-text {
          color: #1e293b;
          font-size: 0.95rem;
          line-height: 1.5;
          margin: 0 0 0.5rem 0;
        }

        .note-date {
          font-size: 0.8rem;
          color: #64748b;
        }

        /* Test Chips */}
        .test-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .test-chip {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border: 2px solid rgba(245, 158, 11, 0.2);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          animation: fadeIn 0.4s ease-out forwards;
          opacity: 0;
        }

        .test-chip:hover {
          border-color: #f59e0b;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.2);
        }

        .test-chip.selected {
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          border-color: #f59e0b;
          color: white;
        }

        .test-chip.selected .chip-icon {
          animation: pulse 1s ease-in-out infinite;
        }

        .test-chip.completed {
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
          border-color: #16a34a;
          opacity: 0.7;
        }

        .chip-icon {
          font-size: 1rem;
          font-weight: 700;
        }

        .chip-text {
          font-size: 0.9rem;
          font-weight: 600;
        }

        /* Empty State */
        .empty-state-animated {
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

        .empty-state-animated p {
          font-size: 0.95rem;
          margin: 0;
        }

        /* Result Section */
        .result-section {
          margin-bottom: 2rem;
        }

        .result-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(245, 158, 11, 0.03) 100%);
          border: 2px solid rgba(245, 158, 11, 0.3);
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 15px 50px rgba(245, 158, 11, 0.15);
        }

        .result-card .card-header {
          border-bottom: 2px solid rgba(245, 158, 11, 0.2);
          margin-bottom: 2rem;
        }

        .header-info {
          flex: 1;
        }

        .selected-test-name {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #64748b;
        }

        .test-label {
          font-weight: 600;
        }

        .test-value {
          font-weight: 700;
          color: #f59e0b;
          font-size: 1.1rem;
        }

        .close-btn {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border: none;
          border-radius: 50%;
          font-size: 1.2rem;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .close-btn:hover {
          transform: rotate(90deg) scale(1.1);
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);
        }

        /* Form Styles */
        .result-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-section {
          margin-bottom: 0.5rem;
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
          border: 2px solid rgba(245, 158, 11, 0.2);
          border-radius: 14px;
          font-size: 0.95rem;
          font-family: inherit;
          resize: vertical;
          min-height: 120px;
          transition: all 0.3s ease;
          background: white;
        }

        .animated-textarea:focus {
          outline: none;
          border-color: #f59e0b;
          box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.1);
        }

        .cost-input-wrapper {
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

        .cost-input {
          padding-left: 2.5rem !important;
        }

        /* Report Upload */
        .report-upload-section {
          margin-top: 0.5rem;
        }

        .upload-hint {
          font-size: 0.8rem;
          color: #64748b;
          margin-bottom: 0.75rem;
          font-style: italic;
        }

        .upload-dropzone {
          display: block;
          cursor: pointer;
        }

        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2.5rem;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border: 2px dashed rgba(245, 158, 11, 0.3);
          border-radius: 14px;
          transition: all 0.3s ease;
        }

        .upload-dropzone:hover .upload-placeholder {
          border-color: #f59e0b;
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(251, 191, 36, 0.05) 100%);
        }

        .upload-icon {
          font-size: 3rem;
          margin-bottom: 0.75rem;
          opacity: 0.7;
        }

        .upload-text {
          font-size: 0.95rem;
          color: #475569;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .upload-formats {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .upload-preview {
          padding: 1.25rem;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border: 2px solid rgba(16, 185, 129, 0.3);
          border-radius: 14px;
          animation: slideUp 0.4s ease-out;
        }

        .preview-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .preview-icon {
          font-size: 1.5rem;
        }

        .preview-name {
          font-weight: 600;
          color: #16a34a;
          font-size: 0.95rem;
        }

        .preview-size {
          font-size: 0.8rem;
          color: #64748b;
        }

        .preview-image-wrapper {
          max-width: 100%;
          max-height: 300px;
          overflow: hidden;
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .report-preview-image {
          width: 100%;
          height: auto;
          display: block;
        }

        .remove-report-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border: none;
          border-radius: 8px;
          color: #ef4444;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .remove-report-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        /* Submit Button */
        .submit-result-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 1.25rem 2rem;
          background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
          border: none;
          border-radius: 14px;
          color: white;
          font-weight: 700;
          font-size: 1.05rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3);
          margin-top: 0.5rem;
        }

        .submit-result-btn:hover:not(.loading) {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4);
        }

        .submit-result-btn:hover:not(.loading) .btn-sparkle {
          animation: pulse 0.5s ease-in-out;
        }

        .submit-result-btn.loading {
          opacity: 0.8;
          cursor: wait;
        }

        .btn-icon {
          font-size: 1.2rem;
        }

        .btn-sparkle {
          font-size: 1.3rem;
        }

        .spinner {
          width: 22px;
          height: 22px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        /* History Table */
        .table-container {
          overflow-x: auto;
        }

        .animated-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }

        .animated-table thead th {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          padding: 1.25rem 1rem;
          text-align: left;
          font-weight: 700;
          font-size: 0.8rem;
          color: #92400e;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: none;
        }

        .th-icon {
          margin-right: 0.5rem;
        }

        .table-row {
          transition: all 0.3s ease;
          animation: fadeIn 0.4s ease-out forwards;
          opacity: 0;
        }

        .table-row:hover {
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.02) 0%, rgba(245, 158, 11, 0.08) 100%);
          transform: scale(1.01);
        }

        .table-row td {
          padding: 1rem;
          border-bottom: 1px solid rgba(245, 158, 11, 0.1);
          font-size: 0.9rem;
          vertical-align: middle;
        }

        .test-name-cell {
          font-weight: 600;
          color: #1e293b;
        }

        .cost-cell {
          font-weight: 700;
          color: #16a34a;
        }

        .date-cell {
          color: #64748b;
          font-size: 0.85rem;
        }

        .result-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.875rem;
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

        .badge-icon {
          font-weight: 800;
        }

        .badge-text {
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pending-spinner {
          animation: spin 1.5s ease-in-out infinite;
          display: inline-block;
        }

        .report-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.75rem;
          background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
          border-radius: 8px;
          color: #4f46e5;
          text-decoration: none;
          font-weight: 600;
          font-size: 0.8rem;
          transition: all 0.3s ease;
        }

        .report-link:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
        }

        .report-icon {
          font-size: 1rem;
        }

        .no-report {
          color: #cbd5e1;
          font-size: 1.2rem;
        }

        /* Message Card */
        .message-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.5rem;
          border-radius: 14px;
          margin: 2rem auto;
          max-width: 600px;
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

        /* Responsive */
        @media (max-width: 768px) {
          .navbar {
            padding: 1rem 1.5rem;
          }

          .search-card-animated {
            flex-direction: column;
            text-align: center;
          }

          .search-icon-wrapper {
            margin: 0 auto 1rem;
          }

          .search-input-group {
            flex-direction: column;
          }

          .search-btn {
            width: 100%;
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
          }

          .table-container {
            overflow-x: auto;
          }

          .animated-table {
            min-width: 600px;
          }
        }
      `}</style>
    </div>
  );
}

export default DiagnosisDashboard;