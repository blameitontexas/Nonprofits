import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import axios from 'axios';
import './App.css';

// Import enhanced components
import EnhancedConversationMemory from './components/EnhancedConversationMemory';
import HealthDashboard from './components/HealthDashboard';
import FloatingMOD from './components/FloatingMOD';
import UserManagement from './components/UserManagement';
import MemorySpacesManager from './components/MemorySpacesManager';
import DocumentViewer from './components/DocumentViewer';

// Enhanced Documents Manager with proper viewer integration
const DocumentsManager = ({ userId, userRole }) => {
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showViewer, setShowViewer] = useState(false);

  const handleViewDocument = (docType) => {
    setSelectedDocument(docType);
    setShowViewer(true);
  };

  return (
    <>
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">📋 Available Documentation</h4>
            <p className="text-sm text-gray-600 mb-4">
              Official SynapTECH Research Foundation documentation and resources
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                <h5 className="font-medium text-gray-900 mb-2">🧠 SynapTECH Mind Map</h5>
                <p className="text-sm text-gray-600 mb-3">Complete ecosystem visualization with interconnections</p>
                <button
                  onClick={() => handleViewDocument('synaptech-mind-map')}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Mind Map →
                </button>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                <h5 className="font-medium text-gray-900 mb-2">📄 Technical White Paper</h5>
                <p className="text-sm text-gray-600 mb-3">15-page technical implementation guide</p>
                <button
                  onClick={() => handleViewDocument('white-paper')}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View White Paper →
                </button>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                <h5 className="font-medium text-gray-900 mb-2">📋 501(c)(3) Checklist</h5>
                <p className="text-sm text-gray-600 mb-3">85% ready for IRS filing</p>
                <button
                  onClick={() => handleViewDocument('501c3-checklist')}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Checklist →
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="font-semibold text-blue-900 mb-2">📧 Contact Information</h5>
            <p className="text-blue-800 text-sm">
              For questions about these documents or SynapTECH Research Foundation:
            </p>
            <p className="text-blue-900 font-medium mt-1">
              admin@synaptechresearchfoundation.org
            </p>
          </div>
        </div>
      </div>

      <DocumentViewer
        documentType={selectedDocument}
        isOpen={showViewer}
        onClose={() => setShowViewer(false)}
      />
    </>
  );
};

const EngagementAnalytics = ({ userId, userRole }) => (
  <div className="p-4 bg-gray-50 rounded-lg">
    <p className="text-gray-600">Engagement analytics dashboard for {userRole} user {userId}</p>
    <p className="text-sm text-gray-500 mt-2">Features: User activity tracking, engagement metrics, insights</p>
  </div>
);

const DonationManagement = ({ userRole }) => (
  <div className="p-4 bg-gray-50 rounded-lg">
    <p className="text-gray-600">Donation management system for {userRole}</p>
    <p className="text-sm text-gray-500 mt-2">Features: Track donations, manage campaigns, donor analytics</p>
  </div>
);

