import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Heart,
  Baby,
  Calendar,
  MessageCircle,
  AlertCircle,
  User,
  Utensils,
  Activity,
  Shield,
  Scan,
  MessageSquare,
  Star,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  Play,
  LogOut,
} from 'lucide-react';

export default function PregnancyCareHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState([]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 6);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setFloatingHearts((prev) => [...prev, { id: Date.now(), x: Math.random() * 100 }]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const cleanup = setInterval(() => {
      setFloatingHearts((prev) => prev.filter((heart) => Date.now() - heart.id < 5000));
    }, 1000);
    return () => clearInterval(cleanup);
  }, []);

  const mainFeatures = [
    {
      icon: Calendar,
      title: 'Personalized Plans',
      description: 'Custom nutrition & yoga plans tailored to your pregnancy journey',
      features: ['Nutrition Plan', 'Yoga Plan'],
      gradient: 'from-rose-400 via-pink-400 to-rose-500',
      video: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=600&fit=crop',
    },
    {
      icon: Shield,
      title: 'Risk Detection',
      description: 'Advanced AI monitoring for your safety and peace of mind',
      features: ['Miscarriage Protection', 'Ultrasound Fetal Detection'],
      gradient: 'from-purple-400 via-indigo-400 to-purple-500',
      video: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=600&fit=crop',
    },
    {
      icon: MessageSquare,
      title: 'Baby Messages',
      description: 'Share love and receive precious memories',
      features: ['Message to Baby', 'Message from Baby'],
      gradient: 'from-blue-400 via-cyan-400 to-blue-500',
      video: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=600&fit=crop',
    },
    {
      icon: MessageCircle,
      title: 'AI Chatbot',
      description: '24/7 intelligent assistance for all your pregnancy questions',
      features: ['Instant Answers', 'Expert Guidance'],
      gradient: 'from-teal-400 via-emerald-400 to-teal-500',
      video: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&h=600&fit=crop',
    },
    {
      icon: AlertCircle,
      title: 'SOS Alert',
      description: 'Emergency assistance at your fingertips, anytime',
      features: ['Quick Response', 'Emergency Contact'],
      gradient: 'from-red-400 via-orange-400 to-red-500',
      video: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&h=600&fit=crop',
    },
    {
      icon: User,
      title: 'Profile & Settings',
      description: 'Manage your account and personalize your experience',
      features: ['Profile Management', 'Settings & Logout'],
      gradient: 'from-amber-400 via-yellow-400 to-amber-500',
      video: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop',
    },
  ];

  const detailedFeatures = [
    {
      icon: Utensils,
      title: 'Nutrition Plan',
      desc: 'Personalized meal plans for each trimester',
      color: 'rose',
      link: '/personalized-plan',
    },
    {
      icon: Activity,
      title: 'Yoga Plan',
      desc: 'Safe exercises designed for pregnancy',
      color: 'pink',
      link: '/personalized-plan',
    },
    {
      icon: Shield,
      title: 'Miscarriage Protection',
      desc: 'Early warning system with AI monitoring',
      color: 'purple',
      link: '/risk-detection/miscarriage',
    },
    {
      icon: Scan,
      title: 'Ultrasound Detection',
      desc: 'Advanced fetal health analysis',
      color: 'indigo',
      link: '/risk-detection/ultrasound',
    },
    {
      icon: Heart,
      title: 'Message to Baby',
      desc: 'Record loving messages for your little one',
      color: 'blue',
      link: '/daily-message',
    },
    {
      icon: Baby,
      title: 'Message from Baby',
      desc: "AI-generated updates from baby's perspective",
      color: 'cyan',
      link: '/daily-message',
    },
    {
      icon: MessageCircle,
      title: 'AI Chatbot',
      desc: 'Get instant answers to pregnancy questions',
      color: 'teal',
      link: '/ai-chat',
    },
    {
      icon: AlertCircle,
      title: 'SOS Alert',
      desc: 'One-tap emergency assistance',
      color: 'red',
      link: '/sos',
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-pink-50 overflow-hidden relative">
      {floatingHearts.map((heart) => (
        <div
          key={heart.id}
          className="fixed bottom-0 pointer-events-none z-0"
          style={{
            left: `${heart.x}%`,
            animation: 'float 5s ease-in-out forwards',
          }}
        >
          <Heart className="w-6 h-6 text-pink-400 opacity-60" fill="currentColor" />
        </div>
      ))}

      <style>{`
        @keyframes float {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          10% { opacity: 0.6; }
          90% { opacity: 0.3; }
          100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(244, 63, 94, 0.4); }
          50% { box-shadow: 0 0 40px rgba(244, 63, 94, 0.6); }
        }
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite;
        }
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
      `}</style>

      <nav
        className={`fixed w-full z-40 transition-all duration-500 ${
          scrolled ? 'bg-white/90 backdrop-blur-xl shadow-2xl' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-400 to-pink-600 rounded-2xl blur animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-rose-400 to-pink-600 p-2.5 rounded-2xl">
                  <Heart className="w-7 h-7 text-white" fill="white" />
                </div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                SafePreg
              </span>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-700 hover:text-rose-600 font-medium transition-all hover:scale-105">
                Features
              </a>
              <a href="#how-it-works" className="text-gray-700 hover:text-rose-600 font-medium transition-all hover:scale-105">
                How It Works
              </a>
              <Link to="/profile" className="text-gray-700 hover:text-rose-600 font-medium transition-all hover:scale-105">
                Profile
              </Link>
              {user && (
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-gray-700 hover:text-rose-600 font-medium transition-all hover:scale-105"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              )}
            </div>

            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-white/90 backdrop-blur-lg border-t border-rose-100">
            <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
              <a
                href="#features"
                className="block text-gray-700 font-medium text-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="block text-gray-700 font-medium text-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                How It Works
              </a>
              <Link
                to="/profile"
                className="block text-gray-700 font-medium text-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Profile
              </Link>
              {user && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 text-white px-7 py-3 rounded-full font-semibold animate-gradient"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      <section className="pt-32 pb-20 px-4 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-pink-300 to-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"></div>
          <div
            className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-purple-300 to-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"
            style={{ animationDelay: '1s' }}
          ></div>
          <div
            className="absolute top-1/2 left-1/2 w-96 h-96 bg-gradient-to-br from-blue-300 to-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"
            style={{ animationDelay: '2s' }}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center space-y-8 mb-16">
            <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-xl border border-pink-200">
              <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
              <span className="text-sm font-semibold bg-gradient-to-r from-rose-600 to-purple-600 bg-clip-text text-transparent">
                AI-Powered Pregnancy Care Platform
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
                Your Complete
              </span>
              <br />
              <span className="text-gray-800">Pregnancy Companion</span>
              </h1>

            <p className="text-xl md:text-2xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              From personalized nutrition plans to AI-powered risk detection, SOS alerts, and heartfelt baby messages - everything you need in one beautiful app
              </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  to="/personalized-plan"
                className="group relative bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 text-white px-10 py-5 rounded-full font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-110 animate-gradient"
              >
                <span className="flex items-center space-x-2">
                  <span>Start Your Journey</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                </Link>
                <Link
                  to="/daily-message"
                className="group bg-white text-rose-600 px-10 py-5 rounded-full font-bold text-lg border-2 border-rose-300 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 transition-all flex items-center space-x-2 hover:shadow-xl transform hover:scale-105"
                >
                <Play className="w-5 h-5" />
                <span>Watch Video</span>
                </Link>
            </div>

            <div className="flex items-center justify-center space-x-8 pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">500K+</div>
                <div className="text-sm text-gray-600">Happy Moms</div>
              </div>
              <div className="w-px h-12 bg-gray-300"></div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 mb-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-500" fill="currentColor" />
                ))}
              </div>
                <div className="text-sm text-gray-600">5.0 Rating</div>
              </div>
              <div className="w-px h-12 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">24/7</div>
                <div className="text-sm text-gray-600">AI Support</div>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img src={mainFeatures[activeFeature].video} alt={mainFeatures[activeFeature].title} className="w-full h-96 object-cover transition-all duration-1000" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <div className={`inline-block bg-gradient-to-r ${mainFeatures[activeFeature].gradient} px-4 py-2 rounded-full text-sm font-semibold mb-4`}>
                  Feature {activeFeature + 1} of 6
                </div>
                <h3 className="text-3xl font-bold mb-2">{mainFeatures[activeFeature].title}</h3>
                <p className="text-lg text-white/90 mb-4">{mainFeatures[activeFeature].description}</p>
                <div className="flex gap-3">
                  {mainFeatures[activeFeature].features.map((feature, idx) => (
                    <span key={idx} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-center space-x-3 mt-8">
              {mainFeatures.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveFeature(index)}
                  className={`transition-all ${activeFeature === index ? 'bg-gradient-to-r from-rose-500 to-pink-500 w-12 h-3' : 'bg-gray-300 w-3 h-3'} rounded-full hover:scale-110`}
                  aria-label={`Feature ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
        </section>

      <section id="features" className="py-20 px-4 bg-white/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">Powerful Features</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything you need for a safe, healthy, and joyful pregnancy journey</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {detailedFeatures.map((feature, index) => (
              <Link
                key={feature.title}
                to={feature.link}
                className="group relative bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 cursor-pointer overflow-hidden block"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br from-${feature.color}-400 to-${feature.color}-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>

                <div className={`relative bg-gradient-to-br from-${feature.color}-400 to-${feature.color}-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg`}>
                  <feature.icon className="w-8 h-8 text-white" />
                  </div>

                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-rose-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">{feature.desc}</p>

                <div className="flex items-center text-rose-600 font-semibold opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-2">
                  <span>Explore</span>
                  <ChevronRight className="w-5 h-5 ml-1" />
                </div>
              </Link>
            ))}
          </div>
          </div>
        </section>

      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent">How It Works</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Create Your Profile',
                desc: 'Set up your personalized pregnancy profile with due date and preferences',
                img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=300&fit=crop',
              },
              {
                step: '2',
                title: 'Get Custom Plans',
                desc: 'Receive AI-generated nutrition and yoga plans tailored to your trimester',
                img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=300&fit=crop',
              },
              {
                step: '3',
                title: 'Stay Protected',
                desc: 'Monitor health with AI risk detection and instant SOS alert access',
                img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=300&fit=crop',
              },
            ].map((item) => (
              <div key={item.title} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-rose-400 via-pink-400 to-purple-400 rounded-3xl blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
                <div className="relative bg-white p-8 rounded-3xl shadow-xl">
                  <div className="absolute -top-6 left-8 w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {item.step}
                  </div>
                  <img src={item.img} alt={item.title} className="w-full h-48 object-cover rounded-2xl mb-6" />
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </section>

      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=1200&h=600&fit=crop"
                alt="Happy pregnant woman"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-rose-600/95 via-pink-600/95 to-purple-600/95"></div>
            </div>

            <div className="relative z-10 p-12 md:p-20 text-center text-white">
              <div className="max-w-3xl mx-auto space-y-8">
                <h2 className="text-4xl md:text-6xl font-bold leading-tight">Ready to Begin Your Beautiful Journey?</h2>
                <p className="text-xl md:text-2xl text-white/90">Join 500,000+ mothers who trust SafePreg for their pregnancy journey</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/personalized-plan"
                    className="bg-white text-rose-600 px-10 py-5 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all transform"
                  >
                    Start Free Trial
                  </Link>
            <Link
                    to="/profile"
                    className="bg-transparent border-2 border-white text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-white/20 transition-all backdrop-blur-sm"
            >
                    Learn More
            </Link>
                </div>
                <p className="text-white/80">✨ No credit card required • 14-day free trial • Cancel anytime</p>
              </div>
            </div>
          </div>
                  </div>
      </section>

      <footer className="bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-gradient-to-br from-rose-400 to-pink-600 p-2.5 rounded-2xl">
                  <Heart className="w-7 h-7 text-white" fill="white" />
                </div>
                <span className="text-2xl font-bold">SafePreg</span>
            </div>
              <p className="text-gray-400 leading-relaxed">
                Your trusted companion for a safe, healthy, and joyful pregnancy journey with AI-powered care.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4 text-pink-400">Features</h3>
              <ul className="space-y-3">
                <li>
                  <a href="#features" className="text-gray-400 hover:text-pink-400 transition">
                    Personalized Plans
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-gray-400 hover:text-pink-400 transition">
                    Risk Detection
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-gray-400 hover:text-pink-400 transition">
                    Baby Messages
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-gray-400 hover:text-pink-400 transition">
                    AI Chatbot
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4 text-pink-400">Company</h3>
              <ul className="space-y-3">
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    Contact
                  </a>
                </li>
              </ul>
          </div>

            <div>
              <h3 className="font-bold text-lg mb-4 text-pink-400">Support</h3>
              <ul className="space-y-3">
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="text-gray-400 hover:text-pink-400 transition">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
      </div>

          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">
              © {new Date().getFullYear()} SafePreg. Made with{' '}
              <Heart className="inline w-4 h-4 text-pink-500" fill="currentColor" /> for expecting mothers worldwide.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
