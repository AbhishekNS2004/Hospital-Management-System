import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./hospital.css";

function HomePage() {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Track mouse for parallax effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const dashboards = [
    { name: "Patient Portal", path: "/patient-login", icon: "🤝", desc: "Access your medical records and registration details securely.", color: "#6366f1" },
    { name: "Doctor Cabinet", path: "/doctor-login", icon: "👨‍⚕️", desc: "Digital health interactions and clinical observations.", color: "#4f46e5" },
    { name: "Pharmacy", path: "/pharmacy-login", icon: "💊", desc: "Medicine dispense tracking and price management.", color: "#10b981" },
    { name: "Lab Center", path: "/diagnosis-login", icon: "🔬", desc: "Diagnostics processing and digital result delivery.", color: "#f59e0b" },
    { name: "Billing Center", path: "/billing-login", icon: "🧾", desc: "Consolidated billing and financial invoice generation.", color: "#0ea5e9" },
    { name: "Core Admin", path: "/admin", icon: "🛡️", desc: "System infrastructure and staff account orchestration.", color: "#8b5cf6" },
  ];

  return (
    <div className="homepage-root">
      {/* Animated Background Elements */}
      <div className="animated-bg">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
        <div className="floating-shape shape-5"></div>
      </div>

      {/* Gradient Mesh Background */}
      <div className="gradient-mesh" style={{
        transform: `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)`
      }}></div>

      <div className="homepage-hero">
        <div className="hero-badge animate-fade-in">
          <span className="pulse-dot"></span>
          Welcome to City Hospital
        </div>
        <h1 className="animate-title">
          <span className="title-line">City</span>
          <span className="title-line gradient-text">Hospital</span>
        </h1>
        <p className="animate-fade-in-up">
          A premium, high-performance Hospital Management System optimized for
          <span className="highlight-text">medical precision</span> and
          <span className="highlight-text gradient-text">exceptional patient experiences</span>.
        </p>
        <div className="hero-cta animate-fade-in delay-3">
          <div className="stat-card">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Care Available</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">50+</span>
            <span className="stat-label">Specialists</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">10K+</span>
            <span className="stat-label">Patients Served</span>
          </div>
        </div>
      </div>

      <div className="section-divider">
        <div className="divider-line"></div>
        <span className="divider-text">Select Your Portal</span>
        <div className="divider-line"></div>
      </div>

      <div className="nav-card-grid">
        {dashboards.map((item, index) => (
          <div
            key={index}
            className="nav-card"
            onClick={() => navigate(item.path)}
            style={{
              animationDelay: `${index * 0.1}s`,
              '--card-color': item.color
            }}
          >
            <div className="card-glow" style={{ background: `radial-gradient(circle, ${item.color}33 0%, transparent 70%)` }}></div>
            <div className="icon-box" style={{
              background: `linear-gradient(135deg, ${item.color}22 0%, ${item.color}11 100%)`,
              boxShadow: `0 8px 32px ${item.color}33`
            }}>
              <span className="icon-emoji">{item.icon}</span>
              <div className="icon-ring" style={{ borderColor: item.color }}></div>
            </div>
            <h3 style={{ color: item.color }}>{item.name}</h3>
            <p>{item.desc}</p>
            <div className="card-cta" style={{ color: item.color }}>
              <span>ACCESS GATEWAY</span>
              <span className="arrow-icon">→</span>
            </div>
          </div>
        ))}
      </div>

      <footer className="homepage-footer">
        <div className="footer-content">
          <div className="footer-logo">🏥</div>
          <p className="footer-tagline">Precision Care. High Standards.</p>
          <p className="footer-copyright">&copy; {new Date().getFullYear()} Unity Health Informatics</p>
        </div>
      </footer>

      {/* Custom Styles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(5deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .animated-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .floating-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.5;
          animation: float 6s ease-in-out infinite;
        }

        .shape-1 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          top: 10%;
          left: 10%;
          animation-delay: 0s;
        }

        .shape-2 {
          width: 200px;
          height: 200px;
          background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
          top: 60%;
          right: 15%;
          animation-delay: 1s;
        }

        .shape-3 {
          width: 250px;
          height: 250px;
          background: linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%);
          bottom: 20%;
          left: 20%;
          animation-delay: 2s;
        }

        .shape-4 {
          width: 180px;
          height: 180px;
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          top: 30%;
          right: 30%;
          animation-delay: 3s;
        }

        .shape-5 {
          width: 220px;
          height: 220px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          bottom: 40%;
          right: 40%;
          animation-delay: 4s;
        }

        .gradient-mesh {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(ellipse at 50% 50%, rgba(99, 102, 241, 0.03) 0%, transparent 50%);
          pointer-events: none;
          z-index: 0;
          transition: transform 0.3s ease-out;
        }

        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
          opacity: 0;
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out 0.2s forwards;
          opacity: 0;
        }

        .animate-title {
          animation: scaleIn 0.8s ease-out 0.1s forwards;
          opacity: 0;
        }

        .delay-3 {
          animation-delay: 0.3s !important;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: 50px;
          font-size: 0.875rem;
          font-weight: 600;
          color: #4f46e5;
          margin-bottom: 1.5rem;
        }

        .pulse-dot {
          width: 8px;
          height: 8px;
          background: #4f46e5;
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        }

        .title-line {
          display: block;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 800;
          letter-spacing: -0.04em;
          line-height: 1.1;
        }

        .gradient-text {
          background: linear-gradient(135deg, #1e293b 0%, #4f46e5 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .highlight-text {
          font-weight: 600;
          color: #1e293b;
        }

        .hero-cta {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          margin-top: 2.5rem;
          flex-wrap: wrap;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: 16px;
          padding: 1.25rem 1.5rem;
          text-align: center;
          min-width: 140px;
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(99, 102, 241, 0.15);
          border-color: #4f46e5;
        }

        .stat-number {
          display: block;
          font-size: 1.75rem;
          font-weight: 800;
          background: linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-label {
          display: block;
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 0.25rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .section-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          margin: 4rem 0 3rem 0;
        }

        .divider-line {
          width: 100px;
          height: 2px;
          background: linear-gradient(90deg, transparent 0%, #e2e8f0 50%, transparent 100%);
        }

        .divider-text {
          font-size: 0.875rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 0.5rem 1.5rem;
          background: rgba(255, 255, 255, 0.5);
          border-radius: 50px;
          border: 1px solid #e2e8f0;
        }

        .nav-card {
          position: relative;
          overflow: hidden;
        }

        .nav-card:hover {
          transform: translateY(-12px) scale(1.02);
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.12);
        }

        .card-glow {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }

        .nav-card:hover .card-glow {
          opacity: 1;
        }

        .icon-box {
          position: relative;
          width: 90px;
          height: 90px;
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 2rem auto;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .nav-card:hover .icon-box {
          transform: rotate(-10deg) scale(1.1);
        }

        .icon-emoji {
          font-size: 2.75rem;
          transition: transform 0.3s ease;
        }

        .nav-card:hover .icon-emoji {
          transform: scale(1.15);
        }

        .icon-ring {
          position: absolute;
          top: -5px;
          left: -5px;
          right: -5px;
          bottom: -5px;
          border: 2px solid transparent;
          border-radius: 28px;
          opacity: 0;
          transition: all 0.3s ease;
        }

        .nav-card:hover .icon-ring {
          opacity: 0.5;
          transform: scale(1.1);
        }

        .card-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-top: 1.5rem;
          transition: all 0.3s ease;
        }

        .nav-card:hover .card-cta {
          gap: 0.75rem;
        }

        .arrow-icon {
          transition: transform 0.3s ease;
        }

        .nav-card:hover .arrow-icon {
          transform: translateX(5px);
        }

        .homepage-footer {
          margin-top: 6rem;
          padding: 3rem 2rem;
          background: linear-gradient(180deg, transparent 0%, rgba(99, 102, 241, 0.05) 100%);
          border-top: 1px solid rgba(99, 102, 241, 0.1);
        }

        .footer-content {
          text-align: center;
        }

        .footer-logo {
          font-size: 3rem;
          margin-bottom: 1rem;
          animation: pulse 3s ease-in-out infinite;
        }

        .footer-tagline {
          font-size: 1rem;
          font-weight: 600;
          color: #4f46e5;
          margin-bottom: 0.5rem;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .footer-copyright {
          color: #94a3b8;
          font-size: 0.875rem;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .hero-cta {
            flex-direction: column;
            align-items: center;
          }

          .section-divider {
            flex-direction: column;
            gap: 0.5rem;
          }

          .divider-line {
            width: 60px;
          }

          .nav-card-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default HomePage;