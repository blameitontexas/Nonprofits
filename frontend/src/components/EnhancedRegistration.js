import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mail, Lock, Eye, EyeOff, Check, X, Shield, 
  Heart, Brain, Database, Smartphone, Globe, Users,
  ChevronRight, ChevronLeft, AlertCircle
} from 'lucide-react';
import PrivacyPolicy from './PrivacyPolicy';

const EnhancedRegistration = ({ isOpen, onClose, onRegister }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [consents, setConsents] = useState({
    required: {
      termsOfService: false,
      privacyPolicy: false,
      dataProcessing: false,
      communications: false
    },
    optional: {
      memoryData: false,
      healthIntegration: false,
      socialIntegration: false,
      researchParticipation: false,
      familySharing: false,
      biometricData: false,
      locationData: false,
      thirdPartyIntegration: false
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const steps = [
    { number: 1, title: 'Account Information', icon: <User className="h-5 w-5" /> },
    { number: 2, title: 'Privacy & Consent', icon: <Shield className="h-5 w-5" /> },
    { number: 3, title: 'Data Permissions', icon: <Database className="h-5 w-5" /> },
    { number: 4, title: 'Complete Setup', icon: <Check className="h-5 w-5" /> }
  ];

  const consentCategories = {
    required: {
      title: 'Required Agreements',
      description: 'These agreements are necessary to create your account and use SynapTECH services.',
      items: {
        termsOfService: {
          title: 'Terms of Service',
          description: 'Agree to our terms of service and user agreement',
          icon: <Shield className="h-5 w-5" />
        },
        privacyPolicy: {
          title: 'Privacy Policy',
          description: 'Understand how we collect, use, and protect your data',
          icon: <Eye className="h-5 w-5" />
        },
        dataProcessing: {
          title: 'Data Processing Agreement',
          description: 'Consent to necessary data processing for platform functionality',
          icon: <Database className="h-5 w-5" />
        },
        communications: {
          title: 'Essential Communications',
          description: 'Receive important security and service updates (required)',
          icon: <Mail className="h-5 w-5" />
        }
      }
    },
    optional: {
      title: 'Optional Data Permissions',
      description: 'Choose which additional data types you\'re comfortable sharing. You can change these anytime.',
      items: {
        memoryData: {
          title: 'Memory & Cognitive Data',
          description: 'Allow collection of memory assessments, cognitive training results, and memory reconstruction data',
          icon: <Brain className="h-5 w-5" />,
          benefits: 'Enables personalized memory support and AI-powered memory reconstruction'
        },
        healthIntegration: {
          title: 'Health Data Integration',
          description: 'Connect with Apple HealthKit, wearables, and other health platforms',
          icon: <Heart className="h-5 w-5" />,
          benefits: 'Provides holistic health insights and correlates physical health with cognitive wellness'
        },
        socialIntegration: {
          title: 'Social Media Integration (Future)',
          description: 'Import photos, posts, and memories from social platforms like Facebook and Instagram',
          icon: <Globe className="h-5 w-5" />,
          benefits: 'Helps reconstruct memories using your existing digital footprint'
        },
        researchParticipation: {
          title: 'Anonymous Research Participation',
          description: 'Contribute anonymized data to neurological health research',
          icon: <Users className="h-5 w-5" />,
          benefits: 'Help advance neurological health treatments while maintaining complete anonymity'
        },
        familySharing: {
          title: 'Family & Caregiver Collaboration',
          description: 'Allow family members and caregivers to contribute to your memory spaces',
          icon: <Users className="h-5 w-5" />,
          benefits: 'Enables collaborative memory reconstruction with loved ones'
        },
        biometricData: {
          title: 'Biometric & Sensor Data',
          description: 'Collect data from fitness trackers, sleep monitors, and other sensors',
          icon: <Smartphone className="h-5 w-5" />,
          benefits: 'Provides insights into how physical wellness affects cognitive health'
        },
        locationData: {
          title: 'Location-Based Memory Triggers',
          description: 'Use location data to provide context-aware memory prompts and triggers',
          icon: <Globe className="h-5 w-5" />,
          benefits: 'Helps trigger memories based on places you visit'
        },
        thirdPartyIntegration: {
          title: 'Third-Party Healthcare Integration',
          description: 'Connect with healthcare providers, EHR systems, and medical devices',
          icon: <Heart className="h-5 w-5" />,
          benefits: 'Seamless integration with your existing healthcare ecosystem'
        }
      }
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.email) newErrors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
      
      if (!formData.username) newErrors.username = 'Username is required';
      else if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters';
      
      if (!formData.password) newErrors.password = 'Password is required';
      else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
      
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    } else if (step === 2) {
      const requiredConsents = Object.keys(consents.required);
      const missingConsents = requiredConsents.filter(key => !consents.required[key]);
      
      if (missingConsents.length > 0) {
        newErrors.consents = 'All required agreements must be accepted';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleConsentChange = (category, key, checked) => {
    setConsents(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: checked
      }
    }));
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;
    
    setLoading(true);
    try {
      const registrationData = {
        ...formData,
        consents,
        privacyAccepted: true,
        registrationDate: new Date().toISOString()
      };
      
      await onRegister(registrationData);
      setCurrentStep(4);
    } catch (error) {
      setErrors({ submit: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Join SynapTECH</h2>
                <p className="text-blue-100">Create your account with privacy controls</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            {/* Progress Steps */}
            <div className="mt-6 flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                  <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
                    currentStep >= step.number ? 'bg-white/20 text-white' : 'text-blue-200'
                  }`}>
                    {step.icon}
                    <span className="font-medium text-sm">{step.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <ChevronRight className="h-4 w-4 mx-2 text-blue-200" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-96">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Account Information</h3>
                    <p className="text-gray-600">Create your secure SynapTECH account</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                          errors.email ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="your@email.com"
                      />
                      {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Username *
                      </label>
                      <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => setFormData({...formData, username: e.target.value})}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                          errors.username ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Choose a username"
                      />
                      {errors.username && <p className="text-red-600 text-sm mt-1">{errors.username}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          className={`w-full p-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                            errors.password ? 'border-red-300' : 'border-gray-300'
                          }`}
                          placeholder="Create a strong password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                          errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Confirm your password"
                      />
                      {errors.confirmPassword && <p className="text-red-600 text-sm mt-1">{errors.confirmPassword}</p>}
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Privacy & Required Consents</h3>
                    <p className="text-gray-600">Review and accept our privacy policy and required agreements</p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900 flex items-center">
                      <Shield className="h-5 w-5 mr-2 text-blue-600" />
                      {consentCategories.required.title}
                    </h4>
                    <p className="text-sm text-gray-600">{consentCategories.required.description}</p>
                    
                    {Object.entries(consentCategories.required.items).map(([key, item]) => (
                      <div key={key} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                        <input
                          type="checkbox"
                          id={`required-${key}`}
                          checked={consents.required[key]}
                          onChange={(e) => handleConsentChange('required', key, e.target.checked)}
                          className="mt-1 h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            {item.icon}
                            <label htmlFor={`required-${key}`} className="font-medium text-gray-900 cursor-pointer">
                              {item.title}
                            </label>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          {key === 'privacyPolicy' && (
                            <button
                              onClick={() => setShowPrivacyPolicy(true)}
                              className="text-blue-600 hover:text-blue-800 text-sm mt-2 underline"
                            >
                              Read Full Privacy Policy →
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {errors.consents && (
                      <div className="flex items-center space-x-2 text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{errors.consents}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Data Permissions</h3>
                    <p className="text-gray-600">Choose what data you're comfortable sharing - you can change these anytime</p>
                  </div>

                  <div className="space-y-6">
                    <h4 className="font-semibold text-gray-900 flex items-center">
                      <Database className="h-5 w-5 mr-2 text-green-600" />
                      {consentCategories.optional.title}
                    </h4>
                    <p className="text-sm text-gray-600">{consentCategories.optional.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(consentCategories.optional.items).map(([key, item]) => (
                        <div key={key} className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                          <div className="flex items-start space-x-3">
                            <input
                              type="checkbox"
                              id={`optional-${key}`}
                              checked={consents.optional[key]}
                              onChange={(e) => handleConsentChange('optional', key, e.target.checked)}
                              className="mt-1 h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                {item.icon}
                                <label htmlFor={`optional-${key}`} className="font-medium text-gray-900 cursor-pointer">
                                  {item.title}
                                </label>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                              {item.benefits && (
                                <p className="text-sm text-green-700 mt-2 italic">
                                  💡 {item.benefits}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-6"
                >
                  <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                    <Check className="h-10 w-10 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome to SynapTECH!</h3>
                    <p className="text-gray-600">
                      Your account has been created successfully. You can now access all SynapTECH features 
                      while maintaining full control over your privacy settings.
                    </p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">What's Next?</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Start conversations with MOD, your AI health assistant</li>
                      <li>• Explore memory reconstruction features</li>
                      <li>• Connect with family members for collaborative memories</li>
                      <li>• Adjust your privacy settings anytime in your dashboard</li>
                    </ul>
                  </div>
                  <button
                    onClick={onClose}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Get Started
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          {currentStep < 4 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              <div className="flex justify-between">
                <button
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="flex items-center px-4 py-2 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back
                </button>
                
                {currentStep < 3 ? (
                  <button
                    onClick={handleNext}
                    className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </button>
                )}
              </div>
              
              {errors.submit && (
                <div className="mt-3 flex items-center space-x-2 text-red-600 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.submit}</span>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Privacy Policy Modal */}
      <PrivacyPolicy
        isOpen={showPrivacyPolicy}
        onClose={() => setShowPrivacyPolicy(false)}
        onAccept={() => {
          setShowPrivacyPolicy(false);
          handleConsentChange('required', 'privacyPolicy', true);
        }}
        mode="modal"
      />
    </>
  );
};

export default EnhancedRegistration;