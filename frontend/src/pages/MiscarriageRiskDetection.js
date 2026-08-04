import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, Activity, Thermometer, Droplet, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';
import './MiscarriageRiskDetection.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

function MiscarriageRiskDetection() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const [formData, setFormData] = useState({
    age: '',
    systolic_bp: '',
    diastolic_bp: '',
    blood_sugar: '',
    body_temp: '',
    heart_rate: ''
  });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_URL}/risk-detection/miscarriage/assessments/?limit=5`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data.assessments || []);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('access_token');
      
      // Convert string values to numbers
      const payload = {
        age: parseInt(formData.age),
        systolic_bp: parseInt(formData.systolic_bp),
        diastolic_bp: parseInt(formData.diastolic_bp),
        blood_sugar: parseFloat(formData.blood_sugar),
        body_temp: parseFloat(formData.body_temp),
        heart_rate: parseInt(formData.heart_rate)
      };

      const response = await axios.post(
        `${API_URL}/risk-detection/miscarriage/predict/`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setResult(response.data);
      fetchHistory(); // Refresh history
    } catch (error) {
      console.error('Error predicting risk:', error);
      alert(error.response?.data?.error || 'Error predicting risk. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return '#4caf50';
      case 'mid':
      case 'medium':
        return '#ff9800';
      case 'high':
        return '#f44336';
      default:
        return '#666';
    }
  };

  const getRiskIcon = (level) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return <CheckCircle size={48} />;
      case 'mid':
      case 'medium':
        return <AlertCircle size={48} />;
      case 'high':
        return <AlertCircle size={48} />;
      default:
        return <Activity size={48} />;
    }
  };

  return (
    <div className="miscarriage-risk-container">
      <button className="back-button" onClick={() => navigate('/risk-detection')}>
        <ArrowLeft size={20} /> Back to Risk Detection
      </button>

      <div className="page-header">
        <Heart className="header-icon" size={48} />
        <h1>Miscarriage Risk Detection</h1>
        <p>ML-powered assessment using maternal health vitals</p>
      </div>

      <div className="content-grid">
        <div className="form-section">
          <div className="card">
            <h2>Enter Your Vitals</h2>
            <p className="card-subtitle">Provide your current health measurements for AI analysis</p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>
                  <Activity size={18} />
                  Age (years)
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g., 28"
                  required
                  min="15"
                  max="50"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    <TrendingUp size={18} />
                    Systolic BP (mmHg)
                  </label>
                  <input
                    type="number"
                    name="systolic_bp"
                    value={formData.systolic_bp}
                    onChange={handleChange}
                    placeholder="e.g., 120"
                    required
                    min="70"
                    max="200"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <TrendingUp size={18} />
                    Diastolic BP (mmHg)
                  </label>
                  <input
                    type="number"
                    name="diastolic_bp"
                    value={formData.diastolic_bp}
                    onChange={handleChange}
                    placeholder="e.g., 80"
                    required
                    min="40"
                    max="130"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  <Droplet size={18} />
                  Blood Sugar (mmol/L)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="blood_sugar"
                  value={formData.blood_sugar}
                  onChange={handleChange}
                  placeholder="e.g., 6.5"
                  required
                  min="2"
                  max="20"
                />
              </div>

              <div className="form-group">
                <label>
                  <Thermometer size={18} />
                  Body Temperature (°F)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="body_temp"
                  value={formData.body_temp}
                  onChange={handleChange}
                  placeholder="e.g., 98.6"
                  required
                  min="95"
                  max="105"
                />
              </div>

              <div className="form-group">
                <label>
                  <Heart size={18} />
                  Heart Rate (bpm)
                </label>
                <input
                  type="number"
                  name="heart_rate"
                  value={formData.heart_rate}
                  onChange={handleChange}
                  placeholder="e.g., 75"
                  required
                  min="40"
                  max="150"
                />
              </div>

              <button 
                type="submit" 
                className="submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Activity size={20} />
                    Predict Risk
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="results-section">
          {result ? (
            <div className="card result-card">
              <div className="result-header" style={{ borderColor: getRiskColor(result.risk_level) }}>
                <div className="risk-icon" style={{ color: getRiskColor(result.risk_level) }}>
                  {getRiskIcon(result.risk_level)}
                </div>
                <h2>Risk Assessment Result</h2>
                <div className="risk-level" style={{ background: getRiskColor(result.risk_level) }}>
                  {result.risk_level?.toUpperCase()} RISK
                </div>
              </div>

              <div className="result-stats">
                <div className="stat">
                  <span className="stat-label">Risk Score</span>
                  <span className="stat-value">{(result.risk_score * 100).toFixed(1)}%</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Confidence</span>
                  <span className="stat-value">{(result.confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Next Checkup</span>
                  <span className="stat-value">{result.next_checkup}</span>
                </div>
              </div>

              <div className="calculated-features">
                <h3>Calculated Features</h3>
                <div className="features-grid">
                  <div className="feature">
                    <span>Pulse Pressure:</span>
                    <strong>{result.calculated_features?.pulse_pressure}</strong>
                  </div>
                  <div className="feature">
                    <span>BP Ratio:</span>
                    <strong>{result.calculated_features?.bp_ratio}</strong>
                  </div>
                  <div className="feature">
                    <span>BS Squared:</span>
                    <strong>{result.calculated_features?.bs_squared}</strong>
                  </div>
                </div>
              </div>

              <div className="recommendations">
                <h3>Recommendations</h3>
                <ul>
                  {result.recommendations?.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>

              {result.llm_explanation && (
                <div className="llm-explanation">
                  <h3>AI-Powered Explanation</h3>
                  <p>{result.llm_explanation}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card placeholder-card">
              <Activity size={64} className="placeholder-icon" />
              <h3>Waiting for Assessment</h3>
              <p>Fill in your vitals and click "Predict Risk" to get your assessment</p>
            </div>
          )}

          {history.length > 0 && (
            <div className="card history-card">
              <div className="history-header">
                <h3>
                  <Clock size={20} />
                  Recent Assessments
                </h3>
                <button 
                  className="toggle-history"
                  onClick={() => setShowHistory(!showHistory)}
                >
                  {showHistory ? 'Hide' : 'Show'}
                </button>
              </div>

              {showHistory && (
                <div className="history-list">
                  {history.map((item) => (
                    <div key={item.id} className="history-item">
                      <div className="history-risk" style={{ background: getRiskColor(item.risk_level) }}>
                        {item.risk_level?.toUpperCase()}
                      </div>
                      <div className="history-details">
                        <span className="history-score">{(item.risk_score * 100).toFixed(0)}% risk</span>
                        <span className="history-date">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="info-banner">
        <AlertCircle size={24} />
        <div>
          <strong>Medical Disclaimer:</strong> This AI assessment is for informational purposes only. 
          Always consult with your healthcare provider for medical advice and decisions.
        </div>
      </div>
    </div>
  );
}

export default MiscarriageRiskDetection;
