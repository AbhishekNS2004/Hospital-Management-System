import React, { useState, useEffect } from "react";
import axios from "axios";
import "./hospital.css";

function PharmacyDashboard() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);
  const [patientId, setPatientId] = useState("");
  const [prescriptions, setPrescriptions] = useState([]);
  const [message, setMessage] = useState("");
  const [medicine, setMedicine] = useState("");
  const [price, setPrice] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [priceLoading, setPriceLoading] = useState(false);
  const [dispatchingId, setDispatchingId] = useState(null);

  const getPrescriptions = async () => {
    if (!patientId) {
      setMessage("Please enter Patient ID");
      return;
    }

    setSearchLoading(true);
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/prescriptions/${parseInt(patientId)}/`
      );
      setPrescriptions(res.data);
      setMessage(res.data.length === 0 ? "No prescriptions found" : "");
    } catch (err) {
      console.error(err);
      setMessage("Error fetching prescriptions");
      setPrescriptions([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const addPrice = async () => {
    if (!medicine || !price) {
      setMessage("Enter medicine and price");
      return;
    }

    setPriceLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/add-price/", {
        medicine,
        price,
      });
      setMessage(res.data.message);
      setMedicine("");
      setPrice("");
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || "Failed to update price. Please try again.";
      setMessage(errorMsg);
    } finally {
      setPriceLoading(false);
    }
  };

  const handleDispatch = async (id) => {
    setDispatchingId(id);
    try {
      const res = await axios.post(`http://127.0.0.1:8000/api/dispatch-prescription/${id}/`);
      setMessage(res.data.message);
      // Update local state to show "Dispatched" immediately
      setPrescriptions(prescriptions.map(p =>
        p.id === id ? { ...p, is_dispatched: true } : p
      ));
    } catch (err) {
      console.error(err);
      setMessage("Error marking as dispatched.");
    } finally {
      setDispatchingId(null);
    }
  };

  return (
    <div className="dashboard-wrapper pharma-dashboard">
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>

      <div className={`navbar ${loaded ? 'navbar-loaded' : ''}`}>
        <div className="navbar-content">
          <div className="logo-section">
            <div className="logo-icon">💊</div>
            <h2>Pharmacy Dashboard</h2>
          </div>
        </div>
        <button
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem("pharmacy_id");
            window.location.href = "/";
          }}
        >
          <span className="btn-icon">🚪</span>
          Logout
        </button>
      </div>

      <div className={`container ${loaded ? 'fade-in' : ''}`} style={{ marginTop: '2rem' }}>
        <div className="grid-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

          {/* SEARCH CARD */}
          <div className={`card search-card ${loaded ? 'card-loaded' : ''}`}>
            <div className="card-header">
              <div className="card-icon search-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <h3>Patient Lookup</h3>
            </div>
            <p className="card-description">Enter Patient ID to retrieve prescribed medications.</p>
            <div className="search-box">
              <input
                type="number"
                placeholder="Enter Patient ID"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="styled-input"
              />
              <button
                className={`primary-btn search-btn ${searchLoading ? 'loading' : ''}`}
                onClick={getPrescriptions}
                disabled={searchLoading}
              >
                {searchLoading ? (
                  <span className="spinner"></span>
                ) : (
                  <>
                    <span>Search</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-arrow">
                      <path d="m5 12 7 7 7-7" />
                      <path d="M12 19V5" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* PRESCRIPTIONS DISPLAY */}
          <div className={`card prescriptions-card ${loaded ? 'card-loaded' : ''}`}>
            <div className="card-header">
              <div className="card-icon prescription-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
              </div>
              <h3>Prescribed Medicines</h3>
            </div>
            {prescriptions.length > 0 ? (
              <div className="prescription-list">
                {prescriptions.map((item, index) => (
                  <div
                    key={index}
                    className={`medicine-item ${item.is_dispatched ? 'dispatched' : ''} ${dispatchingId === item.id ? 'dispatching' : ''}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem',
                      borderBottom: '1px solid #eee',
                      animation: `slideIn 0.4s ease-out ${index * 0.1}s both`
                    }}
                  >
                    <div className="medicine-info">
                      <p className="medicine-name">{item.medicine}</p>
                      <div className="medicine-details">
                        <span className="detail-badge">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                          </svg>
                          {item.dosage}
                        </span>
                        <span className="detail-badge">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                          {item.medication_schedule}
                        </span>
                      </div>
                    </div>
                    <div className="action-section">
                      {item.is_dispatched ? (
                        <span className="dispatched-badge">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Dispatched
                        </span>
                      ) : (
                        <button
                          className={`dispatch-btn ${dispatchingId === item.id ? 'loading' : ''}`}
                          onClick={() => handleDispatch(item.id)}
                          disabled={dispatchingId === item.id}
                        >
                          {dispatchingId === item.id ? (
                            <span className="spinner-small"></span>
                          ) : (
                            <>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                                <path d="M22 2L11 13" />
                                <path d="M22 2l-6.5 17-6.5-17-6.5 17-6.5-17" />
                              </svg>
                              Dispatch
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`empty-state ${searchLoading ? 'loading' : ''}`}>
                <div className="empty-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M19.5 14c.76-.75 1.5-1.59 2.07-2.53.57-.94.93-1.94.93-2.97 0-3.03-2.47-5.5-5.5-5.5-1.52 0-2.91.63-3.93 1.63l-.57.56-.57-.56C10.41 4.13 9.02 3.5 7.5 3.5 4.47 3.5 2 5.97 2 9c0 1.03.36 2.03.93 2.97.57.94 1.31 1.78 2.07 2.53l7 7 7-7Z" />
                  </svg>
                </div>
                <p className="empty-message">{message || "Search for a patient to see prescriptions"}</p>
              </div>
            )}
          </div>

          {/* UPDATE PRICE CARD */}
          <div className={`card inventory-card ${loaded ? 'card-loaded' : ''}`}>
            <div className="card-header">
              <div className="card-icon inventory-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </div>
              <h3>Inventory & Pricing</h3>
            </div>
            <p className="card-description">Update or add price for specific medicines.</p>
            <div className="form-group">
              <label className="styled-label">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
                Medicine Name
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  placeholder="e.g., Paracetamol 500mg"
                  value={medicine}
                  onChange={(e) => setMedicine(e.target.value)}
                  className="styled-input"
                />
              </div>
              <label className="styled-label">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
                  <path d="M12 18V6" />
                </svg>
                Price (₹)
              </label>
              <div className="input-wrapper">
                <input
                  type="number"
                  placeholder="e.g., 25.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="styled-input"
                />
              </div>
              <button
                className={`primary-btn update-price-btn ${priceLoading ? 'loading' : ''}`}
                onClick={addPrice}
                disabled={priceLoading}
              >
                {priceLoading ? (
                  <span className="spinner"></span>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <path d="M12 3v18" />
                      <path d="M3 12h18" />
                    </svg>
                    Update Price
                  </>
                )}
              </button>
            </div>
            {message && !prescriptions.length && (
              <div className={`message-toast ${message.includes('Error') || message.includes('Failed') ? 'error' : 'success'}`}>
                {message.includes('Error') || message.includes('Failed') ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                )}
                <span>{message}</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Inline Styles for Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .animated-bg {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .floating-shape {
          position: absolute;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%);
          animation: float 6s ease-in-out infinite;
        }

        .shape-1 {
          width: 300px;
          height: 300px;
          top: -100px;
          right: -100px;
          animation-delay: 0s;
        }

        .shape-2 {
          width: 200px;
          height: 200px;
          bottom: 10%;
          left: -50px;
          animation-delay: 2s;
        }

        .shape-3 {
          width: 150px;
          height: 150px;
          top: 50%;
          right: 20%;
          animation-delay: 4s;
        }

        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(99, 102, 241, 0.1);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.05);
          position: sticky;
          top: 0;
          z-index: 100;
          transition: all 0.3s ease;
        }

        .navbar-loaded {
          animation: slideDown 0.6s ease-out;
        }

        .navbar-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .logo-icon {
          font-size: 2rem;
          animation: pulse 2s ease-in-out infinite;
        }

        .navbar h2 {
          margin: 0;
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          font-size: 1.5rem;
          font-weight: 700;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1.2rem;
          background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);
        }

        .logout-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
        }

        .btn-icon {
          font-size: 1.1rem;
        }

        .container {
          position: relative;
          z-index: 1;
        }

        .fade-in {
          animation: fadeIn 0.8s ease-out;
        }

        .card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 1.5rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(99, 102, 241, 0.1);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0;
          transform: translateY(30px);
        }

        .card-loaded {
          animation: slideUp 0.6s ease-out forwards;
        }

        .search-card { animation-delay: 0.1s; }
        .prescriptions-card { animation-delay: 0.2s; }
        .inventory-card { animation-delay: 0.3s; }

        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.15);
          border-color: rgba(99, 102, 241, 0.3);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .card-icon {
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .search-icon {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        }

        .prescription-icon {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }

        .inventory-icon {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        }

        .card-icon svg {
          width: 24px;
          height: 24px;
        }

        .card h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
        }

        .card-description {
          color: #64748b;
          font-size: 0.9rem;
          margin-bottom: 1.25rem;
          line-height: 1.5;
        }

        .search-box {
          display: flex;
          gap: 0.75rem;
        }

        .styled-input {
          flex: 1;
          padding: 0.85rem 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: #f8fafc;
        }

        .styled-input:focus {
          outline: none;
          border-color: #6366f1;
          background: white;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .input-wrapper {
          position: relative;
          margin-bottom: 1rem;
        }

        .styled-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: #475569;
          margin-bottom: 0.5rem;
        }

        .primary-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.85rem 1.5rem;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
        }

        .primary-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
        }

        .primary-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .btn-arrow {
          width: 18px;
          height: 18px;
          transition: transform 0.3s ease;
        }

        .primary-btn:hover .btn-arrow {
          transform: translateX(3px);
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .spinner-small {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .prescription-list {
          max-height: 400px;
          overflow-y: auto;
        }

        .medicine-item {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 12px;
          margin-bottom: 0.75rem;
          transition: all 0.3s ease;
        }

        .medicine-item:hover:not(.dispatched) {
          background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
          transform: translateX(5px);
        }

        .medicine-item.dispatched {
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
        }

        .medicine-item.dispatching {
          opacity: 0.7;
        }

        .medicine-info {
          flex: 1;
        }

        .medicine-name {
          margin: 0;
          font-weight: 700;
          color: #1e293b;
          font-size: 1rem;
        }

        .medicine-details {
          display: flex;
          gap: 0.75rem;
          margin-top: 0.5rem;
          flex-wrap: wrap;
        }

        .detail-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.25rem 0.6rem;
          background: rgba(99, 102, 241, 0.1);
          color: #6366f1;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .dispatched-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
        }

        .dispatch-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .dispatch-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
        }

        .dispatch-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .empty-state {
          text-align: center;
          padding: 2rem 1rem;
          transition: opacity 0.3s ease;
        }

        .empty-state.loading {
          opacity: 0.5;
        }

        .empty-icon {
          width: 80px;
          height: 80px;
          margin: 0 auto 1rem;
          color: #cbd5e1;
        }

        .empty-message {
          color: #64748b;
          font-size: 0.95rem;
        }

        .update-price-btn {
          width: 100%;
          margin-top: 0.5rem;
        }

        .message-toast {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.85rem 1rem;
          border-radius: 12px;
          margin-top: 1rem;
          animation: slideIn 0.4s ease-out;
        }

        .message-toast.success {
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          color: #065f46;
          border: 1px solid #10b981;
        }

        .message-toast.error {
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          color: #991b1b;
          border: 1px solid #ef4444;
        }

        .action-section {
          flex-shrink: 0;
        }

        /* Scrollbar Styling */
        .prescription-list::-webkit-scrollbar {
          width: 6px;
        }

        .prescription-list::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }

        .prescription-list::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border-radius: 10px;
        }

        .prescription-list::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
        }
      `}</style>
    </div>
  );
}

export default PharmacyDashboard;