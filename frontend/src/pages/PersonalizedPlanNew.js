import React, { useState, useEffect } from 'react';
import { 
  Calendar, Utensils, Heart, RefreshCw, Download, AlertCircle, Clock, 
  TrendingUp, Sparkles, Award, Target, Activity, CheckCircle, Info,
  ChevronRight, ChevronDown, Flame, Droplet, Apple, Zap, Play, Pause
} from 'lucide-react';
import './PersonalizedPlanNew.css';

const PersonalizedPlan = () => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeYogaSession, setActiveYogaSession] = useState('morning');
  const [regenerating, setRegenerating] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState(0);
  const [completedPoses, setCompletedPoses] = useState(new Set());
  const [activeTab, setActiveTab] = useState('nutrition');
  const [yogaTimer, setYogaTimer] = useState(null);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    fetchPlan();
  }, []);

  const fetchPlan = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/api/personalized-plan/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to fetch plan');
      const data = await response.json();
      setPlan(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const regeneratePlan = async () => {
    setRegenerating(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/api/personalized-plan/generate/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to regenerate plan');
      const data = await response.json();
      setPlan(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setRegenerating(false);
    }
  };

  const togglePoseComplete = (index) => {
    const newCompleted = new Set(completedPoses);
    if (newCompleted.has(index)) {
      newCompleted.delete(index);
    } else {
      newCompleted.add(index);
    }
    setCompletedPoses(newCompleted);
  };

  const downloadPlan = () => {
    const dataStr = JSON.stringify(plan, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `safepreg-plan-${plan.date}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  if (loading) {
    return (
      <div className="plan-container">
        <div className="loading-screen">
          <div className="loading-spinner">
            <Heart className="heart-pulse" size={60} />
          </div>
          <h2>Preparing Your Personalized Plan</h2>
          <p>Analyzing your profile and generating recommendations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="plan-container">
        <div className="error-screen">
          <AlertCircle size={60} className="error-icon" />
          <h2>Oops! Something Went Wrong</h2>
          <p>{error}</p>
          <button onClick={fetchPlan} className="btn-primary">
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!plan) return null;

  const { nutrition, yoga, consult_physician, physician_reason, date } = plan;
  const totalCalories = Math.round(nutrition?.calories || 0);
  const proteinGoal = Math.round(nutrition?.protein_g || 0);
  const carbsGoal = Math.round(nutrition?.carbs_g || 0);
  const fatsGoal = Math.round(nutrition?.fats_g || 0);

  const yogaPoses = yoga?.[activeYogaSession] || [];
  const completionRate = yogaPoses.length > 0 
    ? Math.round((completedPoses.size / yogaPoses.length) * 100) 
    : 0;

  return (
    <div className="plan-container">
      {/* Hero Header */}
      <div className="plan-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={16} />
            <span>Personalized For You</span>
          </div>
          <h1 className="hero-title">
            <Heart className="title-icon" />
            Your Daily Wellness Plan
          </h1>
          <p className="hero-date">
            <Calendar size={18} />
            {new Date(date).toLocaleDateString('en-IN', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className="hero-actions">
          <button 
            onClick={regeneratePlan} 
            className="btn-secondary"
            disabled={regenerating}
          >
            <RefreshCw size={18} className={regenerating ? 'spinning' : ''} />
            {regenerating ? 'Regenerating...' : 'Refresh Plan'}
          </button>
          <button onClick={downloadPlan} className="btn-outline">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Physician Alert */}
      {consult_physician && (
        <div className="alert-banner physician-alert">
          <AlertCircle size={28} />
          <div className="alert-content">
            <h3>⚕️ Please Consult Your Physician</h3>
            <p>{physician_reason}</p>
          </div>
        </div>
      )}

      {/* Medical Disclaimer */}
      <div className="alert-banner disclaimer-alert">
        <Info size={20} />
        <p>
          These recommendations are educational and not a substitute for medical advice. 
          Always consult your doctor for medical conditions.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'nutrition' ? 'active' : ''}`}
          onClick={() => setActiveTab('nutrition')}
        >
          <Utensils size={20} />
          <span>Nutrition Plan</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'yoga' ? 'active' : ''}`}
          onClick={() => setActiveTab('yoga')}
        >
          <Activity size={20} />
          <span>Yoga & Exercise</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Target size={20} />
          <span>Overview</span>
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="overview-section">
          <div className="stats-grid">
            <div className="stat-card calories">
              <div className="stat-icon">
                <Flame size={32} />
              </div>
              <div className="stat-info">
                <h3>{totalCalories}</h3>
                <p>Daily Calories</p>
              </div>
            </div>
            <div className="stat-card protein">
              <div className="stat-icon">
                <Zap size={32} />
              </div>
              <div className="stat-info">
                <h3>{proteinGoal}g</h3>
                <p>Protein Goal</p>
              </div>
            </div>
            <div className="stat-card hydration">
              <div className="stat-icon">
                <Droplet size={32} />
              </div>
              <div className="stat-info">
                <h3>2.5L</h3>
                <p>Water Intake</p>
              </div>
            </div>
            <div className="stat-card yoga">
              <div className="stat-icon">
                <Activity size={32} />
              </div>
              <div className="stat-info">
                <h3>{completionRate}%</h3>
                <p>Yoga Progress</p>
              </div>
            </div>
          </div>

          <div className="quick-summary">
            <h2>Today's Highlights</h2>
            <div className="highlights-grid">
              <div className="highlight-card">
                <Apple size={24} />
                <h4>{nutrition?.meals?.length || 0} Meals Planned</h4>
                <p>Balanced nutrition throughout the day</p>
              </div>
              <div className="highlight-card">
                <TrendingUp size={24} />
                <h4>{yogaPoses.length} Yoga Poses</h4>
                <p>Safe for your trimester</p>
              </div>
              <div className="highlight-card">
                <Award size={24} />
                <h4>Personalized</h4>
                <p>Based on your profile & preferences</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nutrition Tab */}
      {activeTab === 'nutrition' && nutrition && (
        <div className="nutrition-section">
          {/* Macros Dashboard */}
          <div className="macros-dashboard">
            <h2 className="section-title">
              <Target size={24} />
              Daily Nutrition Targets
            </h2>
            <div className="macros-grid">
              <div className="macro-card">
                <div className="macro-header">
                  <Flame size={20} />
                  <span>Calories</span>
                </div>
                <div className="macro-value">{totalCalories}</div>
                <div className="macro-bar">
                  <div className="macro-fill calories-fill" style={{width: '100%'}}></div>
                </div>
              </div>
              <div className="macro-card">
                <div className="macro-header">
                  <Zap size={20} />
                  <span>Protein</span>
                </div>
                <div className="macro-value">{proteinGoal}g</div>
                <div className="macro-bar">
                  <div className="macro-fill protein-fill" style={{width: '100%'}}></div>
                </div>
              </div>
              <div className="macro-card">
                <div className="macro-header">
                  <Apple size={20} />
                  <span>Carbs</span>
                </div>
                <div className="macro-value">{carbsGoal}g</div>
                <div className="macro-bar">
                  <div className="macro-fill carbs-fill" style={{width: '100%'}}></div>
                </div>
              </div>
              <div className="macro-card">
                <div className="macro-header">
                  <Droplet size={20} />
                  <span>Fats</span>
                </div>
                <div className="macro-value">{fatsGoal}g</div>
                <div className="macro-bar">
                  <div className="macro-fill fats-fill" style={{width: '100%'}}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Meals Timeline */}
          <div className="meals-timeline">
            <h2 className="section-title">
              <Utensils size={24} />
              Your Meal Plan
            </h2>
            {nutrition.meals && nutrition.meals.map((meal, index) => (
              <div key={index} className={`meal-card ${expandedMeal === index ? 'expanded' : ''}`}>
                <div className="meal-header" onClick={() => setExpandedMeal(expandedMeal === index ? null : index)}>
                  <div className="meal-info">
                    <div className="meal-time-badge">
                      <Clock size={16} />
                      {meal.time || `Meal ${index + 1}`}
                    </div>
                    <h3>{meal.name}</h3>
                  </div>
                  <div className="meal-expand">
                    {expandedMeal === index ? <ChevronDown size={24} /> : <ChevronRight size={24} />}
                  </div>
                </div>
                
                {expandedMeal === index && (
                  <div className="meal-content">
                    {meal.items && meal.items.map((item, idx) => (
                      <div key={idx} className="food-item">
                        <div className="food-icon">🍽️</div>
                        <div className="food-details">
                          <h4>{item.name}</h4>
                          <p className="food-portion">{item.portion}</p>
                          <div className="food-nutrition">
                            <span className="nutrition-badge calories">
                              <Flame size={14} />
                              {item.calories} kcal
                            </span>
                            <span className="nutrition-badge protein">
                              <Zap size={14} />
                              {item.protein_g}g protein
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Foods to Avoid */}
          {nutrition.avoid_foods && nutrition.avoid_foods.length > 0 && (
            <div className="avoid-section">
              <h3 className="section-subtitle">
                <AlertCircle size={20} />
                Foods to Avoid
              </h3>
              <div className="avoid-tags">
                {nutrition.avoid_foods.map((food, index) => (
                  <span key={index} className="avoid-tag">
                    {food.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Yoga Tab */}
      {activeTab === 'yoga' && yoga && (
        <div className="yoga-section">
          {/* Session Toggle */}
          {yoga.morning && yoga.evening && (
            <div className="session-toggle">
              <button 
                className={`session-btn ${activeYogaSession === 'morning' ? 'active' : ''}`}
                onClick={() => setActiveYogaSession('morning')}
              >
                🌅 Morning Session
              </button>
              <button 
                className={`session-btn ${activeYogaSession === 'evening' ? 'active' : ''}`}
                onClick={() => setActiveYogaSession('evening')}
              >
                🌙 Evening Session
              </button>
            </div>
          )}

          {/* Progress Tracker */}
          <div className="yoga-progress">
            <div className="progress-header">
              <h3>Session Progress</h3>
              <span className="progress-percentage">{completionRate}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{width: `${completionRate}%`}}
              ></div>
            </div>
            <p className="progress-text">
              {completedPoses.size} of {yogaPoses.length} poses completed
            </p>
          </div>

          {/* Yoga Poses */}
          {yoga.consult_physician ? (
            <div className="yoga-warning">
              <AlertCircle size={48} />
              <h3>Yoga Not Recommended</h3>
              <p>{yoga.reason}</p>
            </div>
          ) : (
            <div className="poses-grid">
              {yogaPoses.map((pose, index) => (
                <div 
                  key={index} 
                  className={`pose-card ${completedPoses.has(index) ? 'completed' : ''}`}
                >
                  <div className="pose-image-container">
                    <img 
                      src={pose.image_url || '/placeholder-yoga.jpg'} 
                      alt={pose.pose}
                      onError={(e) => e.target.src = '/placeholder-yoga.jpg'}
                    />
                    <div className="pose-number">{index + 1}</div>
                    <button 
                      className="pose-complete-btn"
                      onClick={() => togglePoseComplete(index)}
                    >
                      {completedPoses.has(index) ? (
                        <CheckCircle size={24} className="check-icon" />
                      ) : (
                        <div className="check-circle"></div>
                      )}
                    </button>
                  </div>
                  
                  <div className="pose-content">
                    <h4>{pose.pose}</h4>
                    <p className="pose-description">{pose.description}</p>
                    
                    <div className="pose-meta">
                      <span className="meta-badge">
                        <Clock size={14} />
                        {pose.duration_s ? `${Math.round(pose.duration_s / 60)} min` : pose.repetitions}
                      </span>
                      {pose.benefits && (
                        <span className="meta-badge benefits">
                          <Sparkles size={14} />
                          {pose.benefits}
                        </span>
                      )}
                    </div>

                    {pose.contraindications && pose.contraindications !== 'None' && (
                      <div className="pose-warning">
                        <AlertCircle size={14} />
                        <span>Avoid if: {pose.contraindications}</span>
                      </div>
                    )}

                    {pose.notes && (
                      <div className="pose-notes">
                        <Info size={14} />
                        <span>{pose.notes}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PersonalizedPlan;
