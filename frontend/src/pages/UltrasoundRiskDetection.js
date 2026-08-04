import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowLeft, Calendar, Heart, Droplets, Baby, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';
import './UltrasoundRiskDetection.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

function UltrasoundRiskDetection() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [assessmentMode, setAssessmentMode] = useState('manual'); // 'manual' or 'ai-image'
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    gestational_age: '',
    fetal_heart_rate: '',
    amniotic_fluid_index: '',
    placental_position: 'anterior',
    fetal_weight_estimate: '',
    biparietal_diameter: '',
    femur_length: '',
    abdominal_circumference: '',
    ultrasound_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_URL}/risk-detection/ultrasound/assessments/`, {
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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('access_token');
      
      if (assessmentMode === 'ai-image') {
        // AI Image-based analysis
        if (!selectedImage) {
          alert('Please select an ultrasound image');
          setLoading(false);
          return;
        }

        const formDataObj = new FormData();
        formDataObj.append('ultrasound_image', selectedImage);
        formDataObj.append('ultrasound_date', formData.ultrasound_date);
        formDataObj.append('notes', formData.notes);

        const response = await axios.post(
          `${API_URL}/risk-detection/ultrasound/predict-image/`,
          formDataObj,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        setResult(response.data.assessment);
        fetchHistory();
      } else {
        // Manual measurement-based analysis
        const payload = {
          gestational_age: parseInt(formData.gestational_age),
          fetal_heart_rate: parseInt(formData.fetal_heart_rate),
          amniotic_fluid_index: parseFloat(formData.amniotic_fluid_index),
          placental_position: formData.placental_position,
          fetal_weight_estimate: parseFloat(formData.fetal_weight_estimate),
          biparietal_diameter: formData.biparietal_diameter ? parseFloat(formData.biparietal_diameter) : null,
          femur_length: formData.femur_length ? parseFloat(formData.femur_length) : null,
          abdominal_circumference: formData.abdominal_circumference ? parseFloat(formData.abdominal_circumference) : null,
          ultrasound_date: formData.ultrasound_date,
          notes: formData.notes
        };

        const response = await axios.post(
          `${API_URL}/risk-detection/ultrasound/predict/`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        setResult(response.data.assessment);
        fetchHistory();
      }
    } catch (error) {
      console.error('Error predicting risk:', error);
      alert(error.response?.data?.error || error.response?.data?.details || 'Error predicting risk. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'low':
        return '#4caf50';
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
      case 'medium':
      case 'high':
        return <AlertCircle size={48} />;
      default:
        return <Activity size={48} />;
    }
  };

  return (
    <div className="ultrasound-risk-container">
      <button className="back-button" onClick={() => navigate('/risk-detection')}>
        <ArrowLeft size={20} /> Back to Risk Detection
      </button>

      <div className="page-header">
        <Activity className="header-icon" size={48} />
        <h1>Ultrasound Maternal-Fetal Risk Detection</h1>
        <p>Comprehensive fetal assessment based on ultrasound measurements</p>
      </div>

      <div className="content-grid">
        <div className="form-section">
          <div className="card">
            <h2>Ultrasound Risk Assessment</h2>
            <p className="card-subtitle">Choose assessment method</p>

            {/* Mode Selection */}
            <div className="mode-selector">
              <button
                type="button"
                className={`mode-button ${assessmentMode === 'manual' ? 'active' : ''}`}
                onClick={() => setAssessmentMode('manual')}
              >
                📊 Manual Input
              </button>
              <button
                type="button"
                className={`mode-button ${assessmentMode === 'ai-image' ? 'active' : ''}`}
                onClick={() => setAssessmentMode('ai-image')}
              >
                🤖 AI Image Analysis
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {assessmentMode === 'ai-image' ? (
                /* AI Image Upload Mode */
                <>
                  <div className="form-group">
                    <label>
                      <Activity size={18} />
                      Upload Ultrasound Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      required
                      className="file-input"
                    />
                    <p className="text-xs text-slate-500 mt-1">Accepted: PNG, JPG, JPEG</p>
                  </div>

                  {imagePreview && (
                    <div className="image-preview">
                      <img src={imagePreview} alt="Ultrasound preview" />
                      <p className="text-sm text-slate-600">Selected: {selectedImage?.name}</p>
                    </div>
                  )}

                  <div className="form-group">
                    <label>
                      <Calendar size={18} />
                      Ultrasound Date
                    </label>
                    <input
                      type="date"
                      name="ultrasound_date"
                      value={formData.ultrasound_date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Notes (Optional)</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Any additional observations..."
                      rows="3"
                    />
                  </div>
                </>
              ) : (
                /* Manual Input Mode */
                <>
                  <div className="form-group">
                    <label>
                      <Calendar size={18} />
                      Ultrasound Date
                    </label>
                    <input
                      type="date"
                      name="ultrasound_date"
                      value={formData.ultrasound_date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Baby size={18} />
                      Gestational Age (weeks)
                    </label>
                    <input
                      type="number"
                      name="gestational_age"
                      value={formData.gestational_age}
                      onChange={handleChange}
                      placeholder="e.g., 20"
                      required
                      min="6"
                      max="42"
                    />
                  </div>
                </>
              )}

              {assessmentMode === 'manual' && (
                <>
                  <div className="form-group">
                    <label>
                      <Heart size={18} />
                      Fetal Heart Rate (bpm)
                    </label>
                    <input
                      type="number"
                      name="fetal_heart_rate"
                      value={formData.fetal_heart_rate}
                      onChange={handleChange}
                      placeholder="e.g., 145"
                      required
                      min="80"
                      max="200"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Droplets size={18} />
                      Amniotic Fluid Index (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="amniotic_fluid_index"
                      value={formData.amniotic_fluid_index}
                      onChange={handleChange}
                      placeholder="e.g., 12.5"
                      required
                      min="0"
                      max="30"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Activity size={18} />
                      Placental Position
                    </label>
                    <select
                      name="placental_position"
                      value={formData.placental_position}
                      onChange={handleChange}
                      required
                    >
                      <option value="anterior">Anterior</option>
                      <option value="posterior">Posterior</option>
                      <option value="fundal">Fundal</option>
                      <option value="low-lying">Low-lying</option>
                      <option value="previa">Previa</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      <Baby size={18} />
                      Fetal Weight Estimate (grams)
                    </label>
                    <input
                      type="number"
                      name="fetal_weight_estimate"
                      value={formData.fetal_weight_estimate}
                      onChange={handleChange}
                      placeholder="e.g., 350"
                      required
                      min="50"
                      max="5000"
                    />
                  </div>

                  <div className="biometry-section">
                    <h3>Fetal Biometry (Optional)</h3>
                    
                    <div className="form-group">
                      <label>Biparietal Diameter (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        name="biparietal_diameter"
                        value={formData.biparietal_diameter}
                        onChange={handleChange}
                        placeholder="e.g., 48.5"
                      />
                    </div>

                    <div className="form-group">
                      <label>Femur Length (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        name="femur_length"
                        value={formData.femur_length}
                        onChange={handleChange}
                        placeholder="e.g., 32.0"
                      />
                    </div>

                    <div className="form-group">
                      <label>Abdominal Circumference (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        name="abdominal_circumference"
                        value={formData.abdominal_circumference}
                        onChange={handleChange}
                        placeholder="e.g., 165.0"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Notes (Optional)</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Any additional observations or notes..."
                      rows="3"
                    />
                  </div>
                </>
              )}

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
                    Assess Risk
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
                <h2>Ultrasound Assessment Result</h2>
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
                  <span className="stat-label">Next Checkup</span>
                  <span className="stat-value">
                    {new Date(result.next_checkup_date).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {result.detected_abnormalities && result.detected_abnormalities.length > 0 && (
                <div className="abnormalities">
                  <h3>⚠️ Detected Issues</h3>
                  <ul>
                    {result.detected_abnormalities.map((abnormality, index) => (
                      <li key={index}>{abnormality}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="recommendations">
                <h3>Recommendations</h3>
                <ul>
                  {result.recommendations?.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="card placeholder-card">
              <Activity size={64} className="placeholder-icon" />
              <h3>Waiting for Assessment</h3>
              <p>Fill in ultrasound measurements and click "Assess Risk" to get your results</p>
            </div>
          )}

          {history.length > 0 && (
            <div className="card history-card">
              <h3>Recent Ultrasound Assessments</h3>
              <div className="history-list">
                {history.slice(0, 3).map((item) => (
                  <div key={item.id} className="history-item">
                    <div className="history-risk" style={{ background: getRiskColor(item.risk_level) }}>
                      {item.risk_level?.toUpperCase()}
                    </div>
                    <div className="history-details">
                      <span className="history-info">
                        Week {item.gestational_age}
                      </span>
                      <span className="history-date">
                        {new Date(item.ultrasound_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="info-banner">
        <AlertCircle size={24} />
        <div>
          <strong>Medical Disclaimer:</strong> This assessment is based on clinical guidelines 
          and should not replace professional medical interpretation of ultrasound results. 
          Always consult with your healthcare provider.
        </div>
      </div>
    </div>
  );
}

export default UltrasoundRiskDetection;
