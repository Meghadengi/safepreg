import React, { useState, useEffect } from 'react';
import { sosAPI } from '../services/api';
import { AlertCircle, MapPin, Phone, Clock, Shield, Heart, Users, Car, CheckCircle } from 'lucide-react';

const SOS = () => {
  const [location, setLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    fetchAlerts();
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setGettingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setGettingLocation(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
      setGettingLocation(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await sosAPI.getAlerts();
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const handleSOS = async () => {
    if (!location) {
      alert('Please enable location services');
      return;
    }

    if (!window.confirm('Are you sure you want to send an SOS alert? This will notify emergency contacts and nearby hospitals.')) {
      return;
    }

    setLoading(true);

    try {
      await sosAPI.createAlert({
        latitude: location.latitude,
        longitude: location.longitude,
        location_address: `Lat: ${location.latitude}, Lng: ${location.longitude}`,
      });

      alert('SOS Alert sent successfully! Emergency contacts have been notified.');
      fetchAlerts();
    } catch (error) {
      console.error('Error sending SOS:', error);
      alert('Failed to send SOS alert. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getMapUrl = (lat, lng) => {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'acknowledged': return '#3b82f6';
      case 'resolved': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white animate-fade-in">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-6 animate-pulse-soft">
              <AlertCircle size={40} className="text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Emergency SOS
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              In case of emergency, press the SOS button to alert your emergency contacts and nearby hospitals
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {/* SOS Button Section */}
          <div className="card animate-slide-up">
            <div className="text-center">
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-red-500/30 rounded-full animate-ping"></div>
                <div className="absolute inset-2 bg-red-500/20 rounded-full animate-pulse"></div>
                <button
                  className="relative w-48 h-48 bg-gradient-to-br from-red-500 to-red-600 rounded-full border-0 text-white cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-large"
                  onClick={handleSOS}
                  disabled={loading || gettingLocation || !location}
                >
                  <AlertCircle size={64} className="mx-auto" />
                </button>
              </div>

              <h2 className="text-3xl font-bold text-accent-800 mb-4">Emergency SOS</h2>
              <p className="text-lg text-accent-600 mb-6">
                {gettingLocation
                  ? 'Getting your location...'
                  : location
                  ? 'Press the button to send emergency alert'
                  : 'Location access required'}
              </p>

              {location && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 mb-6">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <MapPin size={20} className="text-green-600" />
                    <span className="font-semibold text-accent-800">Location Detected</span>
                  </div>
                  <p className="text-sm text-accent-600 mb-3">
                    {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </p>
                  <a
                    href={getMapUrl(location.latitude, location.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn bg-green-500 text-white hover:bg-green-600 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300"
                  >
                    View on Map
                  </a>
                </div>
              )}

              {!location && !gettingLocation && (
                <button 
                  className="btn bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
                  onClick={getCurrentLocation}
                >
                  Enable Location
                </button>
              )}
            </div>
          </div>

          {/* Emergency Contacts Info */}
          <div className="card animate-slide-up">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Phone size={24} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-accent-800">Emergency Contacts</h3>
            </div>

            <div className="space-y-4 mb-8">
              <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                <div className="flex justify-between items-center">
                  <div>
                    <strong className="text-accent-800">National Emergency</strong>
                    <p className="text-sm text-accent-600">All emergencies</p>
                  </div>
                  <a href="tel:112" className="text-2xl font-bold text-red-600 hover:text-red-700 transition-colors">
                    112
                  </a>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                <div className="flex justify-between items-center">
                  <div>
                    <strong className="text-accent-800">Ambulance</strong>
                    <p className="text-sm text-accent-600">Medical emergency</p>
                  </div>
                  <a href="tel:108" className="text-2xl font-bold text-green-600 hover:text-green-700 transition-colors">
                    108
                  </a>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                <div className="flex justify-between items-center">
                  <div>
                    <strong className="text-accent-800">Women Helpline</strong>
                    <p className="text-sm text-accent-600">Women safety</p>
                  </div>
                  <a href="tel:1091" className="text-2xl font-bold text-purple-600 hover:text-purple-700 transition-colors">
                    1091
                  </a>
                </div>
              </div>

              <div className="bg-gradient-to-r from-pink-50 to-pink-100 rounded-xl p-4 border border-pink-200">
                <div className="flex justify-between items-center">
                  <div>
                    <strong className="text-accent-800">Pregnancy Helpline</strong>
                    <p className="text-sm text-accent-600">Maternal health</p>
                  </div>
                  <a href="tel:104" className="text-2xl font-bold text-pink-600 hover:text-pink-700 transition-colors">
                    104
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
              <h4 className="text-lg font-semibold text-accent-800 mb-4 flex items-center gap-2">
                <Shield size={20} className="text-blue-600" />
                What happens when you press SOS?
              </h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-accent-700">Your emergency contacts will receive SMS and email</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-accent-700">Nearby hospitals will be notified</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-accent-700">Your live location will be shared</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-accent-700">Emergency services will be alerted</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SOS History */}
        <div className="card animate-slide-up mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
              <Clock size={24} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-accent-800">SOS Alert History</h2>
          </div>

          {alerts.length > 0 ? (
            <div className="space-y-6">
              {alerts.map((alert) => (
                <div key={alert.id} className="bg-gradient-to-r from-accent-50 to-accent-100 rounded-2xl p-6 border border-accent-200 hover:shadow-medium transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-accent-600" />
                      <span className="text-sm text-accent-600 font-medium">
                        {new Date(alert.created_at).toLocaleString()}
                      </span>
                    </div>
                    <span
                      className="badge px-3 py-1 rounded-full text-xs font-semibold text-white"
                      style={{ background: getStatusColor(alert.status) }}
                    >
                      {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <MapPin size={16} className="text-accent-600" />
                    <span className="text-accent-700">{alert.location_address}</span>
                    <a
                      href={getMapUrl(alert.latitude, alert.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn bg-blue-500 text-white hover:bg-blue-600 px-3 py-1 rounded-lg text-xs font-medium transition-all duration-300 ml-auto"
                    >
                      View Location
                    </a>
                  </div>

                  {alert.notes && (
                    <div className="bg-white/50 rounded-xl p-4 mb-3">
                      <strong className="text-accent-800">Notes:</strong>
                      <p className="text-accent-700 mt-1">{alert.notes}</p>
                    </div>
                  )}

                  {alert.resolved_at && (
                    <div className="flex items-center gap-2 text-green-600 font-semibold">
                      <CheckCircle size={16} />
                      <span>Resolved at: {new Date(alert.resolved_at).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-accent-800 mb-2">No SOS alerts yet</h3>
              <p className="text-accent-600">Stay safe! We hope you never need to use this feature.</p>
            </div>
          )}
        </div>

        {/* Safety Tips */}
        <div className="card animate-slide-up">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Heart size={24} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-accent-800">Safety Tips During Pregnancy</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 text-center hover:shadow-medium transition-all duration-300 border border-blue-200">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Heart size={24} className="text-white" />
              </div>
              <h4 className="text-lg font-semibold text-accent-800 mb-2">Regular Checkups</h4>
              <p className="text-accent-600 text-sm">Attend all scheduled prenatal appointments</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 text-center hover:shadow-medium transition-all duration-300 border border-purple-200">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Phone size={24} className="text-white" />
              </div>
              <h4 className="text-lg font-semibold text-accent-800 mb-2">Keep Contacts Ready</h4>
              <p className="text-accent-600 text-sm">Save emergency numbers in your phone</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 text-center hover:shadow-medium transition-all duration-300 border border-orange-200">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Car size={24} className="text-white" />
              </div>
              <h4 className="text-lg font-semibold text-accent-800 mb-2">Plan Transportation</h4>
              <p className="text-accent-600 text-sm">Have a plan to reach the hospital quickly</p>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl p-6 text-center hover:shadow-medium transition-all duration-300 border border-pink-200">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users size={24} className="text-white" />
              </div>
              <h4 className="text-lg font-semibold text-accent-800 mb-2">Inform Family</h4>
              <p className="text-accent-600 text-sm">Keep family members informed about your health</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SOS;
