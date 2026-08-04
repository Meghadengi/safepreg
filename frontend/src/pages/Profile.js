import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, healthAPI } from '../services/api';
import { User, Mail, Calendar, Weight, Activity, Edit2, Save, Heart, Sparkles, ChevronRight, Shield, Utensils } from 'lucide-react';

const Profile = () => {
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [healthLogs, setHealthLogs] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [profileRes, logsRes] = await Promise.all([
        userAPI.getProfile(),
        healthAPI.getLogs(),
      ]);

      setProfile(profileRes.data);
      setHealthLogs(logsRes.data);
      setFormData({
        ...profileRes.data.user,
        ...profileRes.data.profile,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await userAPI.updateProfile(formData);
      setIsEditing(false);
      fetchProfileData();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-pink-50 overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-pink-300 to-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-purple-300 to-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-400 to-pink-600 rounded-2xl blur animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-rose-400 to-pink-600 p-2.5 rounded-2xl">
                  <User className="w-6 h-6 text-white" />
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold">
                <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                  My Profile
                </span>
              </h1>
            </div>
            <p className="text-gray-600 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              Manage your personal and health information
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="mt-4 sm:mt-0 flex items-center gap-2 bg-white text-rose-600 border-2 border-rose-300 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 px-6 py-3 rounded-full font-semibold transition-all hover:shadow-xl transform hover:scale-105"
          >
            {isEditing ? <Save size={18} /> : <Edit2 size={18} />}
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Personal Information */}
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-rose-100 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-rose-400 to-pink-600 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Personal Information</h2>
            </div>
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <User size={18} className="text-rose-600" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Mail size={18} className="text-rose-600" />
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-gray-50"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar size={18} className="text-rose-600" />
                    Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Weight size={18} className="text-rose-600" />
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="weight"
                    value={formData.weight || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Trimester</label>
                  <select
                    name="trimester"
                    value={formData.trimester || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  >
                    <option value="">Select trimester</option>
                    <option value="1">1st Trimester</option>
                    <option value="2">2nd Trimester</option>
                    <option value="3">3rd Trimester</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Diet Type</label>
                  <select
                    name="diet_type"
                    value={formData.diet_type || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Symptoms</label>
                  <textarea
                    name="symptoms"
                    value={formData.symptoms || ''}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                    placeholder="Describe any symptoms you're experiencing..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 text-white py-3 rounded-full font-semibold hover:shadow-2xl transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border border-rose-100">
                  <div className="flex items-center gap-3">
                    <User size={20} className="text-rose-600" />
                    <span className="font-semibold text-gray-700">Name</span>
                  </div>
                  <span className="text-gray-800 font-medium">{profile?.user?.name || 'Not set'}</span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-3">
                    <Mail size={20} className="text-blue-600" />
                    <span className="font-semibold text-gray-700">Email</span>
                  </div>
                  <span className="text-gray-800 font-medium">{profile?.user?.email || 'Not set'}</span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                  <div className="flex items-center gap-3">
                    <Calendar size={20} className="text-green-600" />
                    <span className="font-semibold text-gray-700">Age</span>
                  </div>
                  <span className="text-gray-800 font-medium">{profile?.user?.age || 'Not set'}</span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-100">
                  <div className="flex items-center gap-3">
                    <Weight size={20} className="text-purple-600" />
                    <span className="font-semibold text-gray-700">Weight</span>
                  </div>
                  <span className="text-gray-800 font-medium">
                    {profile?.user?.weight ? `${profile.user.weight} kg` : 'Not set'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100">
                  <div className="flex items-center gap-3">
                    <Heart size={20} className="text-orange-600" fill="currentColor" />
                    <span className="font-semibold text-gray-700">Trimester</span>
                  </div>
                  <span className="text-gray-800 font-medium">
                    {profile?.user?.trimester
                      ? `${profile.user.trimester}${['st', 'nd', 'rd'][parseInt(profile.user.trimester) - 1]} Trimester`
                      : 'Not set'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-100">
                  <div className="flex items-center gap-3">
                    <Utensils size={20} className="text-pink-600" />
                    <span className="font-semibold text-gray-700">Diet Type</span>
                  </div>
                  <span className="text-gray-800 font-medium capitalize">{profile?.user?.diet_type || 'Not set'}</span>
                </div>

                {profile?.user?.symptoms && (
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-100">
                    <div className="flex items-center gap-3 mb-2">
                      <Shield size={20} className="text-yellow-600" />
                      <span className="font-semibold text-gray-700">Symptoms</span>
                    </div>
                    <p className="text-gray-800">{profile.user.symptoms}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Health Information */}
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-rose-100 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-purple-400 to-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Health Information</h2>
            </div>
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Pressure (Systolic)</label>
                  <input
                    type="number"
                    name="blood_pressure_systolic"
                    value={formData.blood_pressure_systolic || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Pressure (Diastolic)</label>
                  <input
                    type="number"
                    name="blood_pressure_diastolic"
                    value={formData.blood_pressure_diastolic || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Sugar Level (mg/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    name="sugar_level"
                    value={formData.sugar_level || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Hemoglobin (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    name="hemoglobin"
                    value={formData.hemoglobin || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Expected Delivery Date</label>
                  <input
                    type="date"
                    name="expected_delivery_date"
                    value={formData.expected_delivery_date || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Emergency Contact Name</label>
                  <input
                    type="text"
                    name="emergency_contact_name"
                    value={formData.emergency_contact_name || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    name="emergency_contact_phone"
                    value={formData.emergency_contact_phone || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                  <textarea
                    name="address"
                    value={formData.address || ''}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 text-white py-3 rounded-full font-semibold hover:shadow-2xl transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl border border-red-100">
                  <span className="font-semibold text-gray-700 flex items-center gap-2">
                    <Activity size={18} className="text-red-600" />
                    Blood Pressure
                  </span>
                  <span className="text-gray-800 font-medium">
                    {profile?.profile?.blood_pressure_systolic && profile?.profile?.blood_pressure_diastolic
                      ? `${profile.profile.blood_pressure_systolic}/${profile.profile.blood_pressure_diastolic} mmHg`
                      : 'Not set'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                  <span className="font-semibold text-gray-700">Blood Sugar</span>
                  <span className="text-gray-800 font-medium">
                    {profile?.profile?.sugar_level ? `${profile.profile.sugar_level} mg/dL` : 'Not set'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                  <span className="font-semibold text-gray-700">Hemoglobin</span>
                  <span className="text-gray-800 font-medium">
                    {profile?.profile?.hemoglobin ? `${profile.profile.hemoglobin} g/dL` : 'Not set'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-100">
                  <span className="font-semibold text-gray-700">Expected Delivery</span>
                  <span className="text-gray-800 font-medium">{profile?.profile?.expected_delivery_date || 'Not set'}</span>
                </div>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100">
                  <span className="font-semibold text-gray-700">Emergency Contact</span>
                  <span className="text-gray-800 font-medium">
                    {profile?.profile?.emergency_contact_name || 'Not set'}
                    {profile?.profile?.emergency_contact_phone && ` (${profile.profile.emergency_contact_phone})`}
                  </span>
                </div>

                {profile?.profile?.address && (
                  <div className="p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border border-gray-100">
                    <span className="font-semibold text-gray-700 block mb-2">Address</span>
                    <p className="text-gray-800">{profile.profile.address}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Health Logs History */}
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-rose-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-green-400 to-emerald-600 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Health Logs History</h2>
          </div>
          
          {healthLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Weight</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">BP</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Sugar</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Mood</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {healthLogs.map((log, index) => (
                    <tr key={log.id} className="border-b border-gray-100 hover:bg-rose-50 transition-colors">
                      <td className="py-3 px-4 text-sm text-gray-800 font-medium">
                        {new Date(log.logged_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        {log.weight ? (
                          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                            {log.weight} kg
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {log.bp_systolic && log.bp_diastolic ? (
                          <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                            {log.bp_systolic}/{log.bp_diastolic}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {log.sugar_level ? (
                          <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            {log.sugar_level}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {log.mood ? (
                          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                            {log.mood}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 max-w-xs truncate">{log.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-rose-100 to-pink-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Activity className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No health logs yet</h3>
              <p className="text-gray-600 mb-4">Start logging your health data to track your progress!</p>
              <Link
                to="/home"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 text-white px-6 py-3 rounded-full font-semibold hover:shadow-2xl transition-all transform hover:scale-105"
              >
                Go to Home
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