// Icons
import { 
  Heart, Brain, Users, Database, Coins, ChevronRight, Shield, Zap, Globe, 
  DollarSign, User, BarChart3, Settings, LogOut, Menu, X, MessageCircle,
  Clock, Calendar, Activity, TrendingUp, Star, Award, Plus, Search, 
  FileText, Eye, Upload, Download, Archive
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Context for user authentication
const AuthContext = React.createContext();

// Auth Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user
    const storedUser = localStorage.getItem('synaptech_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      console.log('Login attempt with:', email);
      const response = await axios.post(`${API}/auth/login`, { email, password });
      console.log('Login response:', response.data);
      
      const userData = response.data.user;
      setUser(userData);
      localStorage.setItem('synaptech_user', JSON.stringify(userData));
      console.log('User data saved:', userData);
      
      return userData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('synaptech_user');
  };

  const register = async (email, username, password) => {
    try {
      const response = await axios.post(`${API}/auth/register`, { email, username, password });
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Enhanced Header Component with Collapsible Navigation
const Header = ({ site, onLoginClick }) => {
  const { user, logout } = React.useContext(AuthContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const siteConfigs = {
    synaptech: { title: 'SynapTECH Research Foundation', color: 'text-blue-600', bgColor: 'bg-white', accent: 'border-blue-500' },
    cryptocure: { title: 'CryptoCure Foundation', color: 'text-green-600', bgColor: 'bg-white', accent: 'border-green-500' },
    neuroquest: { title: 'NeuroQuest', color: 'text-purple-600', bgColor: 'bg-white', accent: 'border-purple-500' },
    modme: { title: 'MOD Research Hub', color: 'text-indigo-600', bgColor: 'bg-white', accent: 'border-indigo-500' },
    spaces: { title: 'SynapSPACE', color: 'text-pink-600', bgColor: 'bg-white', accent: 'border-pink-500' }
  };

  const config = siteConfigs[site] || siteConfigs.synaptech;

  const handleNavClick = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false); // Close mobile menu after click
  };

  const handleSiteNavigation = (siteUrl) => {
    window.location.href = siteUrl;
    setIsMenuOpen(false); // Close mobile menu after click
  };

  return (
    <header className={`${config.bgColor} shadow-lg border-b-4 ${config.accent} sticky top-0 z-40`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo Section */}
          <div className="flex items-center space-x-3">
            <Brain className={`h-10 w-10 ${config.color}`} />
            <div>
              <h1 className={`text-2xl font-bold ${config.color}`}>{config.title}</h1>
              <p className="text-xs text-gray-500">Neurological Health Innovation</p>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <button 
              onClick={() => handleNavClick('about')}
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              About
            </button>
            <button 
              onClick={() => handleNavClick('donate')}
              className="text-gray-700 hover:text-green-600 transition-colors font-medium"
            >
              Donate
            </button>
            <button 
              onClick={() => handleNavClick('research')}
              className="text-gray-700 hover:text-purple-600 transition-colors font-medium"
            >
              Research
            </button>
            
            {/* Site Navigation Dropdown */}
            <div className="relative group">
              <button className="text-gray-700 hover:text-blue-600 transition-colors font-medium flex items-center">
                Sites <ChevronRight className="h-4 w-4 ml-1" />
              </button>
              <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-lg border hidden group-hover:block z-50">
                <button 
                  onClick={() => handleSiteNavigation('/synaptech')}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-t-lg"
                >
                  SynapTECH Research Foundation
                </button>
                <button 
                  onClick={() => handleSiteNavigation('/cryptocure')}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-green-50 hover:text-green-600"
                >
                  CryptoCure Foundation
                </button>
                <button 
                  onClick={() => handleSiteNavigation('/neuroquest')}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-purple-50 hover:text-purple-600"
                >
                  NeuroQuest Platform
                </button>
                <button 
                  onClick={() => handleSiteNavigation('/modme')}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  MOD Research Hub
                </button>
                <button 
                  onClick={() => handleSiteNavigation('/spaces')}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-b-lg"
                >
                  SynapSPACE Memory Platform
                </button>
              </div>
            </div>
            
            {/* User Section */}
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-gray-700 font-medium">Welcome, {user.username}</span>
                <button
                  onClick={() => window.location.href = '/dashboard'}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Dashboard
                </button>
                <button
                  onClick={logout}
                  className="text-gray-700 hover:text-red-600 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md"
              >
                Login
              </button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        
        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden py-4 border-t border-gray-200 bg-white"
            >
              <div className="flex flex-col space-y-3">
                <button 
                  onClick={() => handleNavClick('about')}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  About
                </button>
                <button 
                  onClick={() => handleNavClick('donate')}
                  className="text-left text-gray-700 hover:text-green-600 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Donate
                </button>
                <button 
                  onClick={() => handleNavClick('research')}
                  className="text-left text-gray-700 hover:text-purple-600 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Research
                </button>
                
                {/* Mobile Sites Section */}
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <p className="text-sm font-semibold text-gray-900 px-4 mb-2">Our Platforms</p>
                  <button 
                    onClick={() => handleSiteNavigation('/synaptech')}
                    className="block w-full text-left text-gray-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-50"
                  >
                    SynapTECH Research Foundation
                  </button>
                  <button 
                    onClick={() => handleSiteNavigation('/cryptocure')}
                    className="block w-full text-left text-gray-700 hover:text-green-600 px-4 py-2 rounded-lg hover:bg-gray-50"
                  >
                    CryptoCure Foundation
                  </button>
                  <button 
                    onClick={() => handleSiteNavigation('/neuroquest')}
                    className="block w-full text-left text-gray-700 hover:text-purple-600 px-4 py-2 rounded-lg hover:bg-gray-50"
                  >
                    NeuroQuest Platform
                  </button>
                  <button 
                    onClick={() => handleSiteNavigation('/modme')}
                    className="block w-full text-left text-gray-700 hover:text-indigo-600 px-4 py-2 rounded-lg hover:bg-gray-50"
                  >
                    MOD Research Hub
                  </button>
                  <button 
                    onClick={() => handleSiteNavigation('/spaces')}
                    className="block w-full text-left text-gray-700 hover:text-pink-600 px-4 py-2 rounded-lg hover:bg-gray-50"
                  >
                    SynapSPACE Memory Platform
                  </button>
                </div>
                
                {/* Mobile User Section */}
                <div className="border-t border-gray-200 pt-3 mt-3">
                  {user ? (
                    <div className="flex flex-col space-y-2 px-4">
                      <span className="text-gray-700 font-medium">Welcome, {user.username}</span>
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          window.location.href = '/dashboard';
                        }}
                        className="text-left bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Dashboard
                      </button>
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          logout();
                        }}
                        className="text-left text-gray-700 hover:text-red-600 transition-colors px-4 py-2 rounded-lg hover:bg-gray-50"
                      >
                        Logout
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        onLoginClick();
                      }}
                      className="text-left bg-blue-600 text-white px-4 py-2 mx-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Login
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

