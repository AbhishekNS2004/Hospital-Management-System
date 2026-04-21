import React, { useState } from "react";
import axios from "axios";
import "./hospital.css";

function BillingDashboard() {
  const [patientId, setPatientId] = useState("");
  const [billDetails, setBillDetails] = useState(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const agentName = localStorage.getItem("billing_name") || "Agent";
  const [showQR, setShowQR] = useState(false);

  const fetchBill = async () => {
    if (!patientId) {
      setMessage("Please enter Patient ID");
      return;
    }
    setIsLoading(true);
    setMessage("");
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/billing/${patientId}/`);
      setBillDetails(res.data);
    } catch (err) {
      console.error(err);
      setMessage("Patient records not found or error calculating bill.");
      setBillDetails(null);
    } finally {
      setIsLoading(false);
    }
  };

  const printInvoice = () => {
    window.print();
  };
  
    
  

  return (
    <div className="dashboard-wrapper billing-dashboard">
      {/* Animated Background Gradient */}
      <div className="animated-bg" />

      <div className="navbar navbar-billing">
        <div className="navbar-brand">
          <span className="pulse-icon">🧾</span>
          <h2>Billing & Revenue</h2>
        </div>
        <div className="navbar-actions">
          <button onClick={() => window.print()} className="btn-print no-print">
            <span className="btn-icon">🖨️</span> Print Invoice
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("billing_id");
              window.location.href = "/";
            }}
            className="btn-logout"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        {/* PATIENT SEARCH CARD */}
        <div className="card search-card no-print">
          <div className="card-header">
            <div className="card-icon-wrapper">
              <span className="card-icon">💰</span>
            </div>
            <h3>Invoice Generator</h3>
          </div>
          <p className="card-description">Search for a patient to generate their consolidated hospital bill</p>
          <div className="search-box">
            <div className="input-group">
              <span className="input-prefix">🔍</span>
              <input
                type="number"
                placeholder="Enter Patient ID (e.g., 123456)"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fetchBill()}
                className="patient-id-input"
              />
            </div>
            <button
              className="btn-generate primary-btn"
              onClick={fetchBill}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner" /> Generating...
                </>
              ) : (
                <>
                  <span>📄</span> Generate Bill
                </>
              )}
            </button>
          </div>
        </div>

        {/* BILLING STATS CARDS */}
        {billDetails && (
          <div className="stats-row no-print">
            <div className="stat-card stat-card-1">
              <div className="stat-icon">👤</div>
              <div className="stat-value">{billDetails.patient_name}</div>
              <div className="stat-label">Patient Name</div>
            </div>
            <div className="stat-card stat-card-2">
              <div className="stat-icon">🏥</div>
              <div className="stat-value">{billDetails.doctor_details?.length || 0}</div>
              <div className="stat-label">Doctors Consulted</div>
            </div>
            <div className="stat-card stat-card-3">
              <div className="stat-icon">🧪</div>
              <div className="stat-value">{billDetails.test_details?.length || 0}</div>
              <div className="stat-label">Tests Done</div>
            </div>
            <div className="stat-card stat-card-4">
              <div className="stat-icon">💊</div>
              <div className="stat-value">{billDetails.medicine_details?.length || 0}</div>
              <div className="stat-label">Medicines</div>
            </div>
          </div>
        )}

        {/* INVOICE CARD */}
        {billDetails && (
          <div className="card invoice-container invoice-animate">
            <div className="invoice-header">
              <div className="invoice-brand">
                <div className="brand-logo">🏥</div>
                <div>
                  <h1 className="invoice-title">INVOICE</h1>
                  <p className="invoice-date">Date: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
              <div className="invoice-hospital">
                <h3>Hospital Management System</h3>
                <p>123 Healthcare Way, Medcity</p>
                <p>📞 +1 (555) HMS-HEALTH</p>
              </div>
            </div>

            <div className="invoice-info-grid">
              <div className="invoice-info-card bill-to">
                <h4 className="info-label">
                  <span className="label-icon">👤</span> Bill To:
                </h4>
                <p className="info-value">{billDetails.patient_name}</p>
                <p className="info-id">ID: <strong>{billDetails.patient_id}</strong></p>
              </div>
              <div className="invoice-info-card status-card">
                <h4 className="info-label">
                  <span className="label-icon">📊</span> Status:
                </h4>
                <div className="status-badge pulse-badge">
                  ⏳ PENDING PAYMENT
                </div>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="invoice-table">
                <thead>
                  <tr>
                    <th><span className="th-icon">📋</span> Description</th>
                    <th><span className="th-icon">ℹ️</span> Details</th>
                    <th className="text-right"><span className="th-icon">💰</span> Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {billDetails.doctor_details.map((d, i) => (
                    <tr key={`dr-${i}`} className="table-row-animate" style={{ animationDelay: `${i * 0.1}s` }}>
                      <td>
                        <div className="item-cell">
                          <span className="item-icon">👨‍⚕️</span>
                          <span>Doctor Consultation</span>
                        </div>
                      </td>
                      <td>Dr. {d.name}</td>
                      <td className="amount-cell">₹{parseFloat(d.fee).toFixed(2)}</td>
                    </tr>
                  ))}

                  {billDetails.test_details.map((t, i) => (
                    <tr key={`test-${i}`} className="table-row-animate" style={{ animationDelay: `${(billDetails.doctor_details?.length || 0) + i * 0.1}s` }}>
                      <td>
                        <div className="item-cell">
                          <span className="item-icon">🧪</span>
                          <span>Diagnostic Test</span>
                        </div>
                      </td>
                      <td>{t.name}</td>
                      <td className="amount-cell">₹{parseFloat(t.cost).toFixed(2)}</td>
                    </tr>
                  ))}

                  {billDetails.medicine_details.map((m, i) => (
                    <tr key={`med-${i}`} className="table-row-animate" style={{ animationDelay: `${(billDetails.doctor_details?.length || 0) + (billDetails.test_details?.length || 0) + i * 0.1}s` }}>
                      <td>
                        <div className="item-cell">
                          <span className="item-icon">💊</span>
                          <span>Medication</span>
                        </div>
                      </td>
                      <td>{m.medicine}</td>
                      <td className="amount-cell">₹{parseFloat(m.cost) || 0 > 0 ? parseFloat(m.cost).toFixed(2) : "0.00*"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="invoice-footer">
              <div className="total-section">
                <div className="total-row">
                  <span className="total-label">GRAND TOTAL:</span>
                  <span className="total-amount animate-amount">₹{parseFloat(billDetails.total_bill).toFixed(2)}</span>
                </div>
                <p className="total-note">* Medicines marked 0.00 might need pharmacy cost verification</p>
              </div>
            </div>

            <div className="invoice-actions no-print">
              <button className="btn-action btn-print" onClick={printInvoice}>
                <span>🖨️</span> Print Invoice
              </button>
              <button className="btn-action btn-pay" onClick={() => setShowQR(true)}>
                <span>💳</span> Proceed to Payment
              </button>
            </div>
          </div>
        )}

        {message && (
          <div className={`message-box no-print ${message.includes('error') ? 'message-error' : 'message-success'}`}>
            <span className="message-icon">{message.includes('error') ? '❌' : '✅'}</span>
            {message}
          </div>
        )}
      </div>

      {/* QR PAYMENT MODAL */}
      {showQR && (
        <div className="modal-overlay" onClick={() => setShowQR(false)}>
          <div className="modal-content payment-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowQR(false)}>✕</button>
            <div className="payment-header">
              <div className="payment-icon-wrapper">
                <span className="payment-icon">💳</span>
              </div>
              <h3>Scan & Pay</h3>
              <p>Complete your payment using UPI</p>
            </div>
            <div className="qr-wrapper">
              <div className="qr-frame">
                <img
                  src="/my scan.jpeg"
                  alt="QR Payment"
                  className="qr-image"
                />
              </div>
            </div>
            <div className="payment-details">
              <p className="upi-label">UPI ID:</p>
              <p className="upi-id">abhishekns142-1@okaxis</p>
              <button className="btn-copy" onClick={() => navigator.clipboard.writeText('abhishekns142-1@okaxis')}>
                📋 Copy UPI ID
              </button>
            </div>
            <div className="payment-footer">
              <p>🔒 Secure Payment Gateway</p>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          /* Animated Background */
          .animated-bg {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab);
            background-size: 400% 400%;
            animation: gradientBG 15s ease infinite;
            z-index: -1;
            opacity: 0.1;
          }

          @keyframes gradientBG {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }

          /* Navbar Animations */
          .navbar-billing {
            background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            box-shadow: 0 4px 20px rgba(14, 165, 233, 0.3);
          }

          .navbar-brand {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .pulse-icon {
            animation: pulse 2s ease-in-out infinite;
          }

          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
          }

          .btn-print {
            background: rgba(255, 255, 255, 0.2);
            border: 2px solid rgba(255, 255, 255, 0.3);
            color: white;
            padding: 0.6rem 1.2rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            backdrop-filter: blur(10px);
          }

          .btn-print:hover {
            background: rgba(255, 255, 255, 0.3);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
          }

          .btn-logout {
            background: rgba(239, 68, 68, 0.9);
            border: none;
            color: white;
            padding: 0.6rem 1.2rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
          }

          .btn-logout:hover {
            background: #ef4444;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(239, 68, 68, 0.4);
          }

          /* Search Card */
          .search-card {
            background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
            border: none;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            animation: slideDown 0.6s ease;
          }

          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-30px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .card-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1rem;
          }

          .card-icon-wrapper {
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, #0ea5e9, #0284c7);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: bounce 2s infinite;
          }

          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
          }

          .card-icon {
            font-size: 1.5rem;
          }

          .card-description {
            color: var(--text-muted);
            margin-bottom: 1.5rem;
          }

          .search-box {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
          }

          .input-group {
            flex: 1;
            min-width: 250px;
            position: relative;
          }

          .input-prefix {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            font-size: 1.2rem;
          }

          .patient-id-input {
            width: 100%;
            padding: 1rem 1rem 1rem 3rem;
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            font-size: 1rem;
            transition: all 0.3s;
          }

          .patient-id-input:focus {
            outline: none;
            border-color: #0ea5e9;
            box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.1);
          }

          .btn-generate {
            background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            border: none;
            padding: 1rem 2rem;
            border-radius: 12px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            min-width: 180px;
            justify-content: center;
          }

          .btn-generate:hover:not(:disabled) {
            transform: translateY(-3px);
            box-shadow: 0 15px 30px rgba(14, 165, 233, 0.4);
          }

          .btn-generate:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .spinner {
            width: 20px;
            height: 20px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top-color: white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }

          /* Stats Cards */
          .stats-row {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.5rem;
            margin-bottom: 2rem;
          }

          .stat-card {
            background: white;
            padding: 1.5rem;
            border-radius: 16px;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            transition: all 0.4s;
            animation: scaleIn 0.5s ease backwards;
          }

          .stat-card-1 { animation-delay: 0.1s; }
          .stat-card-2 { animation-delay: 0.2s; }
          .stat-card-3 { animation-delay: 0.3s; }
          .stat-card-4 { animation-delay: 0.4s; }

          @keyframes scaleIn {
            from { opacity: 0; transform: scale(0.8); }
            to { opacity: 1; transform: scale(1); }
          }

          .stat-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
          }

          .stat-icon {
            font-size: 2.5rem;
            margin-bottom: 0.5rem;
          }

          .stat-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 0.25rem;
          }

          .stat-label {
            font-size: 0.85rem;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          /* Invoice Animation */
          .invoice-animate {
            animation: invoiceSlideUp 0.8s ease;
          }

          @keyframes invoiceSlideUp {
            from { opacity: 0; transform: translateY(50px); }
            to { opacity: 1; transform: translateY(0); }
          }

          /* Invoice Header */
          .invoice-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 2rem;
            border-bottom: 3px solid #e2e8f0;
            margin-bottom: 2rem;
          }

          .invoice-brand {
            display: flex;
            align-items: center;
            gap: 1rem;
          }

          .brand-logo {
            font-size: 3rem;
            animation: float 3s ease-in-out infinite;
          }

          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }

          .invoice-title {
            font-size: 2.5rem;
            font-weight: 800;
            background: linear-gradient(135deg, #0ea5e9, #0284c7);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin: 0;
          }

          .invoice-date {
            color: #64748b;
            margin: 0.25rem 0 0 0;
          }

          .invoice-hospital {
            text-align: right;
          }

          .invoice-hospital h3 {
            margin: 0 0 0.5rem 0;
            color: #1e293b;
          }

          .invoice-hospital p {
            margin: 0.25rem 0;
            color: #64748b;
          }

          /* Invoice Info Grid */
          .invoice-info-grid {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 1.5rem;
            margin-bottom: 2rem;
          }

          .invoice-info-card {
            padding: 1.5rem;
            border-radius: 12px;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          }

          .info-label {
            font-size: 0.8rem;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 0.75rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .info-value {
            font-size: 1.1rem;
            color: #1e293b;
            margin: 0.25rem 0;
          }

          .info-id {
            font-size: 0.9rem;
            color: #64748b;
          }

          .status-badge {
            display: inline-block;
            padding: 0.5rem 1rem;
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            color: #92400e;
            border-radius: 20px;
            font-weight: 700;
            font-size: 0.85rem;
          }

          .pulse-badge {
            animation: pulseBadge 2s ease-in-out infinite;
          }

          @keyframes pulseBadge {
            0%, 100% { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0.4); }
            50% { box-shadow: 0 0 0 10px rgba(251, 191, 36, 0); }
          }

          /* Table Styles */
          .table-wrapper {
            overflow-x: auto;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          }

          .invoice-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0;
          }

          .invoice-table th {
            background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            color: white;
            padding: 1.25rem 1rem;
            text-align: left;
            font-weight: 700;
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          .invoice-table th:first-child {
            border-radius: 12px 0 0 0;
          }

          .invoice-table th:last-child {
            border-radius: 0 12px 0 0;
          }

          .th-icon {
            margin-right: 0.5rem;
          }

          .invoice-table td {
            padding: 1rem;
            border-bottom: 1px solid #e2e8f0;
            background: white;
            transition: all 0.2s;
          }

          .invoice-table tbody tr:hover td {
            background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          }

          .table-row-animate {
            animation: slideInRow 0.5s ease backwards;
          }

          @keyframes slideInRow {
            from { opacity: 0; transform: translateX(-20px); }
            to { opacity: 1; transform: translateX(0); }
          }

          .item-cell {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .item-icon {
            font-size: 1.2rem;
          }

          .amount-cell {
            font-weight: 700;
            color: #0ea5e9;
            font-size: 1.1rem;
          }

          .text-right {
            text-align: right;
          }

          /* Invoice Footer */
          .invoice-footer {
            margin-top: 2rem;
            padding-top: 2rem;
            border-top: 2px dashed #e2e8f0;
          }

          .total-section {
            text-align: right;
          }

          .total-row {
            display: flex;
            justify-content: flex-end;
            align-items: center;
            gap: 1rem;
            margin-bottom: 0.5rem;
          }

          .total-label {
            font-size: 1rem;
            color: #64748b;
            font-weight: 600;
          }

          .total-amount {
            font-size: 2.5rem;
            font-weight: 800;
            background: linear-gradient(135deg, #10b981, #059669);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: countUp 0.8s ease;
          }

          @keyframes countUp {
            from { opacity: 0; transform: scale(0.5); }
            to { opacity: 1; transform: scale(1); }
          }

          .total-note {
            font-size: 0.8rem;
            color: #94a3b8;
            font-style: italic;
          }

          /* Invoice Actions */
          .invoice-actions {
            display: flex;
            justify-content: center;
            gap: 1rem;
            margin-top: 2rem;
            flex-wrap: wrap;
          }

          .btn-action {
            padding: 1rem 2rem;
            border-radius: 12px;
            font-weight: 700;
            font-size: 1rem;
            cursor: pointer;
            transition: all 0.3s;
            border: none;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .btn-action:hover {
            transform: translateY(-3px);
          }

          .btn-print {
            background: linear-gradient(135deg, #64748b 0%, #475569 100%);
            color: white;
          }

          .btn-print:hover {
            box-shadow: 0 15px 30px rgba(100, 116, 139, 0.4);
          }

          .btn-pay {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
          }

          .btn-pay:hover {
            box-shadow: 0 15px 30px rgba(16, 185, 129, 0.4);
          }

          /* Message Box */
          .message-box {
            padding: 1rem 1.5rem;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            animation: shake 0.5s ease;
            margin-top: 1rem;
          }

          .message-error {
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
          }

          .message-success {
            background: #f0fdf4;
            color: #16a34a;
            border: 1px solid #dcfce7;
          }

          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
          }

          /* Modal Styles */
          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(5px);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          .modal-content {
            background: white;
            border-radius: 24px;
            padding: 2.5rem;
            max-width: 450px;
            width: 90%;
            position: relative;
            animation: modalSlideUp 0.4s ease;
          }

          @keyframes modalSlideUp {
            from { opacity: 0; transform: translateY(50px) scale(0.9); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }

          .modal-close {
            position: absolute;
            top: 1rem;
            right: 1rem;
            background: #f1f5f9;
            border: none;
            width: 35px;
            height: 35px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 1.2rem;
            transition: all 0.3s;
          }

          .modal-close:hover {
            background: #e2e8f0;
            transform: rotate(90deg);
          }

          .payment-header {
            text-align: center;
            margin-bottom: 2rem;
          }

          .payment-icon-wrapper {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem auto;
            animation: scaleIn 0.5s ease;
          }

          .payment-icon {
            font-size: 2.5rem;
          }

          .payment-header h3 {
            font-size: 1.5rem;
            color: #1e293b;
            margin: 0;
          }

          .payment-header p {
            color: #64748b;
            margin: 0.5rem 0 0 0;
          }

          .qr-wrapper {
            display: flex;
            justify-content: center;
            margin: 1.5rem 0;
          }

          .qr-frame {
            padding: 1rem;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            border-radius: 20px;
          }

          .qr-image {
            width: 250px;
            height: 250px;
            border-radius: 12px;
            display: block;
          }

          .payment-details {
            text-align: center;
            margin-top: 1.5rem;
          }

          .upi-label {
            font-size: 0.85rem;
            color: #64748b;
            margin-bottom: 0.5rem;
          }

          .upi-id {
            font-size: 1.1rem;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 1rem;
            padding: 0.75rem;
            background: #f1f5f9;
            border-radius: 8px;
          }

          .btn-copy {
            background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
            border: none;
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
          }

          .btn-copy:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(14, 165, 233, 0.3);
          }

          .payment-footer {
            text-align: center;
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid #e2e8f0;
          }

          .payment-footer p {
            color: #10b981;
            font-size: 0.85rem;
            margin: 0;
          }

          /* Print Styles */
          @media print {
            .no-print { display: none !important; }
            .animated-bg { display: none; }
            body { background: white; padding: 0; }
            .card { box-shadow: none; border: none; padding: 0; }
            .dashboard-wrapper { padding: 0; }
            .navbar { display: none; }
          }
        `}
      </style>
    </div>
  );
}

export default BillingDashboard;
