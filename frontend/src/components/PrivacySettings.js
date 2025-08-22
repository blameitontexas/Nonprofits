import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Lock, Eye, Database, Download, Trash2, 
  Settings, Globe, Heart, Brain, Users, Smartphone,
  Check, X, AlertTriangle, Info, ExternalLink
} from 'lucide-react';

const PrivacySettings = ({ userId, userRole }) => {
  const [activeTab, setActiveTab] = useState('permissions');
  const [consents, setConsents] = useState({
    memoryData: false,
    healthIntegration: false,
    socialIntegration: false,
    researchParticipation: false,
    familySharing: false,
    biometricData: false,
    locationData: false,
    thirdPartyIntegration: false
  });
  const [dataUsage, setDataUsage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const privacyTabs = [
    { id: 'permissions', title: 'Data Permissions', icon: <Shield className="h-5 w-5" /> },
    { id: 'usage', title: 'Data Usage', icon: <Eye className="h-5 w-5" /> },
    { id: 'security', title: 'Security Settings', icon: <Lock className="h-5 w-5" /> },
    { id: 'export', title: 'Data Export', icon: <Download className="h-5 w-5" /> },
    { id: 'deletion', title: 'Account Deletion', icon: <Trash2 className="h-5 w-5" /> }
  ];

  const dataCategories = {
    memoryData: {
      title: 'Memory & Cognitive Data',
      description: 'Memory assessments, cognitive training results, and memory reconstruction data',
      icon: <Brain className="h-5 w-5 text-purple-600" />,
      benefits: 'Enables personalized memory support and AI-powered memory reconstruction',
      risks: 'Highly personal cognitive information that could be sensitive if compromised'
    },
    healthIntegration: {
      title: 'Health Data Integration',
      description: 'Apple HealthKit, wearables, and other health platform data',
      icon: <Heart className="h-5 w-5 text-red-600" />,
      benefits: 'Provides holistic health insights and correlates physical health with cognitive wellness',
      risks: 'Protected health information subject to HIPAA regulations'
    },
    socialIntegration: {
      title: 'Social Media Integration',
      description: 'Photos, posts, and memories from social platforms',
      icon: <Globe className="h-5 w-5 text-blue-600" />,
      benefits: 'Helps reconstruct memories using your existing digital footprint',
      risks: 'May include personal content and social connections'
    },
    researchParticipation: {
      title: 'Research Participation',
      description: 'Anonymous contributions to neurological health research',
      icon: <Users className="h-5 w-5 text-green-600" />,
      benefits: 'Help advance treatments while maintaining complete anonymity',
      risks: 'Minimal - data is anonymized and aggregated before use'
    },
    familySharing: {
      title: 'Family Collaboration',
      description: 'Allow family members and caregivers to contribute to memory spaces',
      icon: <Users className="h-5 w-5 text-orange-600" />,
      benefits: 'Enables collaborative memory reconstruction with loved ones',
      risks: 'Shares certain memory data with designated family members'
    },
    biometricData: {
      title: 'Biometric & Sensor Data',
      description: 'Fitness trackers, sleep monitors, and other sensor data',
      icon: <Smartphone className="h-5 w-5 text-indigo-600" />,
      benefits: 'Provides insights into how physical wellness affects cognitive health',
      risks: 'Detailed biometric patterns that could be personally identifying'
    },
    locationData: {
      title: 'Location Data',
      description: 'Location-based memory triggers and contextual prompts',
      icon: <Globe className="h-5 w-5 text-teal-600" />,
      benefits: 'Helps trigger memories based on places you visit',
      risks: 'Detailed location history and movement patterns'
    },
    thirdPartyIntegration: {
      title: 'Healthcare Integration',
      description: 'Healthcare providers, EHR systems, and medical devices',
      icon: <Heart className="h-5 w-5 text-pink-600" />,
      benefits: 'Seamless integration with your existing healthcare ecosystem',
      risks: 'Medical information protected under HIPAA and other health privacy laws'
    }
  };

  useEffect(() => {
    // Load user's current consent settings
    const loadUserConsents = async () => {
      try {
        // This would typically fetch from an API
        // For now, using mock data
        setConsents({
          memoryData: true,
          healthIntegration: false,
          socialIntegration: false,
          researchParticipation: true,
          familySharing: false,
          biometricData: false,
          locationData: false,
          thirdPartyIntegration: false
        });

        setDataUsage({
          totalInteractions: 1247,
          memorySpacesCreated: 15,
          healthDataPoints: 892,
          researchContributions: 23,
          lastActivity: new Date().toISOString(),
          dataRetentionPeriod: '7 years',
          encryptionStatus: 'AES-256 Encrypted',
          backupLocations: ['Primary: US-East', 'Backup: US-West', 'Archive: EU-West']
        });
      } catch (error) {
        console.error('Failed to load privacy settings:', error);
      }
    };

    if (userId) {
      loadUserConsents();
    }
  }, [userId]);

  const handleConsentChange = async (category, enabled) => {
    setLoading(true);
    try {
      // This would typically save to an API
      setConsents(prev => ({
        ...prev,
        [category]: enabled
      }));
      
      // Show confirmation
      setTimeout(() => setLoading(false), 500);
    } catch (error) {
      console.error('Failed to update consent:', error);
      setLoading(false);
    }
  };

  const handleDataExport = () => {
    // This would typically trigger a backend export job
    alert('Data export request submitted. You will receive a download link via email within 24 hours.');
  };

  const handleAccountDeletion = () => {
    // This would typically trigger account deletion process
    alert('Account deletion request submitted. Your account will be permanently deleted within 30 days as required by law.');
    setShowDeleteConfirm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Privacy & Security Settings</h3>
            <p className="text-blue-100">Manage your data permissions and privacy controls</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {privacyTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-700 hover:text-blue-600 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              <span className="font-medium">{tab.title}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'permissions' && (
            <motion.div
              key="permissions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Data Collection Permissions</h4>
                <p className="text-gray-600">
                  Control what types of data SynapTECH can collect and use. You can change these settings at any time.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(dataCategories).map(([key, category]) => (
                  <div key={key} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        {category.icon}
                        <h5 className="font-semibold text-gray-900">{category.title}</h5>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={consents[key]}
                          onChange={(e) => handleConsentChange(key, e.target.checked)}
                          disabled={loading}
                          className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{category.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex items-start space-x-2">
                        <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-green-700">{category.benefits}</p>
                      </div>
                      <div className="flex items-start space-x-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-amber-700">{category.risks}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'usage' && dataUsage && (
            <motion.div
              key="usage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Your Data Usage Summary</h4>
                <p className="text-gray-600">
                  Transparency report showing how your data has been used and stored.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-blue-900 mb-2">Platform Interactions</h5>
                  <p className="text-2xl font-bold text-blue-600">{dataUsage.totalInteractions.toLocaleString()}</p>
                  <p className="text-sm text-blue-700">Total conversations with MOD</p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-purple-900 mb-2">Memory Spaces</h5>
                  <p className="text-2xl font-bold text-purple-600">{dataUsage.memorySpacesCreated}</p>
                  <p className="text-sm text-purple-700">Created and managed</p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-green-900 mb-2">Research Contributions</h5>
                  <p className="text-2xl font-bold text-green-600">{dataUsage.researchContributions}</p>
                  <p className="text-sm text-green-700">Anonymous contributions</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-3">Data Storage & Security</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-700 mb-1"><strong>Encryption:</strong> {dataUsage.encryptionStatus}</p>
                    <p className="text-gray-700 mb-1"><strong>Retention Period:</strong> {dataUsage.dataRetentionPeriod}</p>
                    <p className="text-gray-700"><strong>Last Activity:</strong> {new Date(dataUsage.lastActivity).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-700 mb-1"><strong>Backup Locations:</strong></p>
                    <ul className="text-gray-600">
                      {dataUsage.backupLocations.map((location, index) => (
                        <li key={index}>• {location}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Security Settings</h4>
                <p className="text-gray-600">
                  Manage your account security and authentication preferences.
                </p>
              </div>

              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-semibold text-gray-900 mb-2">Two-Factor Authentication</h5>
                  <p className="text-gray-600 mb-3">Add an extra layer of security to your account</p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Enable 2FA
                  </button>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-semibold text-gray-900 mb-2">Session Management</h5>
                  <p className="text-gray-600 mb-3">Manage active sessions and login locations</p>
                  <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                    View Active Sessions
                  </button>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="font-semibold text-gray-900 mb-2">Password Settings</h5>
                  <p className="text-gray-600 mb-3">Change your password or set up password requirements</p>
                  <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                    Change Password
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'export' && (
            <motion.div
              key="export"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Data Export</h4>
                <p className="text-gray-600">
                  Download a copy of all your data. This includes conversations, memory spaces, settings, and more.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-blue-900 font-medium">Data Export Information</p>
                    <p className="text-blue-800 text-sm mt-1">
                      Your data export will be prepared within 24 hours and sent to your registered email address. 
                      The download link will be valid for 7 days for security reasons.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-semibold text-gray-900">What's Included:</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-gray-700 flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Account information and settings
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      All conversations with MOD
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Memory spaces and reconstructions
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-gray-700 flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Health data and integrations
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Privacy settings and consents
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Platform usage analytics
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleDataExport}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <Download className="h-5 w-5 mr-2" />
                Request Data Export
              </button>
            </motion.div>
          )}

          {activeTab === 'deletion' && (
            <motion.div
              key="deletion"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Account Deletion</h4>
                <p className="text-gray-600">
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-red-900 font-medium">Warning: This Action is Permanent</p>
                    <p className="text-red-800 text-sm mt-1">
                      Deleting your account will permanently remove all your data, including conversations, 
                      memory spaces, health integrations, and account settings. This cannot be undone.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-semibold text-gray-900">What Gets Deleted:</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-gray-700 flex items-center">
                      <X className="h-4 w-4 text-red-600 mr-2" />
                      All conversation history
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <X className="h-4 w-4 text-red-600 mr-2" />
                      Memory spaces and reconstructions
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <X className="h-4 w-4 text-red-600 mr-2" />
                      Health data and integrations
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-gray-700 flex items-center">
                      <X className="h-4 w-4 text-red-600 mr-2" />
                      Account settings and preferences
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <X className="h-4 w-4 text-red-600 mr-2" />
                      Family sharing connections
                    </p>
                    <p className="text-gray-700 flex items-center">
                      <X className="h-4 w-4 text-red-600 mr-2" />
                      All personal identifiable data
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Info className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-yellow-900 font-medium">Before You Delete</p>
                    <p className="text-yellow-800 text-sm mt-1">
                      Consider exporting your data first. You might want to keep a copy of your conversations 
                      and memory reconstructions for personal records.
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center"
              >
                <Trash2 className="h-5 w-5 mr-2" />
                Delete My Account
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="h-8 w-8 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Confirm Account Deletion</h3>
                <p className="text-gray-600 mt-2">
                  This will permanently delete your account and all data. This action cannot be undone.
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAccountDeletion}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PrivacySettings;