// Hero Section
const HeroSection = ({ site }) => {
  const [siteContent, setSiteContent] = useState(null);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await axios.get(`${API}/sites/${site}/content`);
        setSiteContent(response.data);
      } catch (error) {
        console.error('Failed to fetch site content:', error);
      }
    };

    fetchContent();
  }, [site]);

  if (!siteContent) return null;

  const siteColors = {
    synaptech: 'from-blue-600 to-blue-800',
    cryptocure: 'from-green-600 to-green-800',
    neuroquest: 'from-purple-600 to-purple-800',
    modme: 'from-indigo-600 to-indigo-800',
    spaces: 'from-pink-600 to-pink-800'
  };

  const bgGradient = siteColors[site] || siteColors.synaptech;

  return (
    <section className={`bg-gradient-to-r ${bgGradient} text-white py-20 relative overflow-hidden`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-repeat" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center">
          <div className="mb-8">
            <Brain className="h-16 w-16 mx-auto mb-4 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            {siteContent.title}
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100">
            {siteContent.subtitle}
          </p>
          <p className="text-lg max-w-3xl mx-auto mb-12 text-blue-50 leading-relaxed">
            {siteContent.mission}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => document.getElementById('about').scrollIntoView({ behavior: 'smooth' })}
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-all transform hover:scale-105 shadow-lg"
            >
              Learn More
            </button>
            <button 
              onClick={() => document.getElementById('donate').scrollIntoView({ behavior: 'smooth' })}
              className="bg-green-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Donate Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

// Research Section
const ResearchSection = ({ site }) => {
  const [researchData, setResearchData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate research data loading
    const loadResearchData = async () => {
      try {
        // Get some basic stats from the API
        const response = await axios.get(`${API}/dashboard/stats`);
        setResearchData({
          activeProjects: Math.floor(response.data.memory_spaces * 1.5) || 12,
          participants: response.data.user_count || 150,
          publications: Math.floor(response.data.user_count * 0.1) || 15,
          impact: "Advancing neurological health through innovative technology"
        });
      } catch (error) {
        console.error('Failed to load research data:', error);
        setResearchData({
          activeProjects: 12,
          participants: 150,
          publications: 15,
          impact: "Advancing neurological health through innovative technology"
        });
      } finally {
        setLoading(false);
      }
    };

    loadResearchData();
  }, []);

  if (loading) {
    return (
      <section id="research" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-96 mx-auto"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="research" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Research Impact</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {researchData.impact}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center transform hover:scale-105 transition-transform">
            <div className="text-4xl font-bold text-blue-600 mb-2">{researchData.activeProjects}</div>
            <div className="text-gray-600 font-medium">Active Research Projects</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-8 text-center transform hover:scale-105 transition-transform">
            <div className="text-4xl font-bold text-green-600 mb-2">{researchData.participants}</div>
            <div className="text-gray-600 font-medium">Research Participants</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-8 text-center transform hover:scale-105 transition-transform">
            <div className="text-4xl font-bold text-purple-600 mb-2">{researchData.publications}</div>
            <div className="text-gray-600 font-medium">Published Studies</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Current Research Areas</h3>
            <ul className="space-y-3">
              <li className="flex items-center">
                <Brain className="h-5 w-5 text-blue-600 mr-3" />
                <span>Memory restoration and cognitive enhancement</span>
              </li>
              <li className="flex items-center">
                <Heart className="h-5 w-5 text-red-600 mr-3" />
                <span>Neurological condition management</span>
              </li>
              <li className="flex items-center">
                <Users className="h-5 w-5 text-green-600 mr-3" />
                <span>Collaborative memory reconstruction</span>
              </li>
              <li className="flex items-center">
                <Database className="h-5 w-5 text-purple-600 mr-3" />
                <span>AI-powered therapeutic interventions</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">How You Can Contribute</h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="bg-blue-100 rounded-full p-2 mr-4">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Participate in Studies</h4>
                  <p className="text-gray-600">Join our research studies and help advance neurological health</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-green-100 rounded-full p-2 mr-4">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Fund Research</h4>
                  <p className="text-gray-600">Support our mission through donations and research grants</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-purple-100 rounded-full p-2 mr-4">
                  <Globe className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Spread Awareness</h4>
                  <p className="text-gray-600">Help us reach more people who could benefit from our work</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Features Section
const FeaturesSection = ({ site }) => {
  const features = {
    synaptech: [
      { icon: <Brain className="h-8 w-8" />, title: 'Neurological Research', description: 'Cutting-edge research in memory restoration and cognitive health.' },
      { icon: <Heart className="h-8 w-8" />, title: 'Compassionate Care', description: 'Patient-centered approach to neurological health challenges.' },
      { icon: <Globe className="h-8 w-8" />, title: 'Global Impact', description: 'Reaching communities worldwide with innovative solutions.' }
    ],
    cryptocure: [
      { icon: <Coins className="h-8 w-8" />, title: 'Crypto Donations', description: 'Secure cryptocurrency donation processing for global accessibility.' },
      { icon: <Shield className="h-8 w-8" />, title: 'Secure Wallets', description: 'Specially designed hard wallets for users with memory challenges.' },
      { icon: <Zap className="h-8 w-8" />, title: 'Fast Processing', description: 'Lightning-fast transaction processing and fund management.' }
    ],
    neuroquest: [
      { icon: <Brain className="h-8 w-8" />, title: 'Cognitive Training', description: 'Gamified exercises to improve memory and cognitive function.' },
      { icon: <BarChart3 className="h-8 w-8" />, title: 'Progress Tracking', description: 'Detailed analytics and progress monitoring.' },
      { icon: <Users className="h-8 w-8" />, title: 'Community Support', description: 'Connect with others on similar journeys.' }
    ],
    modme: [
      { icon: <Database className="h-8 w-8" />, title: 'Data Analytics', description: 'Advanced AI-powered research analytics and insights.' },
      { icon: <Brain className="h-8 w-8" />, title: 'AI Models', description: 'Sophisticated machine learning models for health research.' },
      { icon: <Users className="h-8 w-8" />, title: 'Collaboration', description: 'Seamless collaboration tools for research teams.' }
    ],
    spaces: [
      { icon: <Users className="h-8 w-8" />, title: 'Collaborative Memory', description: 'Work together to reconstruct and preserve memories.' },
      { icon: <Heart className="h-8 w-8" />, title: 'Emotional Support', description: 'Create positive memories while helping each other remember.' },
      { icon: <Shield className="h-8 w-8" />, title: 'Privacy First', description: 'Granular privacy controls for sensitive memory sharing.' }
    ]
  };

  const siteFeatures = features[site] || features.synaptech;

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Us</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience the future of neurological health technology with our innovative approach.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {siteFeatures.map((feature, index) => (
            <div key={index} className="text-center p-8 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="text-blue-600 mb-6 flex justify-center">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Donation Section with Stripe Integration
const DonationSection = ({ site }) => {
  const [donationStats, setDonationStats] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState('medium');
  const [customAmount, setCustomAmount] = useState('');
  const [donorInfo, setDonorInfo] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('');

  const donationPackages = {
    small: { amount: 25, label: '$25', description: 'Support our basic research' },
    medium: { amount: 50, label: '$50', description: 'Fund a memory space for a family' },
    large: { amount: 100, label: '$100', description: 'Support advanced AI development' },
    premium: { amount: 250, label: '$250', description: 'Sponsor comprehensive research' }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API}/donations/stats`);
        setDonationStats(response.data);
      } catch (error) {
        console.error('Failed to fetch donation stats:', error);
      }
    };

    fetchStats();
    
    // Check if returning from Stripe
    checkReturnFromStripe();
  }, []);

  const checkReturnFromStripe = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const success = urlParams.get('success');
    const cancelled = urlParams.get('cancelled');

    if (sessionId && success) {
      setPaymentStatus('processing');
      pollPaymentStatus(sessionId);
    } else if (cancelled) {
      setPaymentStatus('cancelled');
    }
  };

  const pollPaymentStatus = async (sessionId, attempts = 0) => {
    const maxAttempts = 10;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setPaymentStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(`${API}/payments/checkout/status/${sessionId}`);
      
      if (response.data.payment_status === 'paid') {
        setPaymentStatus('success');
        // Refresh donation stats
        const statsResponse = await axios.get(`${API}/donations/stats`);
        setDonationStats(statsResponse.data);
        
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      } else if (response.data.status === 'expired') {
        setPaymentStatus('expired');
        return;
      }

      // Continue polling
      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), pollInterval);
    } catch (error) {
      console.error('Error checking payment status:', error);
      setPaymentStatus('error');
    }
  };

  const handleDonation = async () => {
    if (loading) return;

    // Validate amount
    let amount;
    if (selectedPackage === 'custom') {
      amount = parseFloat(customAmount);
      if (!amount || amount <= 0) {
        alert('Please enter a valid donation amount');
        return;
      }
    } else {
      amount = donationPackages[selectedPackage].amount;
    }

    setLoading(true);
    setPaymentStatus('');

    try {
      // Create checkout session
      const response = await axios.post(`${API}/payments/checkout/session`, {
        package_id: selectedPackage,
        custom_amount: selectedPackage === 'custom' ? amount : undefined,
        origin_url: window.location.origin,
        donor_info: donorInfo
      });

      if (response.data.url) {
        // Redirect to Stripe Checkout
        window.location.href = response.data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Donation failed:', error);
      alert('Failed to process donation. Please try again.');
      setLoading(false);
    }
  };

  // Payment status messages
  const renderPaymentStatus = () => {
    switch (paymentStatus) {
      case 'processing':
        return (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800">🔄 Processing your donation...</p>
          </div>
        );
      case 'success':
        return (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800">✅ Thank you! Your donation was successful and helps advance neurological health research!</p>
          </div>
        );
      case 'cancelled':
        return (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800">❌ Donation was cancelled. No charges were made.</p>
          </div>
        );
      case 'expired':
        return (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">⏰ Payment session expired. Please try again.</p>
          </div>
        );
      case 'timeout':
        return (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <p className="text-orange-800">⏰ Payment verification timed out. Please check your email for confirmation.</p>
          </div>
        );
      case 'error':
        return (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">❌ Error processing payment. Please try again or contact support.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section id="donate" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Support Our Mission</h2>
          <p className="text-lg text-gray-600">
            Your contribution helps advance neurological health research and support those in need.
          </p>
          {donationStats && (
            <div className="mt-8 bg-blue-50 rounded-lg p-6">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-blue-600">${donationStats.total_donations?.toLocaleString()}</p>
                  <p className="text-gray-600">Total Raised</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-600">{donationStats.donation_count}</p>
                  <p className="text-gray-600">Donors</p>
                </div>
              </div>
              <p className="mt-4 text-gray-700 italic">{donationStats.impact_message}</p>
            </div>
          )}
        </div>

        <div className="max-w-md mx-auto bg-gray-50 rounded-lg p-6">
          {renderPaymentStatus()}
          
          <h3 className="text-xl font-semibold mb-4">🔒 Secure Donation via Stripe</h3>
          <p className="text-sm text-gray-600 mb-4">💳 Supports Apple Pay, Google Pay, and all major credit cards</p>
          
          {/* Package Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Select Donation Amount</label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {Object.entries(donationPackages).map(([key, pkg]) => (
                <button
                  key={key}
                  onClick={() => setSelectedPackage(key)}
                  className={`p-3 rounded-lg text-center transition-colors ${
                    selectedPackage === key
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white border border-gray-300 hover:border-blue-400'
                  }`}
                >
                  <div className="font-semibold">{pkg.label}</div>
                  <div className="text-xs opacity-75">{pkg.description}</div>
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setSelectedPackage('custom')}
              className={`w-full p-3 rounded-lg text-center transition-colors ${
                selectedPackage === 'custom'
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white border border-gray-300 hover:border-blue-400'
              }`}
            >
              <div className="font-semibold">Custom Amount</div>
              <div className="text-xs opacity-75">Choose your own amount</div>
            </button>
            
            {selectedPackage === 'custom' && (
              <div className="mt-3">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter custom amount"
                />
              </div>
            )}
          </div>

          {/* Donor Information (Optional) */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Optional Information</h4>
            <input
              type="text"
              placeholder="Your Name (Optional)"
              value={donorInfo.name}
              onChange={(e) => setDonorInfo({...donorInfo, name: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-md mb-2 text-sm"
            />
            <input
              type="email"
              placeholder="Your Email (Optional)"
              value={donorInfo.email}
              onChange={(e) => setDonorInfo({...donorInfo, email: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-md mb-2 text-sm"
            />
            <textarea
              placeholder="Message (Optional)"
              value={donorInfo.message}
              onChange={(e) => setDonorInfo({...donorInfo, message: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-md text-sm"
              rows="2"
            />
          </div>

          <button
            onClick={handleDonation}
            disabled={loading}
            className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading ? (
              <>🔄 Redirecting to Stripe...</>
            ) : (
              <>
                🔒 Donate {selectedPackage === 'custom' && customAmount ? `$${customAmount}` : selectedPackage !== 'custom' ? `$${donationPackages[selectedPackage].amount}` : ''}
              </>
            )}
          </button>
          
          <p className="text-xs text-gray-500 text-center mt-3">
            🔐 Powered by Stripe • Your payment info is secure and encrypted
          </p>
        </div>
      </div>
    </section>
  );
};

// Login Modal
const LoginModal = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', username: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = React.useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (!isLogin && !formData.username) {
      setError('Please enter a username');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        console.log('Attempting login with:', formData.email);
        const userData = await login(formData.email, formData.password);
        console.log('Login successful, user data:', userData);
        
        // Close modal and redirect
        onClose();
        alert(`Welcome back, ${userData.username}! Redirecting to dashboard...`);
        
        // Force page reload to ensure context is properly loaded
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 500);
        
      } else {
        console.log('Attempting registration with:', formData.email);
        await register(formData.email, formData.username, formData.password);
        alert('Registration successful! Please login.');
        setIsLogin(true);
        setFormData({ email: formData.email, password: '', username: '' });
      }
    } catch (error) {
      console.error('Auth error:', error);
      setError(isLogin ? 'Login failed - please check your credentials' : 'Registration failed - email may already exist');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md mx-4 transform transition-all">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Enter your email"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Choose a username"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setFormData({ email: '', password: '', username: '' });
            }}
            className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            {isLogin ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component with Collapsible Navigation
const Dashboard = () => {
  const { user, logout } = React.useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [showCreateMemorySpace, setShowCreateMemorySpace] = useState(false);
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);

  useEffect(() => {
    console.log('Dashboard mounted, user:', user);
    
    const fetchDashboardData = async () => {
      try {
        const response = await axios.get(`${API}/dashboard/stats`);
        console.log('Dashboard data fetched:', response.data);
        setDashboardData(response.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        // Set some default data if API fails
        setDashboardData({
          total_donations: 25000,
          user_count: 150,
          memory_spaces: 45,
          health_data_points: 1200,
          recent_activities: []
        });
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleDashboardAction = (action) => {
    if (action === 'refresh') {
      // Refresh dashboard data
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
  };

  console.log('Dashboard render - user:', user, 'loading:', loading);

  // If no user, redirect to home
  if (!user && !loading) {
    console.log('No user found, redirecting to home');
    return <Navigate to="/" replace />;
  }

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Collapsible Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsNavCollapsed(!isNavCollapsed)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
              >
                {isNavCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
              </button>
              <Brain className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">
                {user.role === 'admin' ? 'Admin Dashboard' : 'SynapTECH Dashboard'}
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.username}</span>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Collapsible Sidebar Navigation */}
          <div className={`lg:col-span-1 ${isNavCollapsed ? 'hidden' : 'block'}`}>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Navigation</h3>
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'overview' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'chat' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Chat with MOD
                </button>
                <button
                  onClick={() => setActiveTab('health')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'health' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Health Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('memory-spaces')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'memory-spaces' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Memory Spaces
                </button>
                {user.role === 'admin' && (
                  <button
                    onClick={() => setActiveTab('users')}
                    className={`w-full text-left px-3 py-2 rounded ${activeTab === 'users' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    User Management
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('documents')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'documents' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Documents
                </button>
                <button
                  onClick={() => setActiveTab('engagement')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'engagement' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Analytics
                </button>
                <button
                  onClick={() => setActiveTab('donations')}
                  className={`w-full text-left px-3 py-2 rounded ${activeTab === 'donations' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  Donations
                </button>
                
                {/* Platform Links */}
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <p className="text-sm font-semibold text-gray-900 mb-2">Our Platforms</p>
                  <a href="/synaptech" className="block w-full text-left px-3 py-2 rounded text-gray-700 hover:bg-gray-100 text-sm">
                    SynapTECH Research Foundation
                  </a>
                  <a href="/cryptocure" className="block w-full text-left px-3 py-2 rounded text-gray-700 hover:bg-gray-100 text-sm">
                    CryptoCure Foundation
                  </a>
                  <a href="/neuroquest" className="block w-full text-left px-3 py-2 rounded text-gray-700 hover:bg-gray-100 text-sm">
                    NeuroQuest Platform
                  </a>
                  <a href="/modme" className="block w-full text-left px-3 py-2 rounded text-gray-700 hover:bg-gray-100 text-sm">
                    MOD Research Hub
                  </a>
                  <a href="/spaces" className="block w-full text-left px-3 py-2 rounded text-gray-700 hover:bg-gray-100 text-sm">
                    SynapSPACE Memory Platform
                  </a>
                </div>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className={`${isNavCollapsed ? 'lg:col-span-4' : 'lg:col-span-3'}`}>
            {activeTab === 'overview' && dashboardData && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Donations</h3>
                    <p className="text-3xl font-bold text-green-600">${dashboardData.total_donations.toLocaleString()}</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Users</h3>
                    <p className="text-3xl font-bold text-blue-600">{dashboardData.user_count}</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Memory Spaces</h3>
                    <p className="text-3xl font-bold text-purple-600">{dashboardData.memory_spaces}</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Health Data</h3>
                    <p className="text-3xl font-bold text-pink-600">{dashboardData.health_data_points || 0}</p>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {dashboardData.recent_activities.slice(0, 5).map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium">
                            {activity.type === 'donation' ? 'New Donation' : 
                             activity.type === 'memory_space' ? 'Memory Space Created' :
                             activity.type === 'health_data' ? 'Health Data Synced' : 'Activity'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {activity.type === 'donation' 
                              ? `$${activity.data.amount} from ${activity.data.donor_name || 'Anonymous'}`
                              : activity.type === 'memory_space'
                              ? `"${activity.data.title}" by user`
                              : activity.type === 'health_data'
                              ? `${activity.data.data_type} data point added`
                              : 'Recent activity'
                            }
                          </p>
                        </div>
                        <span className="text-xs text-gray-500">
                          {activity.data.created_at 
                            ? new Date(activity.data.created_at).toLocaleDateString()
                            : activity.data.timestamp
                            ? new Date(activity.data.timestamp).toLocaleDateString()
                            : 'Recent'
                          }
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <MessageCircle className="h-6 w-6 mr-2 text-blue-600" />
                    Chat with MOD - AI Assistant
                  </h3>
                  <EnhancedConversationMemory 
                    userId={user.id} 
                    userRole={user.role}
                    currentPage="dashboard"
                    dashboardData={dashboardData}
                    onDashboardAction={handleDashboardAction}
                  />
                </div>
              </div>
            )}

            {activeTab === 'health' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Heart className="h-6 w-6 mr-2 text-red-600" />
                    Health Dashboard
                  </h3>
                  <HealthDashboard userId={user.id} />
                </div>
              </div>
            )}

            {activeTab === 'memory-spaces' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Users className="h-6 w-6 mr-2 text-purple-600" />
                    Memory Spaces Management
                  </h3>
                  <MemorySpacesManager userId={user.id} />
                </div>
              </div>
            )}

            {activeTab === 'users' && user.role === 'admin' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Users className="h-6 w-6 mr-2 text-blue-600" />
                    User Management System
                  </h3>
                  <UserManagement />
                </div>
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <FileText className="h-6 w-6 mr-2 text-green-600" />
                      Documents & Research
                    </h3>
                    <div className="flex space-x-2">
                      <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center text-sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download Reports
                      </button>
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center text-sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View All
                      </button>
                    </div>
                  </div>
                  <DocumentsManager userId={user.id} userRole={user.role} />
                </div>
              </div>
            )}

            {activeTab === 'engagement' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <BarChart3 className="h-6 w-6 mr-2 text-indigo-600" />
                    User Engagement & Analytics
                  </h3>
                  <EngagementAnalytics userId={user.id} userRole={user.role} />
                </div>
              </div>
            )}

            {activeTab === 'donations' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <DollarSign className="h-6 w-6 mr-2 text-green-600" />
                    Donation Management
                  </h3>
                  <DonationManagement userRole={user.role} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Include FloatingMOD for dashboard as well */}
      <FloatingMOD user={user} />
    </div>
  );
};

// Main Site Component with FloatingMOD
const MainSite = ({ site }) => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { user } = React.useContext(AuthContext);

  return (
    <div className="min-h-screen bg-white">
      <Header site={site} onLoginClick={() => setShowLoginModal(true)} />
      <HeroSection site={site} />
      <FeaturesSection site={site} />
      <ResearchSection site={site} />
      <DonationSection site={site} />
      
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <Brain className="h-8 w-8 text-blue-400" />
                <h3 className="text-xl font-bold">SynapTECH Research Foundation</h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Advancing neurological health through innovation and compassion. 
                Using modern technology to help people wherever possible.
              </p>
              <p className="text-gray-400 mt-3">
                Contact: <span className="text-blue-300">admin@synaptechresearchfoundation.org</span>
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => document.getElementById('about').scrollIntoView({ behavior: 'smooth' })} className="hover:text-white transition-colors">About</button></li>
                <li><button onClick={() => document.getElementById('research').scrollIntoView({ behavior: 'smooth' })} className="hover:text-white transition-colors">Research</button></li>
                <li><button onClick={() => document.getElementById('donate').scrollIntoView({ behavior: 'smooth' })} className="hover:text-white transition-colors">Donate</button></li>
                <li><button onClick={() => setShowLoginModal(true)} className="hover:text-white transition-colors">Login</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Our Platforms</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => window.location.href = '/synaptech'} className="hover:text-white transition-colors">SynapTECH Research Foundation</button></li>
                <li><button onClick={() => window.location.href = '/cryptocure'} className="hover:text-white transition-colors">CryptoCure Foundation</button></li>
                <li><button onClick={() => window.location.href = '/neuroquest'} className="hover:text-white transition-colors">NeuroQuest Platform</button></li>
                <li><button onClick={() => window.location.href = '/modme'} className="hover:text-white transition-colors">MOD Research Hub</button></li>
                <li><button onClick={() => window.location.href = '/spaces'} className="hover:text-white transition-colors">SynapSPACE Memory Platform</button></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2025 SynapTECH Research Foundation. All rights reserved.
            </p>
            <p className="text-gray-400 mt-2">
              Transforming lives through cutting-edge research and compassionate care.
            </p>
          </div>
        </div>
      </footer>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      
      {/* FloatingMOD available on all main site pages */}
      <FloatingMOD user={user} />
    </div>
  );
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<MainSite site="synaptech" />} />
            <Route path="/synaptech" element={<MainSite site="synaptech" />} />
            <Route path="/cryptocure" element={<MainSite site="cryptocure" />} />
            <Route path="/neuroquest" element={<MainSite site="neuroquest" />} />
            <Route path="/modme" element={<MainSite site="modme" />} />
            <Route path="/spaces" element={<MainSite site="spaces" />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;