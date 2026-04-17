
import HomePage from './components/Homepage.js';
import Patientregister from './components/Patientregister.js';
import PatientLogin from './components/Patientlogin.js';
import Dashboardpatient from './components/Dashboardpatient.js';
import Doctorlogin from './components/Doctorlogin.js';
import Pharmalogin  from './components/Pharmalogin.js';
import Diagnosislogin from './components/Diagnosislogin.js';
import Admin from './components/Admin.js';
import Doctordashboard from './components/DoctorDashboard.js';
import PharmacyDashboard from './components/PharmacyDashboard.js';
import DiagnosisDashboard from './components/DiagnosisDashboard.js';
import BillingLogin from './components/BillingLogin.js';
import BillingDashboard from './components/BillingDashboard.js';


import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/patient-login" element={<PatientLogin/>} />
        <Route path="/patient-register" element={<Patientregister/>} />
        <Route path="/patient-dashboard" element={<Dashboardpatient/>} />
        <Route path="/doctor-login" element={<Doctorlogin/>} />
        <Route path="/pharmacy-login" element={<Pharmalogin/>} />
        <Route path="/diagnosis-login" element={<Diagnosislogin/>} />
        <Route path="/admin" element={<Admin/>} />
        <Route path="/doctor-dashboard" element={<Doctordashboard/>} />
        <Route path="/pharmacy-dashboard" element={<PharmacyDashboard/>} />
        <Route path="/diagnosis-dashboard" element={<DiagnosisDashboard/>} />
        <Route path="/billing-login" element={<BillingLogin />} />
        <Route path="/billing-dashboard" element={<BillingDashboard />} />
      </Routes>
    </Router>
    
  );
}

export default App;
