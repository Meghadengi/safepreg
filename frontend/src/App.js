import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Doctor from './pages/Doctor';
import SOS from './pages/SOS';
import AIChat from './pages/AIChat';
import PersonalizedPlan from './pages/PersonalizedPlan';
import DailyMessage from './pages/DailyMessage';
import Offline from './pages/Offline';
import RiskDetection from './pages/RiskDetection';
import MiscarriageRiskDetection from './pages/MiscarriageRiskDetection';
import UltrasoundRiskDetection from './pages/UltrasoundRiskDetection';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function DoctorRoute({ children }) {
  const { user } = useAuth();
  return user && user.role === 'doctor' ? children : <Navigate to="/home" />;
}

function ConditionalNavbar() {
  const location = useLocation();
  // Hide navbar on home page since it has its own navigation
  if (location.pathname === '/home') {
    return null;
  }
  return <Navbar />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <ConditionalNavbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/doctor" element={<DoctorRoute><Doctor /></DoctorRoute>} />
            <Route path="/sos" element={<PrivateRoute><SOS /></PrivateRoute>} />
            <Route path="/ai-chat" element={<PrivateRoute><AIChat /></PrivateRoute>} />
            <Route path="/personalized-plan" element={<PrivateRoute><PersonalizedPlan /></PrivateRoute>} />
            <Route path="/risk-detection" element={<PrivateRoute><RiskDetection /></PrivateRoute>} />
            <Route path="/risk-detection/miscarriage" element={<PrivateRoute><MiscarriageRiskDetection /></PrivateRoute>} />
            <Route path="/risk-detection/ultrasound" element={<PrivateRoute><UltrasoundRiskDetection /></PrivateRoute>} />
            <Route path="/daily-message" element={<PrivateRoute><DailyMessage /></PrivateRoute>} />
            <Route path="/offline" element={<Offline />} />
            <Route path="/" element={<Navigate to="/home" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
