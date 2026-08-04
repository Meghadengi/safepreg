import React, { useState, useEffect } from 'react';
import { doctorAPI } from '../services/api';
import { Users, TrendingUp, MessageSquare, AlertTriangle } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './Doctor.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Doctor = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientDetail, setPatientDetail] = useState(null);
  const [adviceText, setAdviceText] = useState('');
  const [recommendationText, setRecommendationText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await doctorAPI.getPatients();
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientDetail = async (patientId) => {
    try {
      const response = await doctorAPI.getPatientDetail(patientId);
      setPatientDetail(response.data);
      setSelectedPatient(patientId);
    } catch (error) {
      console.error('Error fetching patient detail:', error);
    }
  };

  const handleSendAdvice = async (e) => {
    e.preventDefault();
    try {
      await doctorAPI.sendAdvice({
        patient: selectedPatient,
        message: adviceText,
        recommendation: recommendationText,
      });
      setAdviceText('');
      setRecommendationText('');
      alert('Advice sent successfully!');
    } catch (error) {
      console.error('Error sending advice:', error);
      alert('Failed to send advice');
    }
  };

  const getChartData = () => {
    if (!patientDetail?.health_logs) return null;

    const logs = [...patientDetail.health_logs].reverse();
    
    return {
      labels: logs.map(log => new Date(log.logged_at).toLocaleDateString()),
      datasets: [
        {
          label: 'Weight (kg)',
          data: logs.map(log => log.weight),
          borderColor: '#f8cdda',
          backgroundColor: 'rgba(248, 205, 218, 0.1)',
          tension: 0.4,
        },
        {
          label: 'BP Systolic',
          data: logs.map(log => log.bp_systolic),
          borderColor: '#1fc8db',
          backgroundColor: 'rgba(31, 200, 219, 0.1)',
          tension: 0.4,
        },
      ],
    };
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '40px' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="doctor-container">
      <div className="container">
        <div className="doctor-header">
          <h1>Doctor Dashboard</h1>
          <div className="stats-summary">
            <div className="summary-item">
              <Users size={20} />
              <span>{patients.length} Patients</span>
            </div>
          </div>
        </div>

        <div className="doctor-layout">
          {/* Patients List */}
          <div className="patients-sidebar">
            <h2>Patients</h2>
            <div className="patients-list">
              {patients.map((patient) => (
                <div
                  key={patient.id}
                  className={`patient-item ${selectedPatient === patient.id ? 'active' : ''}`}
                  onClick={() => fetchPatientDetail(patient.id)}
                >
                  <div className="patient-avatar">
                    {patient.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="patient-info">
                    <h4>{patient.name}</h4>
                    <p>{patient.email}</p>
                    {patient.trimester && (
                      <span className="badge badge-info">
                        Trimester {patient.trimester}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Patient Detail */}
          <div className="patient-detail">
            {patientDetail ? (
              <>
                {/* Patient Overview */}
                <div className="card">
                  <h2>{patientDetail.patient.name}'s Overview</h2>
                  <div className="patient-overview">
                    <div className="overview-item">
                      <span className="label">Age:</span>
                      <span className="value">{patientDetail.patient.age || 'N/A'}</span>
                    </div>
                    <div className="overview-item">
                      <span className="label">Weight:</span>
                      <span className="value">{patientDetail.patient.weight ? `${patientDetail.patient.weight} kg` : 'N/A'}</span>
                    </div>
                    <div className="overview-item">
                      <span className="label">Trimester:</span>
                      <span className="value">
                        {patientDetail.patient.trimester ? `${patientDetail.patient.trimester}${['st', 'nd', 'rd'][parseInt(patientDetail.patient.trimester) - 1]}` : 'N/A'}
                      </span>
                    </div>
                    <div className="overview-item">
                      <span className="label">Diet:</span>
                      <span className="value">{patientDetail.patient.diet_type || 'N/A'}</span>
                    </div>
                    {patientDetail.patient.symptoms && (
                      <div className="overview-item full-width">
                        <span className="label">Symptoms:</span>
                        <span className="value">{patientDetail.patient.symptoms}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Risk Assessment */}
                {patientDetail.risk_assessment && (
                  <div 
                    className="card risk-card" 
                    style={{ borderLeft: `4px solid ${getRiskColor(patientDetail.risk_assessment.risk_level)}` }}
                  >
                    <div className="risk-header">
                      <h2>
                        <AlertTriangle size={24} />
                        Risk Assessment
                      </h2>
                      <span 
                        className="badge"
                        style={{ 
                          background: getRiskColor(patientDetail.risk_assessment.risk_level),
                          color: 'white'
                        }}
                      >
                        {patientDetail.risk_assessment.risk_level.toUpperCase()}
                      </span>
                    </div>
                    <div className="risk-score">
                      <div className="score-bar">
                        <div 
                          className="score-fill" 
                          style={{ 
                            width: `${patientDetail.risk_assessment.risk_score}%`,
                            background: getRiskColor(patientDetail.risk_assessment.risk_level)
                          }}
                        ></div>
                      </div>
                      <span>{patientDetail.risk_assessment.risk_score}/100</span>
                    </div>
                    {patientDetail.risk_assessment.risk_factors?.length > 0 && (
                      <div className="risk-factors">
                        <h4>Risk Factors:</h4>
                        <ul>
                          {patientDetail.risk_assessment.risk_factors.map((factor, index) => (
                            <li key={index}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Health Trends Chart */}
                {patientDetail.health_logs?.length > 0 && (
                  <div className="card">
                    <h2>
                      <TrendingUp size={20} />
                      Health Trends
                    </h2>
                    <div className="chart-container">
                      <Line 
                        data={getChartData()} 
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'top',
                            },
                          },
                          scales: {
                            y: {
                              beginAtZero: false,
                            },
                          },
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Send Advice */}
                <div className="card">
                  <h2>
                    <MessageSquare size={20} />
                    Send Advice
                  </h2>
                  <form onSubmit={handleSendAdvice}>
                    <div className="input-group">
                      <label>Message</label>
                      <textarea
                        value={adviceText}
                        onChange={(e) => setAdviceText(e.target.value)}
                        rows="4"
                        placeholder="Enter your message to the patient..."
                        required
                      ></textarea>
                    </div>

                    <div className="input-group">
                      <label>Recommendation</label>
                      <textarea
                        value={recommendationText}
                        onChange={(e) => setRecommendationText(e.target.value)}
                        rows="3"
                        placeholder="Enter specific recommendations..."
                      ></textarea>
                    </div>

                    <button type="submit" className="btn btn-primary">
                      Send Advice
                    </button>
                  </form>
                </div>

                {/* Recent Health Logs */}
                {patientDetail.health_logs?.length > 0 && (
                  <div className="card">
                    <h2>Recent Health Logs</h2>
                    <div className="logs-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Weight</th>
                            <th>BP</th>
                            <th>Sugar</th>
                            <th>Mood</th>
                          </tr>
                        </thead>
                        <tbody>
                          {patientDetail.health_logs.map((log) => (
                            <tr key={log.id}>
                              <td>{new Date(log.logged_at).toLocaleDateString()}</td>
                              <td>{log.weight} kg</td>
                              <td>
                                {log.bp_systolic && log.bp_diastolic
                                  ? `${log.bp_systolic}/${log.bp_diastolic}`
                                  : '-'}
                              </td>
                              <td>{log.sugar_level || '-'}</td>
                              <td>{log.mood || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="no-selection">
                <Users size={64} color="#d1d5db" />
                <h3>Select a patient to view details</h3>
                <p>Choose a patient from the list to see their health information and send advice</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Doctor;
