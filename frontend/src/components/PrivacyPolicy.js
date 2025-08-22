import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Lock, Eye, Database, Heart, Brain, Users, 
  Globe, Smartphone, X, Check, AlertTriangle, FileText
} from 'lucide-react';

const PrivacyPolicy = ({ isOpen, onClose, onAccept, mode = "modal" }) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [hasReadAll, setHasReadAll] = useState(false);

  const sections = {
    overview: {
      title: 'Privacy Overview',
      icon: <Shield className="h-5 w-5" />,
      content: `
        At SynapTECH Research Foundation, your privacy is fundamental to our mission. We understand that neurological health data, memories, and personal information require the highest level of protection and respect.
        
        **Our Commitment:**
        • Your data belongs to you - always
        • Granular control over what you share
        • Transparent data usage policies
        • Industry-leading security measures
        • Compliance with HIPAA, GDPR, and CCPA
        • No selling of personal data - ever
      `
    },
    dataCollection: {
      title: 'Data We Collect',
      icon: <Database className="h-5 w-5" />,
      content: `
        **With Your Explicit Consent, We May Collect:**
        
        **Core Platform Data:**
        • Account information (email, username, preferences)
        • Conversation history with MOD AI assistant
        • Platform usage analytics (anonymized)
        
        **Memory & Cognitive Data (Optional):**
        • Memory reconstruction contributions
        • Cognitive assessment results
        • Therapeutic progress tracking
        • Collaborative memory spaces with family
        
        **Health Integration (Optional):**
        • Apple HealthKit data (with permission)
        • Wearable device metrics (heart rate, activity)
        • Sleep and wellness patterns
        • Medication tracking (if enabled)
        
        **Social Integration (Future - Optional):**
        • Photos and posts from social platforms
        • Contact information for family connections
        • Communication patterns for memory triggers
        
        **Research Data (Optional):**
        • Anonymous contributions to neurological research
        • Clinical trial participation data
        • Outcome measurements and progress metrics
      `
    },
    dataUsage: {
      title: 'How We Use Data',
      icon: <Brain className="h-5 w-5" />,
      content: `
        **Your Data Powers Your Care:**
        
        **Personalized Support:**
        • Customize MOD AI responses to your needs
        • Provide relevant health insights and reminders
        • Suggest memory exercises and cognitive training
        • Connect you with appropriate resources
        
        **Memory Reconstruction:**
        • Help piece together fragmented memories
        • Enable collaborative memory building with loved ones
        • Provide context-aware memory prompts
        • Preserve important life moments
        
        **Research Advancement (Anonymous Only):**
        • Contribute to neurological health breakthroughs
        • Improve therapeutic interventions
        • Develop better memory support technologies
        • Help others with similar conditions
        
        **Platform Improvement:**
        • Enhance user experience and functionality
        • Identify technical issues and improvements
        • Optimize AI assistance capabilities
        • Develop new features based on user needs
      `
    },
    dataSharing: {
      title: 'Data Sharing & Privacy',
      icon: <Users className="h-5 w-5" />,
      content: `
        **Strict Data Protection Standards:**
        
        **We NEVER Share Without Permission:**
        • Your personal data is never sold or rented
        • No marketing partnerships with your data
        • No third-party advertising using your information
        • Research data is always anonymized and aggregated
        
        **Limited Sharing (With Your Consent Only):**
        • Healthcare providers (if you connect accounts)
        • Family members (for collaborative memory spaces)
        • Research institutions (anonymized data only)
        • Emergency contacts (in crisis situations)
        
        **Legal Requirements:**
        • Court orders or legal compliance (rare)
        • Imminent threat to safety (emergency protocols)
        • Regulatory health reporting (anonymized)
        
        **Your Control:**
        • Granular permissions for each data type
        • Revoke consent anytime
        • Download your complete data
        • Request complete deletion
      `
    },
    security: {
      title: 'Security Measures',
      icon: <Lock className="h-5 w-5" />,
      content: `
        **Enterprise-Grade Protection:**
        
        **Data Encryption:**
        • End-to-end encryption for all communications
        • AES-256 encryption for stored data
        • TLS 1.3 for data transmission
        • Encrypted backups with separate keys
        
        **Access Controls:**
        • Multi-factor authentication options
        • Role-based access permissions
        • Regular access audits and reviews
        • Automatic session timeout protections
        
        **Infrastructure Security:**
        • SOC 2 Type II compliant hosting
        • Regular security audits and penetration testing
        • HIPAA-compliant cloud infrastructure
        • Redundant backup systems
        
        **Monitoring & Response:**
        • 24/7 security monitoring
        • Incident response procedures
        • Breach notification within 72 hours
        • Regular security updates and patches
      `
    },
    rights: {
      title: 'Your Privacy Rights',
      icon: <Eye className="h-5 w-5" />,
      content: `
        **Complete Control Over Your Data:**
        
        **Access Rights:**
        • View all data we have about you
        • Download your complete data package
        • See how your data has been used
        • Review all consent preferences
        
        **Control Rights:**
        • Modify privacy settings anytime
        • Granular control over data sharing
        • Pause or resume data collection
        • Update consent for specific features
        
        **Deletion Rights:**
        • Request complete account deletion
        • Selective data removal options
        • Right to be forgotten compliance
        • Secure data destruction verification
        
        **Portability Rights:**
        • Export data in standard formats
        • Transfer data to other platforms
        • Backup your memory reconstructions
        • Share specific data with healthcare providers
        
        **Complaint Rights:**
        • Contact our privacy officer directly
        • File complaints with regulatory authorities
        • Request independent privacy audits
        • Appeal privacy-related decisions
      `
    }
  };

  const handleSectionRead = (sectionKey) => {
    setActiveSection(sectionKey);
    // Check if user has viewed all sections
    const allSections = Object.keys(sections);
    const currentIndex = allSections.indexOf(sectionKey);
    if (currentIndex === allSections.length - 1) {
      setHasReadAll(true);
    }
  };

  const handleAccept = () => {
    if (hasReadAll) {
      onAccept?.();
      onClose();
    }
  };

  if (mode === "page") {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <PolicyContent 
              sections={sections}
              activeSection={activeSection}
              onSectionChange={handleSectionRead}
              hasReadAll={hasReadAll}
              showActions={false}
            />
          </div>
        </div>
      </div>
    );
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
      >
        <PolicyContent 
          sections={sections}
          activeSection={activeSection}
          onSectionChange={handleSectionRead}
          hasReadAll={hasReadAll}
          showActions={true}
          onClose={onClose}
          onAccept={onAccept}
        />
      </motion.div>
    </div>
  );
};

