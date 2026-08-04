import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import { 
  Calendar, Utensils, Heart, RefreshCw, Download, AlertCircle, Clock, 
  TrendingUp, Sparkles, Award, Target, Activity, CheckCircle, Info,
  ChevronRight, ChevronDown, Flame, Droplet, Apple, Zap, Play, Pause, 
  CheckCircle2, Timer, Users, MapPin, Star, Home, X, ChevronLeft, Maximize2
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

const sanitizePoseName = (poseName = '') => {
  return poseName
    .toLowerCase()
    .replace(/['’`"]/g, '')        // remove apostrophes
    .replace(/&/g, 'and')          // normalize ampersands
    .replace(/[^a-z0-9]+/g, '_')   // non-alphanumeric -> underscore
    .replace(/^_+|_+$/g, '');      // trim leading/trailing underscores
};

const PersonalizedPlan = () => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeYogaSession, setActiveYogaSession] = useState('morning');
  const [regenerating, setRegenerating] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState(null);
  const [completedPoses, setCompletedPoses] = useState([]);
  const [showNutritionTips, setShowNutritionTips] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);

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

      if (!response.ok) {
        throw new Error('Failed to fetch plan');
      }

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
    setError(null);
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/api/personalized-plan/generate/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({}) // Empty body for today's date
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to regenerate plan' }));
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to regenerate plan`);
      }

      const data = await response.json();
      setPlan(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to regenerate plan. Please try again.');
      console.error('Error regenerating plan:', err);
    } finally {
      setRegenerating(false);
    }
  };

  const downloadPlan = () => {
    if (!plan) return;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth() - 80;
    let cursorY = 60;

    const addTitle = (text, size = 18) => {
      doc.setFontSize(size);
      doc.text(text, 40, cursorY);
      cursorY += 28;
    };

    const addParagraph = (text, size = 12, spacing = 18) => {
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(text, pageWidth);
      doc.text(lines, 40, cursorY);
      cursorY += lines.length * spacing;
    };

    const addList = (items, label) => {
      addParagraph(label, 13, 16);
      items.forEach((item, index) => {
        const bullet = `${index + 1}. ${item}`;
        const lines = doc.splitTextToSize(bullet, pageWidth);
        doc.text(lines, 60, cursorY);
        cursorY += lines.length * 16;
      });
      cursorY += 6;
    };

    const { nutrition, yoga, profile_snapshot = {} } = plan;
    const hydration = nutrition?.hydration_liters || 2.5;

    addTitle('SafePreg Personalized Plan');
    addParagraph(`Date: ${new Date(plan.date).toLocaleDateString('en-IN')}`);
    addParagraph(`Trimester: ${profile_snapshot.trimester || 'NA'} | Region: ${profile_snapshot.region || 'NA'}`);
    addParagraph(`Weight: ${profile_snapshot.weight_kg || profile_snapshot.weight || 'NA'} kg | BP: ${profile_snapshot.bp_systolic || '--'}/${profile_snapshot.bp_diastolic || '--'} mmHg`);

    addTitle('Nutrition Summary', 16);
    addParagraph(nutrition?.summary || 'Balanced diet tailored for your pregnancy needs.');
    addParagraph(`Calories: ${Math.round(nutrition.calories)} kcal | Protein: ${Math.round(nutrition.protein_g)} g | Carbs: ${Math.round(nutrition.carbs_g)} g | Fats: ${Math.round(nutrition.fats_g)} g`);
    addParagraph(`Iron: ${Math.round(nutrition.iron_mg)} mg | Calcium: ${Math.round(nutrition.calcium_mg)} mg | Folic Acid: ${Math.round(nutrition.folic_acid_mcg)} mcg | Vitamin D: ${Math.round(nutrition.vitamin_d_iu)} IU`);
    addParagraph(`Hydration Target: ${hydration} L`);

    if (nutrition?.meals?.length) {
      addTitle('Meals', 16);
      nutrition.meals.forEach((meal) => {
        addParagraph(`${meal.name} (${meal.time || 'Anytime'})`, 14, 20);
        meal.items?.forEach((item) => {
          addParagraph(`- ${item.name} (${item.portion}) • ${item.calories || '--'} kcal • ${item.protein_g || '--'} g protein`, 12, 16);
        });
        if (meal.tips) {
          addParagraph(`Tip: ${meal.tips}`, 11, 14);
        }
      });
    }

    if (nutrition?.avoid_foods?.length) {
      addTitle('Foods to Avoid', 16);
      addList(nutrition.avoid_foods.map(food => food.replace(/_/g, ' ')), '');
    }

    addTitle('Yoga Sessions', 16);
    ['morning', 'evening'].forEach((session) => {
      const poses = yoga?.[session];
      if (poses?.length) {
        addParagraph(`${session.charAt(0).toUpperCase() + session.slice(1)} Session`, 14, 20);
        poses.forEach((pose, idx) => {
          addParagraph(`${idx + 1}. ${pose.pose} — ${pose.description}`, 12, 16);
          if (pose.duration_s) addParagraph(`   Duration: ${Math.round(pose.duration_s / 60)} min`, 11, 14);
          if (pose.benefits) addParagraph(`   Benefits: ${pose.benefits}`, 11, 14);
        });
      }
    });

    if (plan.consult_physician) {
      addTitle('Physician Advisory', 16);
      addParagraph(plan.physician_reason || 'Consult your doctor for more guidance.');
    }

    doc.save(`safepreg-plan-${plan.date}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-6 animate-pulse-soft">
            <Heart size={32} className="text-primary-600 animate-bounce-gentle" />
          </div>
          <h2 className="text-2xl font-bold text-accent-800 mb-2">Loading your personalized plan...</h2>
          <p className="text-accent-600">Creating your custom pregnancy journey</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
        <div className="card text-center animate-fade-in max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-accent-800 mb-2">Error Loading Plan</h2>
          <p className="text-accent-600 mb-6">{error}</p>
          <button onClick={fetchPlan} className="btn bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-primary-600 hover:to-secondary-600 transition-all duration-300">Try Again</button>
        </div>
      </div>
    );
  }

  if (!plan) {
    return null;
  }

  const { nutrition, yoga, consult_physician, physician_reason, date, profile_snapshot = {} } = plan;
  const hydrationTarget = nutrition?.hydration_liters || 2.5;
  const nutritionSummary = nutrition?.summary || 'Balanced nourishment to support your trimester.';

  // Get yoga image URL for a pose
  const getYogaImageUrl = (poseName) => {
    const slug = sanitizePoseName(poseName);
    if (!slug) return null;
    return `${API_BASE_URL}/media/yoga_images/${slug}.png`;
  };

  // Open image viewer
  const openImageViewer = (imageUrl, poseName) => {
    setSelectedImage({ url: imageUrl, name: poseName });
    setImageViewerOpen(true);
  };

  // Close image viewer
  const closeImageViewer = () => {
    setImageViewerOpen(false);
    setSelectedImage(null);
  };

  // Navigate to next/previous image
  const navigateImage = (direction) => {
    if (!yoga[activeYogaSession] || !selectedImage) return;
    
    const currentPoses = yoga[activeYogaSession];
    const currentIndex = currentPoses.findIndex(p => getYogaImageUrl(p.pose) === selectedImage.url);
    
    if (currentIndex === -1) return;
    
    let newIndex;
    if (direction === 'next') {
      newIndex = (currentIndex + 1) % currentPoses.length;
    } else {
      newIndex = (currentIndex - 1 + currentPoses.length) % currentPoses.length;
    }
    
    const newPose = currentPoses[newIndex];
    setSelectedImage({ url: getYogaImageUrl(newPose.pose), name: newPose.pose });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-secondary-500"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white animate-fade-in">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-6 animate-bounce-gentle">
              <Heart size={40} className="text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Your Personalized Plan
            </h1>
            <p className="text-xl text-white/90 mb-8 flex items-center justify-center gap-2">
              <Calendar size={20} />
              {new Date(date).toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
              <Link
                to="/home"
                className="btn bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:border-white/40 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 justify-center"
              >
                <Home size={18} />
                Back to Home
              </Link>
              <button 
                onClick={regeneratePlan} 
                className="btn bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30 hover:border-white/40 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 justify-center disabled:opacity-70"
                disabled={regenerating}
              >
                <RefreshCw size={18} className={regenerating ? 'animate-spin' : ''} />
                {regenerating ? 'Regenerating...' : 'Regenerate Plan'}
              </button>
              <button 
                onClick={downloadPlan} 
                className="btn bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:border-white/40 px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 justify-center"
              >
                <Download size={18} />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        {consult_physician && (
          <div className="alert alert-error animate-slide-up">
            <AlertCircle size={24} />
            <div>
              <h3 className="font-semibold text-lg">Please Consult Your Physician</h3>
              <p className="mt-1">{physician_reason}</p>
            </div>
          </div>
        )}

        <div className="alert alert-info animate-slide-up">
          <Info size={20} />
          <span>
            These recommendations are educational and not a substitute for medical advice. 
            Always consult your doctor for medical conditions.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up">
          <div className="card p-6 border border-primary-100">
            <h3 className="text-lg font-semibold text-accent-800 mb-1 flex items-center gap-2">
              <Droplet size={18} className="text-primary-500" />
              Hydration Target
            </h3>
            <p className="text-3xl font-bold text-primary-700">{hydrationTarget} L</p>
            <p className="text-sm text-accent-500 mt-1">Spread across the entire day</p>
          </div>
          <div className="card p-6 border border-secondary-100">
            <h3 className="text-lg font-semibold text-accent-800 mb-1 flex items-center gap-2">
              <MapPin size={18} className="text-secondary-500" />
              Region Focus
            </h3>
            <p className="text-xl font-bold text-secondary-700">{profile_snapshot.region || 'Customized Local'}</p>
            <p className="text-sm text-accent-500 mt-1">{profile_snapshot.address || 'Regional cues from your profile'}</p>
          </div>
          <div className="card p-6 border border-emerald-100">
            <h3 className="text-lg font-semibold text-accent-800 mb-1 flex items-center gap-2">
              <Sparkles size={18} className="text-emerald-500" />
              Daily Focus
            </h3>
            <p className="text-base text-accent-700 leading-relaxed">{nutritionSummary}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Nutrition Card */}
          <div className="card animate-slide-up">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center">
                <Utensils size={24} className="text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-accent-800">Nutrition Plan</h2>
            </div>

            {/* Nutrition Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 text-center border border-yellow-100">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Flame size={16} className="text-yellow-600" />
                </div>
                <div className="text-2xl font-bold text-accent-800">{Math.round(nutrition.calories)}</div>
                <div className="text-sm text-accent-600">kcal</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 text-center border border-purple-100">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Target size={16} className="text-purple-600" />
                </div>
                <div className="text-2xl font-bold text-accent-800">{Math.round(nutrition.protein_g)}g</div>
                <div className="text-sm text-accent-600">Protein</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-4 text-center border border-red-100">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Heart size={16} className="text-red-600" />
                </div>
                <div className="text-2xl font-bold text-accent-800">{Math.round(nutrition.iron_mg)}mg</div>
                <div className="text-sm text-accent-600">Iron</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 text-center border border-blue-100">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Droplet size={16} className="text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-accent-800">{Math.round(nutrition.calcium_mg)}mg</div>
                <div className="text-sm text-accent-600">Calcium</div>
              </div>
            </div>

            {/* Macronutrients */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-accent-800 mb-4">Daily Targets</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-accent-700">Protein</span>
                    <span className="text-sm font-bold text-accent-800">{Math.round(nutrition.protein_g)}g</span>
                  </div>
                  <div className="w-full bg-accent-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{width: '100%'}}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-accent-700">Carbohydrates</span>
                    <span className="text-sm font-bold text-accent-800">{Math.round(nutrition.carbs_g)}g</span>
                  </div>
                  <div className="w-full bg-accent-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{width: '100%'}}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-accent-700">Fats</span>
                    <span className="text-sm font-bold text-accent-800">{Math.round(nutrition.fats_g)}g</span>
                  </div>
                  <div className="w-full bg-accent-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{width: '100%'}}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Meals */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-accent-800 mb-4">Meal Plan</h3>
              <div className="space-y-4">
                {nutrition.meals && nutrition.meals.map((meal, index) => (
                  <div key={index} className="bg-gradient-to-r from-orange-50 to-pink-50 rounded-2xl p-6 border border-orange-100">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-accent-800">{meal.name}</h4>
                      {meal.time && (
                        <span className="flex items-center gap-2 text-sm text-accent-600 bg-white/60 px-3 py-1 rounded-full">
                          <Clock size={14} />
                          {meal.time}
                        </span>
                      )}
                    </div>
                    <div className="space-y-3">
                      {meal.items && meal.items.map((item, idx) => (
                        <div key={idx} className="bg-white/60 rounded-xl p-4 flex justify-between items-center">
                          <div>
                            <div className="font-medium text-accent-800">{item.name}</div>
                            <div className="text-sm text-accent-600">{item.portion}</div>
                          </div>
                          <div className="flex gap-3 text-sm">
                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">
                              {item.calories} kcal
                            </span>
                            <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">
                              {item.protein_g}g protein
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Foods to Avoid */}
            {nutrition.avoid_foods && nutrition.avoid_foods.length > 0 && (
              <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl p-6 border border-red-100">
                <h3 className="text-lg font-semibold text-accent-800 mb-4 flex items-center gap-2">
                  <AlertCircle size={20} className="text-red-500" />
                  Foods to Avoid
                </h3>
                <div className="flex flex-wrap gap-2">
                  {nutrition.avoid_foods.map((food, index) => (
                    <span key={index} className="bg-white/60 text-red-700 px-3 py-1 rounded-full text-sm font-medium border border-red-200">
                      {food.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Yoga Card */}
          <div className="card animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center">
                <Activity size={24} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-accent-800">Yoga Plan</h2>
            </div>

            {/* Session Toggle */}
            {(yoga.morning && yoga.evening) && (
              <div className="flex bg-accent-100 rounded-2xl p-2 mb-6 w-fit">
                <button 
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    activeYogaSession === 'morning' 
                      ? 'bg-white text-green-600 shadow-soft' 
                      : 'text-accent-600 hover:text-accent-800'
                  }`}
                  onClick={() => setActiveYogaSession('morning')}
                >
                  Morning
                </button>
                <button 
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    activeYogaSession === 'evening' 
                      ? 'bg-white text-green-600 shadow-soft' 
                      : 'text-accent-600 hover:text-accent-800'
                  }`}
                  onClick={() => setActiveYogaSession('evening')}
                >
                  Evening
                </button>
              </div>
            )}

            {yoga.consult_physician ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={32} className="text-red-500" />
                </div>
                <h3 className="text-lg font-semibold text-accent-800 mb-2">Yoga Not Recommended</h3>
                <p className="text-accent-600">{yoga.reason}</p>
              </div>
            ) : (
              <>
                {yoga[activeYogaSession] && yoga[activeYogaSession].length > 0 ? (
                  <div className="space-y-6">
                    {yoga[activeYogaSession].map((pose, index) => {
                      const imageUrl = getYogaImageUrl(pose.pose);
                      return (
                        <div key={index} className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 hover:shadow-medium transition-all duration-300">
                          <div className="flex gap-4">
                            {/* Yoga Image Box */}
                            <div className="relative flex-shrink-0">
                              <div 
                                className="w-32 h-32 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl overflow-hidden cursor-pointer group relative border-2 border-green-200 hover:border-green-400 transition-all"
                                onClick={() => imageUrl && openImageViewer(imageUrl, pose.pose)}
                              >
                                {imageUrl ? (
                                  <>
                                    <img 
                                      src={imageUrl} 
                                      alt={pose.pose}
                                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'flex';
                                      }}
                                    />
                                    <div className="hidden absolute inset-0 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl items-center justify-center">
                                      <span className="text-3xl">🧘‍♀️</span>
                                    </div>
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all flex items-center justify-center">
                                      <Maximize2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                  </>
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center">
                                    <span className="text-3xl">🧘‍♀️</span>
                                  </div>
                                )}
                              </div>
                              <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                                {index + 1}
                              </div>
                              {imageUrl && (
                                <div className="absolute bottom-2 left-2 right-2">
                                  <button
                                    onClick={() => openImageViewer(imageUrl, pose.pose)}
                                    className="w-full bg-white/90 backdrop-blur-sm text-green-700 text-xs font-semibold py-1.5 px-2 rounded-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                                  >
                                    View Pose
                                  </button>
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-semibold text-accent-800 mb-2">{pose.pose}</h4>
                              <p className="text-accent-600 text-sm mb-3">{pose.description}</p>
                              
                              <div className="flex flex-wrap gap-2 mb-3">
                                <span className="flex items-center gap-1 bg-white/60 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                                  <Timer size={14} />
                                  {pose.duration_s ? `${Math.round(pose.duration_s / 60)} min` : pose.repetitions}
                                </span>
                                {pose.benefits && (
                                  <span className="bg-white/60 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                                    {pose.benefits}
                                  </span>
                                )}
                              </div>

                              {pose.contraindications && pose.contraindications !== 'None' && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-3">
                                  <div className="flex items-start gap-2">
                                    <AlertCircle size={16} className="text-red-500 mt-0.5" />
                                    <span className="text-red-700 text-sm">
                                      <strong>Avoid if:</strong> {pose.contraindications}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {pose.notes && (
                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                                  <div className="flex items-start gap-2">
                                    <Info size={16} className="text-blue-500 mt-0.5" />
                                    <span className="text-blue-700 text-sm">{pose.notes}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-accent-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Activity size={32} className="text-accent-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-accent-800 mb-2">No {activeYogaSession} yoga sequence available</h3>
                    <p className="text-accent-600">Check back later for your personalized yoga routine.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Image Viewer Modal */}
      {imageViewerOpen && selectedImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeImageViewer}
        >
          <div 
            className="relative max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-2xl font-bold text-gray-800">{selectedImage.name}</h3>
              <button
                onClick={closeImageViewer}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            {/* Image */}
            <div className="relative bg-gray-100 flex items-center justify-center min-h-[500px]">
              <img 
                src={selectedImage.url} 
                alt={selectedImage.name}
                className="max-w-full max-h-[70vh] object-contain"
              />
              
              {/* Navigation Buttons */}
              {yoga[activeYogaSession] && yoga[activeYogaSession].length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateImage('prev');
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white transition-all hover:scale-110"
                  >
                    <ChevronLeft className="w-6 h-6 text-gray-700" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateImage('next');
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white transition-all hover:scale-110"
                  >
                    <ChevronRight className="w-6 h-6 text-gray-700" />
                  </button>
                </>
              )}
            </div>

            {/* Footer Info */}
            <div className="p-6 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    {activeYogaSession.charAt(0).toUpperCase() + activeYogaSession.slice(1)} Session
                  </span>
                  {yoga[activeYogaSession] && (
                    <span>
                      {yoga[activeYogaSession].findIndex(p => getYogaImageUrl(p.pose) === selectedImage.url) + 1} of {yoga[activeYogaSession].length}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeImageViewer();
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalizedPlan;
