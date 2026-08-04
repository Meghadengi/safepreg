import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Heart } from 'lucide-react';
import './RiskDetection.css';

function RiskDetection() {
  const navigate = useNavigate();

  return (
    <div className="risk-detection-container">
      <div className="risk-detection-header">
        <Activity className="header-icon" size={48} />
        <h1>Risk Detection</h1>
        <p>AI-powered pregnancy risk assessment tools</p>
      </div>

      <div className="risk-detection-cards">
        <div 
          className="risk-card miscarriage-card"
          onClick={() => navigate('/risk-detection/miscarriage')}
        >
          <div className="card-icon">
            <Heart size={48} />
          </div>
          <h2>Miscarriage Risk Detection</h2>
          <p>
            ML-powered assessment using maternal health vitals including blood pressure, 
            blood sugar, temperature, and heart rate.
          </p>
          <div className="card-features">
            <span className="feature-badge">✓ XGBoost ML Model</span>
            <span className="feature-badge">✓ 85%+ Accuracy</span>
            <span className="feature-badge">✓ Instant Results</span>
          </div>
          <button className="card-button">
            Start Assessment →
          </button>
        </div>

        <div 
          className="risk-card ultrasound-card"
          onClick={() => navigate('/risk-detection/ultrasound')}
        >
          <div className="card-icon">
            <Activity size={48} />
          </div>
          <h2>Ultrasound Maternal-Fetal Risk Detection</h2>
          <p>
            Comprehensive fetal assessment based on ultrasound measurements including 
            heart rate, amniotic fluid, and growth parameters.
          </p>
          <div className="card-features">
            <span className="feature-badge">✓ Fetal Monitoring</span>
            <span className="feature-badge">✓ Growth Tracking</span>
            <span className="feature-badge">✓ Clinical Guidelines</span>
          </div>
          <button className="card-button">
            Start Assessment →
          </button>
        </div>
      </div>

      <div className="info-section">
        <h3>How It Works</h3>
        <div className="info-steps">
          <div className="step">
            <div className="step-number">1</div>
            <h4>Enter Data</h4>
            <p>Provide your current health vitals or ultrasound measurements</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h4>AI Analysis</h4>
            <p>Our ML model analyzes your data using advanced algorithms</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h4>Get Results</h4>
            <p>Receive risk assessment with personalized recommendations</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h4>Track History</h4>
            <p>View your assessment history and trends over time</p>
          </div>
        </div>
      </div>

      <div className="disclaimer">
        <strong>⚠️ Medical Disclaimer:</strong> This tool provides risk assessments based on 
        AI analysis and should not replace professional medical advice. Always consult with 
        your healthcare provider for medical decisions.
      </div>
    </div>
  );
}

export default RiskDetection;
