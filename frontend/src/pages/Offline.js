import React from 'react';
import { WifiOff, Video, BookOpen, Heart } from 'lucide-react';
import './Offline.css';

const Offline = () => {
  const cachedVideos = [
    {
      id: 1,
      title: 'Prenatal Yoga for First Trimester',
      duration: '15 min',
      category: 'Yoga',
      thumbnail: '🧘‍♀️',
    },
    {
      id: 2,
      title: 'Breathing Exercises for Pregnancy',
      duration: '10 min',
      category: 'Breathing',
      thumbnail: '🌬️',
    },
    {
      id: 3,
      title: 'Gentle Stretches for Second Trimester',
      duration: '20 min',
      category: 'Yoga',
      thumbnail: '🤸‍♀️',
    },
    {
      id: 4,
      title: 'Relaxation Techniques',
      duration: '12 min',
      category: 'Meditation',
      thumbnail: '🧘',
    },
  ];

  const cachedArticles = [
    {
      id: 1,
      title: 'Nutrition Guide for Pregnant Women',
      category: 'Diet',
      icon: '🥗',
    },
    {
      id: 2,
      title: 'Understanding Pregnancy Trimesters',
      category: 'Education',
      icon: '📚',
    },
    {
      id: 3,
      title: 'Common Pregnancy Symptoms and Remedies',
      category: 'Health',
      icon: '💊',
    },
    {
      id: 4,
      title: 'Preparing for Labor and Delivery',
      category: 'Preparation',
      icon: '🏥',
    },
  ];

  const dietPlans = [
    {
      meal: 'Breakfast',
      items: ['Poha with vegetables', 'Idli with sambar', 'Upma with nuts'],
    },
    {
      meal: 'Lunch',
      items: ['Dal rice with sabzi', 'Chapati with paneer curry', 'Vegetable pulao'],
    },
    {
      meal: 'Snacks',
      items: ['Fresh fruits', 'Sprouts salad', 'Coconut water'],
    },
    {
      meal: 'Dinner',
      items: ['Khichdi with ghee', 'Chapati with dal', 'Vegetable soup'],
    },
  ];

  return (
    <div className="offline-container">
      <div className="container">
        <div className="offline-header">
          <div className="offline-icon">
            <WifiOff size={48} />
          </div>
          <h1>Offline Mode</h1>
          <p>You're currently offline. Access your cached content below.</p>
        </div>

        {/* Cached Videos */}
        <div className="card">
          <h2>
            <Video size={20} />
            Cached Yoga & Exercise Videos
          </h2>
          <div className="videos-grid">
            {cachedVideos.map((video) => (
              <div key={video.id} className="video-card">
                <div className="video-thumbnail">{video.thumbnail}</div>
                <div className="video-info">
                  <h3>{video.title}</h3>
                  <div className="video-meta">
                    <span className="badge badge-info">{video.category}</span>
                    <span className="duration">{video.duration}</span>
                  </div>
                </div>
                <button className="btn btn-secondary">Watch Now</button>
              </div>
            ))}
          </div>
        </div>

        {/* Cached Articles */}
        <div className="card">
          <h2>
            <BookOpen size={20} />
            Saved Articles & Guides
          </h2>
          <div className="articles-grid">
            {cachedArticles.map((article) => (
              <div key={article.id} className="article-card">
                <div className="article-icon">{article.icon}</div>
                <h3>{article.title}</h3>
                <span className="badge badge-success">{article.category}</span>
                <button className="btn btn-secondary">Read Article</button>
              </div>
            ))}
          </div>
        </div>

        {/* Offline Diet Plan */}
        <div className="card">
          <h2>
            <Heart size={20} />
            Your Saved Diet Plan
          </h2>
          <div className="diet-grid">
            {dietPlans.map((plan, index) => (
              <div key={index} className="meal-card">
                <h3>{plan.meal}</h3>
                <ul>
                  {plan.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Offline Tips */}
        <div className="card offline-tips">
          <h2>Offline Mode Features</h2>
          <div className="tips-list">
            <div className="tip-item">
              <span className="tip-icon">📱</span>
              <div>
                <h4>Cached Content</h4>
                <p>Access previously downloaded videos, articles, and diet plans</p>
              </div>
            </div>
            <div className="tip-item">
              <span className="tip-icon">💾</span>
              <div>
                <h4>Auto-Sync</h4>
                <p>Your data will automatically sync when you're back online</p>
              </div>
            </div>
            <div className="tip-item">
              <span className="tip-icon">🔄</span>
              <div>
                <h4>Pending Updates</h4>
                <p>Any health logs or notes will be saved and uploaded later</p>
              </div>
            </div>
            <div className="tip-item">
              <span className="tip-icon">⚡</span>
              <div>
                <h4>Quick Access</h4>
                <p>Essential features remain available even without internet</p>
              </div>
            </div>
          </div>
        </div>

        {/* Connection Status */}
        <div className="connection-status">
          <div className="status-indicator offline">
            <div className="status-dot"></div>
            <span>Currently Offline</span>
          </div>
          <p>Trying to reconnect automatically...</p>
        </div>
      </div>
    </div>
  );
};

export default Offline;
