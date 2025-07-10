import React from 'react';
import { Brain, Heart, Users, Database, Coins, Shield, Zap, Globe, BarChart3 } from 'lucide-react';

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

export default FeaturesSection;