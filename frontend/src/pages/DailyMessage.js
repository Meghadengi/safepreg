import React, { useEffect, useState } from 'react';
import { pregnancyAPI } from '../services/api';
import { Sparkles, RefreshCw, Baby, Heart, Calendar, TrendingUp, Feather } from 'lucide-react';

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const DailyMessage = () => {
  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);
  const [savingDate, setSavingDate] = useState(false);
  const [error, setError] = useState('');
  const [startInfo, setStartInfo] = useState(null);
  const [messageData, setMessageData] = useState(null);
  const [formDate, setFormDate] = useState('');

  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      setError('');

      try {
        const startRes = await pregnancyAPI.getStartDate();
        setStartInfo(startRes.data);

        if (startRes.data?.lmp_date) {
          await fetchDailyMessage();
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Unable to load your journey details.');
      } finally {
        setLoading(false);
      }
    };

    loadInitial();
  }, []);

  const fetchDailyMessage = async () => {
    setMessageLoading(true);
    setError('');
    try {
      const res = await pregnancyAPI.getDailyMessage();
      setMessageData(res.data);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.error || "Unable to fetch today's message.");
      setMessageData(null);
    } finally {
      setMessageLoading(false);
    }
    return null;
  };

  const handleSaveLmp = async (e) => {
    e.preventDefault();
    if (!formDate) {
      setError('Please choose your pregnancy start date.');
      return;
    }

    setSavingDate(true);
    setError('');
    try {
      const res = await pregnancyAPI.saveStartDate({ lmp_date: formDate });
      setStartInfo(res.data);
      setFormDate('');
      await fetchDailyMessage();
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to save your start date.');
    } finally {
      setSavingDate(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-purple-50 to-pink-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-200 to-pink-200 rounded-3xl blur-lg opacity-50 animate-pulse"></div>
            <div className="relative w-16 h-16 border-4 border-rose-300 border-t-rose-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600 font-medium">Preparing your baby's message...</p>
        </div>
      </div>
    );
  }

  const showStartDateForm = !startInfo?.lmp_date;
  const currentMessage = messageData?.current_message;
  const nextMessage = messageData?.next_message;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-pink-50 overflow-hidden relative">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-purple-200/30 to-indigo-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-300 to-pink-400 rounded-2xl blur animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-rose-300 to-pink-400 p-2.5 rounded-2xl">
                  <Baby className="w-6 h-6 text-white" fill="white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-bold">
                  <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                    Message from Baby
                  </span>
                </h1>
                <p className="text-gray-600 mt-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  Today's special whisper
                </p>
              </div>
            </div>
            {messageData && (
              <button
                onClick={fetchDailyMessage}
                disabled={messageLoading}
                className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/80 backdrop-blur-sm text-rose-600 border border-rose-200 font-semibold hover:bg-white hover:shadow-lg transition-all transform hover:scale-105 disabled:opacity-50"
              >
                <RefreshCw size={18} className={messageLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            )}
          </div>
        </header>

        {error && (
          <div className="mb-8 p-4 rounded-2xl bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {showStartDateForm ? (
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-rose-100 p-8 md:p-10 space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-3">Mark Your Pregnancy Start Date</h2>
              <p className="text-gray-600 leading-relaxed">
                We only need the first day of your last menstrual period (LMP). This unlocks personalized daily messages about your baby's development.
              </p>
            </div>
            <form onSubmit={handleSaveLmp} className="grid gap-4 md:grid-cols-[1fr_auto]">
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all bg-white text-gray-800"
                max={new Date().toISOString().split('T')[0]}
                required
              />
              <button
                type="submit"
                disabled={savingDate}
                className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50"
              >
                {savingDate ? 'Saving…' : 'Save & Get Message'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Progress Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-rose-100">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-5 h-5 text-rose-500" />
                  <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">LMP Date</p>
                </div>
                <p className="text-lg font-bold text-gray-800">{formatDate(startInfo?.lmp_date)}</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-purple-100">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">Today</p>
                </div>
                <p className="text-lg font-bold text-gray-800">
                  {messageData ? `Week ${messageData.gestational_week} · Day ${messageData.gestational_day}` : '—'}
                </p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-pink-100">
                <div className="flex items-center gap-3 mb-2">
                  <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
                  <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">Due Date</p>
                </div>
                <p className="text-lg font-bold text-gray-800">{formatDate(startInfo?.due_date)}</p>
              </div>
            </div>

            {messageData && currentMessage && (
              <section className="space-y-6">
                {/* Today's Development - Highlighted Organ Maturation */}
                {currentMessage.scientific_update && (
                  <div className="bg-gradient-to-br from-rose-100/80 via-pink-100/80 to-purple-100/80 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-2xl border border-rose-200/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-rose-200/20 to-pink-200/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="bg-white/60 backdrop-blur-sm p-2 rounded-xl">
                          <Feather className="w-6 h-6 text-rose-600" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.3em] text-rose-600 font-bold">Today's Development</p>
                          <p className="text-sm text-gray-600">Organ Maturation</p>
                        </div>
                      </div>
                      <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6 leading-tight">
                        {currentMessage.scientific_update}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Week {messageData.gestational_week}
                        </span>
                        <span className="flex items-center gap-2">
                          <Baby className="w-4 h-4" />
                          Day {messageData.gestational_day}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Baby's Message Card */}
                <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 md:p-10 shadow-xl border border-pink-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-gradient-to-br from-pink-300 to-rose-400 p-3 rounded-2xl">
                      <Heart className="w-6 h-6 text-white" fill="white" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-pink-600 font-bold">Baby's Message</p>
                      <p className="text-sm text-gray-600">A special note just for you</p>
                    </div>
                  </div>
                  <blockquote className="text-2xl md:text-3xl font-light text-gray-800 leading-relaxed italic mb-6 border-l-4 border-pink-300 pl-6">
                    "{currentMessage.message_from_baby}"
                  </blockquote>
                  {currentMessage.mental_health_support && (
                    <div className="mt-6 p-5 bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl border border-rose-100">
                      <p className="text-gray-700 leading-relaxed">{currentMessage.mental_health_support}</p>
                    </div>
                  )}
                </div>

                {/* Next Milestone */}
                {currentMessage.next_milestone && (
                  <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-lg border border-purple-100">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-gradient-to-br from-purple-300 to-indigo-400 p-2.5 rounded-xl">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">Next Milestone</p>
                        <p className="text-xs text-gray-600">
                          Expected in ~{currentMessage.next_milestone_in_days} days
                        </p>
                      </div>
                    </div>
                    <p className="text-lg text-gray-700 leading-relaxed">{currentMessage.next_milestone}</p>
                    {nextMessage && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">Tomorrow's Preview</p>
                        <p className="text-sm text-gray-600 italic">"{nextMessage.message_from_baby}"</p>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DailyMessage;