const PolicyContent = ({ sections, activeSection, onSectionChange, hasReadAll, showActions, onClose, onAccept }) => {
  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Privacy Policy</h2>
              <p className="text-blue-100">Your data, your control, your privacy</p>
            </div>
          </div>
          {showActions && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          )}
        </div>
        
        {/* Progress Indicator */}
        <div className="mt-4 flex space-x-2">
          {Object.keys(sections).map((key) => (
            <div
              key={key}
              className={`h-1 flex-1 rounded-full transition-colors ${
                key === activeSection ? 'bg-white' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex h-96 overflow-hidden">
        {/* Sidebar Navigation */}
        <div className="w-1/3 bg-gray-50 border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Privacy Sections</h3>
            <nav className="space-y-1">
              {Object.entries(sections).map(([key, section]) => (
                <button
                  key={key}
                  onClick={() => onSectionChange(key)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                    activeSection === key
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {section.icon}
                  <span className="font-medium">{section.title}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              {sections[activeSection].icon}
              <h3 className="text-xl font-bold text-gray-900">
                {sections[activeSection].title}
              </h3>
            </div>
            
            <div className="prose prose-gray max-w-none">
              {sections[activeSection].content.split('\n\n').map((paragraph, index) => {
                if (paragraph.trim().startsWith('**') && paragraph.trim().endsWith(':**')) {
                  return (
                    <h4 key={index} className="text-lg font-semibold text-gray-900 mt-6 mb-2">
                      {paragraph.replace(/\*\*/g, '').replace(':', '')}
                    </h4>
                  );
                } else if (paragraph.trim().startsWith('**') && paragraph.trim().endsWith('**')) {
                  return (
                    <h5 key={index} className="font-semibold text-gray-800 mt-4 mb-2">
                      {paragraph.replace(/\*\*/g, '')}
                    </h5>
                  );
                } else if (paragraph.trim().startsWith('•')) {
                  const listItems = paragraph.split('•').filter(item => item.trim());
                  return (
                    <ul key={index} className="list-disc list-inside space-y-1 mb-4">
                      {listItems.map((item, i) => (
                        <li key={i} className="text-gray-700">{item.trim()}</li>
                      ))}
                    </ul>
                  );
                } else {
                  return (
                    <p key={index} className="text-gray-700 mb-4 leading-relaxed">
                      {paragraph.trim()}
                    </p>
                  );
                }
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      {showActions && (
        <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {hasReadAll ? (
                <>
                  <Check className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">
                    All sections reviewed
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <span className="text-sm text-amber-600">
                    Please review all sections to continue
                  </span>
                </>
              )}
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onAccept}
                disabled={!hasReadAll}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Accept Privacy Policy
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PrivacyPolicy;