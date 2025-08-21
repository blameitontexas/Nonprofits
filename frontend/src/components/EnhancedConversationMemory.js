import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import axios from 'axios';
import { 
  MessageCircle, Send, Clock, Brain, User, Bot, Loader, 
  Camera, Mic, Upload, Image, FileText, Video, Settings,
  Database, Users, BarChart3, DollarSign, Shield
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EnhancedConversationMemory = ({ 
  userId, 
  className = "", 
  userRole = "user", 
  currentPage = "dashboard", 
  dashboardData = null,
  onDashboardAction = null 
}) => {
  const [conversations, setConversations] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (userId) {
      fetchConversationHistory();
      setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [conversations]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversationHistory = async () => {
    try {
      const response = await axios.get(`${API}/llm/conversation-history/${userId}?limit=50`);
      // Sort conversations by timestamp (oldest first) to show proper chat order
      const sortedConversations = (response.data.conversations || []).sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );
      setConversations(sortedConversations);
    } catch (error) {
      console.error('Failed to fetch conversation history:', error);
    }
  };

  const buildContextualSystemMessage = () => {
    let context = `You are MOD, the central AI for SynapTECH Research Foundation. You are currently assisting ${userRole === 'admin' ? 'an administrator' : 'a user'} on the ${currentPage} page.

IMPORTANT CONTEXT:
- Current user role: ${userRole}
- Current page: ${currentPage}
- Platform: SynapTECH Research Foundation (neurological health and memory support)
- Your capabilities: Multi-LLM integration (you have access to GPT-5, Claude 4, Gemini 2.5), conversation memory, health data analysis, memory reconstruction support

`;

    if (userRole === 'admin') {
      context += `
ADMIN CAPABILITIES - You can help with:
- Dashboard management and analytics interpretation
- User management and platform oversight  
- Website settings and configuration guidance
- Financial transparency and donation management
- Research data analysis and insights
- Memory space moderation and enhancement
- Health data privacy and compliance oversight
- 501c3 compliance monitoring

`;
    }

    if (dashboardData) {
      context += `
CURRENT DASHBOARD DATA:
- Total Donations: $${dashboardData.total_donations || 0}
- Active Users: ${dashboardData.user_count || 0}
- Memory Spaces: ${dashboardData.memory_spaces || 0}
- Health Data Points: ${dashboardData.health_data_points || 0}
- Recent Activities: ${dashboardData.recent_activities?.length || 0} recent items

`;
    }

    context += `
PLATFORM FEATURES YOU CAN HELP WITH:
- Memory reconstruction and collaborative memory building
- Health data tracking and insights
- Cognitive training and therapeutic support
- Family and caregiver coordination
- Research participation guidance
- Donation and funding questions
- Technical platform assistance

Always be empathetic, professional, and focus on neurological health support. Proactively offer relevant assistance based on the user's context.`;

    return context;
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFile) || loading) return;

    setLoading(true);
    let message = newMessage.trim();
    const hasFile = selectedFile !== null;

    // Handle file uploads
    if (hasFile) {
      message += ` [User uploaded: ${selectedFile.name} (${selectedFile.type})]`;
    }

    setNewMessage('');
    setSelectedFile(null);

    try {
      const contextualSystemMessage = buildContextualSystemMessage();

      const response = await axios.post(`${API}/llm/chat?user_id=${userId}`, {
        message: message,
        provider: "openai",
        model: "gpt-4o",
        session_id: sessionId,
        system_message: contextualSystemMessage
      });

      // If admin made a request for dashboard actions, trigger callback
      if (userRole === 'admin' && onDashboardAction && 
          (message.toLowerCase().includes('show') || 
           message.toLowerCase().includes('display') || 
           message.toLowerCase().includes('update'))) {
        onDashboardAction('refresh');
      }

      // Refresh conversation history to show new messages
      await fetchConversationHistory();
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = {
        id: `error_${Date.now()}`,
        message_role: 'system',
        message_content: 'I apologize, but I encountered a technical issue. Please try again or contact support if the problem persists.',
        timestamp: new Date().toISOString(),
        llm_provider: 'system'
      };
      setConversations(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const file = new File([blob], `voice_memo_${Date.now()}.wav`, { type: 'audio/wav' });
        setSelectedFile(file);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const getMessageIcon = (role) => {
    switch (role) {
      case 'user':
        return <User className="h-4 w-4" />;
      case 'assistant':
        return <Brain className="h-4 w-4" />;
      case 'system':
        return <Bot className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const getMessageBubbleClass = (role) => {
    switch (role) {
      case 'user':
        return 'max-w-md p-4 rounded-2xl shadow-sm mb-4 bg-blue-500 text-white ml-auto rounded-br-md';
      case 'assistant':
        return 'max-w-md p-4 rounded-2xl shadow-sm mb-4 bg-white border border-gray-200 mr-auto rounded-bl-md';
      case 'system':
        return 'max-w-md p-4 rounded-2xl shadow-sm mb-4 bg-yellow-50 border border-yellow-200 text-yellow-800 mx-auto text-center';
      default:
        return 'max-w-md p-4 rounded-2xl shadow-sm mb-4 bg-white border border-gray-200 mr-auto rounded-bl-md';
    }
  };

  return (
    <div className={`enhanced-conversation-memory ${className}`}>
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Enhanced Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">MOD - AI Assistant</h3>
                <p className="text-blue-100 text-sm">
                  {userRole === 'admin' ? 'Admin Dashboard Assistant' : 'Your neurological health companion'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-xs">
              <div className="bg-white/20 px-2 py-1 rounded">
                {userRole} mode
              </div>
              <div className="bg-white/20 px-2 py-1 rounded">
                {currentPage}
              </div>
            </div>
          </div>

          {/* Admin Quick Actions */}
          {userRole === 'admin' && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button 
                onClick={() => setNewMessage('Show me current dashboard statistics and recent platform activity')}
                className="bg-white/20 hover:bg-white/30 text-xs px-3 py-1 rounded-full transition-colors"
              >
                <BarChart3 className="h-3 w-3 inline mr-1" />
                Dashboard Stats
              </button>
              <button 
                onClick={() => setNewMessage('Help me manage users and review recent registrations')}
                className="bg-white/20 hover:bg-white/30 text-xs px-3 py-1 rounded-full transition-colors"
              >
                <Users className="h-3 w-3 inline mr-1" />
                User Management
              </button>
              <button 
                onClick={() => setNewMessage('Review donation analytics and financial transparency metrics')}
                className="bg-white/20 hover:bg-white/30 text-xs px-3 py-1 rounded-full transition-colors"
              >
                <DollarSign className="h-3 w-3 inline mr-1" />
                Donations
              </button>
              <button 
                onClick={() => setNewMessage('Check platform security and compliance status')}
                className="bg-white/20 hover:bg-white/30 text-xs px-3 py-1 rounded-full transition-colors"
              >
                <Shield className="h-3 w-3 inline mr-1" />
                Security
              </button>
            </div>
          )}
        </div>

        {/* Conversation History */}
        <div className="h-96 overflow-y-auto p-4 bg-gray-50">
          <AnimatePresence initial={false}>
            {conversations.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-gray-500 mt-8"
              >
                <Brain className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium">
                  {userRole === 'admin' ? 'Admin Console Ready' : 'Start a conversation with MOD'}
                </p>
                <p className="text-sm mt-2">
                  {userRole === 'admin' 
                    ? 'I can help you manage the platform, analyze data, and assist with administrative tasks.'
                    : 'I\'m here to help with neurological health questions and memory support.'
                  }
                </p>
              </motion.div>
            ) : (
              conversations.map((conv, index) => (
                <motion.div
                  key={conv.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={getMessageBubbleClass(conv.message_role)}
                >
                  <div className="flex items-start space-x-2">
                    <div className="flex-shrink-0 mt-1">
                      {getMessageIcon(conv.message_role)}
                    </div>
                    <div className="flex-1">
                      <div className="message-content whitespace-pre-wrap">
                        {conv.message_content}
                      </div>
                      <div className="timestamp flex items-center space-x-2 mt-2 opacity-70">
                        <Clock className="h-3 w-3" />
                        <span className="text-xs">
                          {format(new Date(conv.timestamp), 'MMM dd, yyyy HH:mm')}
                        </span>
                        {conv.llm_provider && conv.llm_provider !== 'system' && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            {conv.llm_provider} {conv.llm_model}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-md p-4 rounded-2xl shadow-sm mb-4 bg-white border border-gray-200 mr-auto rounded-bl-md"
            >
              <div className="flex items-center space-x-3">
                <Loader className="h-4 w-4 animate-spin" />
                <span>MOD is analyzing and responding...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Enhanced Message Input with Multi-modal Support */}
        <div className="p-4 bg-white border-t border-gray-200">
          {selectedFile && (
            <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {selectedFile.type.startsWith('image/') ? <Image className="h-4 w-4" /> :
                 selectedFile.type.startsWith('audio/') ? <Mic className="h-4 w-4" /> :
                 selectedFile.type.startsWith('video/') ? <Video className="h-4 w-4" /> :
                 <FileText className="h-4 w-4" />}
                <span className="text-sm text-blue-800">{selectedFile.name}</span>
              </div>
              <button
                onClick={() => setSelectedFile(null)}
                className="text-blue-600 hover:text-blue-800"
              >
                ×
              </button>
            </div>
          )}

          <form onSubmit={sendMessage} className="space-y-3">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={
                  userRole === 'admin' 
                    ? "Ask MOD about dashboard management, user analytics, platform settings..."
                    : "Ask MOD about neurological health, memory, or any concerns..."
                }
                className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || (!newMessage.trim() && !selectedFile)}
                className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <Loader className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Multi-modal Input Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* File Upload */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Upload file"
                >
                  <Upload className="h-5 w-5" />
                </button>

                {/* Voice Recording */}
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`p-2 rounded-lg transition-colors ${
                    isRecording 
                      ? 'text-red-600 bg-red-50 animate-pulse' 
                      : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                  }`}
                  title={isRecording ? "Stop recording" : "Start voice recording"}
                >
                  <Mic className="h-5 w-5" />
                </button>

                {/* Camera (placeholder for future implementation) */}
                <button
                  type="button"
                  className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Camera capture (coming soon)"
                  disabled
                >
                  <Camera className="h-5 w-5" />
                </button>
              </div>

              <div className="text-xs text-gray-500">
                💬 Multi-LLM • 🧠 Memory Enabled • {userRole === 'admin' ? '⚡ Admin Mode' : '🤝 Support Mode'}
              </div>
            </div>
          </form>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.txt"
            className="hidden"
          />
          
          <div className="mt-3 text-xs text-gray-500 text-center">
            <span>🔒 All conversations are encrypted and saved to your secure memory vault for continuity of care</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedConversationMemory;