import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import axios from 'axios';
import { 
  MessageCircle, Send, Clock, Brain, User, Bot, Loader, 
  Camera, Mic, Upload, Image, FileText, Video, X, Minimize2, Maximize2
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FloatingMOD = ({ user = null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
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
    // Initialize session for both logged in and anonymous users
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    
    // If user is logged in, fetch conversation history
    if (user?.id) {
      fetchConversationHistory();
    }
  }, [user]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [conversations, isOpen, isMinimized]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversationHistory = async () => {
    if (!user?.id) return;
    
    try {
      const response = await axios.get(`${API}/llm/conversation-history/${user.id}?limit=20`);
      const sortedConversations = (response.data.conversations || []).sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );
      setConversations(sortedConversations);
    } catch (error) {
      console.error('Failed to fetch conversation history:', error);
    }
  };

  const buildContextualSystemMessage = () => {
    const currentPath = window.location.pathname;
    const isLoggedIn = user !== null;
    const userRole = user?.role || 'anonymous';
    
    let context = `You are MOD, the central AI for SynapTECH Research Foundation. 

IMPORTANT CONTEXT:
- User status: ${isLoggedIn ? `Logged in as ${userRole}` : 'Anonymous visitor'}
- Current page: ${currentPath}
- Platform: SynapTECH Research Foundation (neurological health and memory support)
- Your capabilities: Multi-LLM integration, conversation support, health guidance

INTERACTION GUIDELINES:
${isLoggedIn ? `
- Full memory and personalization features available
- Can access user's conversation history and preferences
- Provide comprehensive neurological health support
` : `
- Limited to general information and support
- Cannot access personal data or memories
- Encourage registration for full memory features
- Focus on general neurological health education
`}

PLATFORM FEATURES YOU CAN HELP WITH:
- General neurological health information
- Memory wellness tips and strategies
- Platform navigation and feature explanations
- Research participation guidance
- Donation and funding questions
${isLoggedIn ? `
- Personal memory reconstruction and tracking
- Health data insights and recommendations
- Collaborative memory building with family
- Therapeutic exercise guidance
` : ''}

Always be empathetic, professional, and focus on neurological health support. ${!isLoggedIn ? 'Gently encourage registration when appropriate to unlock full memory features.' : ''}`;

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

    // Add user message to local state immediately for better UX
    const userMessage = {
      id: `user_${Date.now()}`,
      message_role: 'user',
      message_content: message,
      timestamp: new Date().toISOString(),
      llm_provider: 'user'
    };
    setConversations(prev => [...prev, userMessage]);

    setNewMessage('');
    setSelectedFile(null);

    try {
      const contextualSystemMessage = buildContextualSystemMessage();
      const userId = user?.id || 'anonymous';

      const response = await axios.post(`${API}/llm/chat?user_id=${userId}`, {
        message: message,
        provider: "openai",
        model: "gpt-4o",
        session_id: sessionId,
        system_message: contextualSystemMessage
      });

      // Add assistant response to local state
      const assistantMessage = {
        id: `assistant_${Date.now()}`,
        message_role: 'assistant',
        message_content: response.data.response,
        timestamp: new Date().toISOString(),
        llm_provider: response.data.provider || 'openai',
        llm_model: response.data.model || 'gpt-4o'
      };
      setConversations(prev => [...prev, assistantMessage]);

      // If user is logged in, refresh conversation history to sync with backend
      if (user?.id) {
        await fetchConversationHistory();
      }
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
        return 'max-w-xs p-3 rounded-2xl shadow-sm mb-3 bg-blue-500 text-white ml-auto rounded-br-md';
      case 'assistant':
        return 'max-w-xs p-3 rounded-2xl shadow-sm mb-3 bg-white border border-gray-200 mr-auto rounded-bl-md';
      case 'system':
        return 'max-w-xs p-3 rounded-2xl shadow-sm mb-3 bg-yellow-50 border border-yellow-200 text-yellow-800 mx-auto text-center';
      default:
        return 'max-w-xs p-3 rounded-2xl shadow-sm mb-3 bg-white border border-gray-200 mr-auto rounded-bl-md';
    }
  };

  return (
    <>
      {/* Floating Chat Toggle Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300"
        >
          <Brain className="h-6 w-6" />
          <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center animate-pulse">
            MOD
          </div>
        </motion.button>
      )}

      {/* Floating Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 100, y: 100 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 100, y: 100 }}
            className="fixed bottom-6 right-6 z-50 bg-white rounded-2xl shadow-2xl border border-gray-200 w-96 max-w-[90vw]"
            style={{ height: isMinimized ? 'auto' : '32rem' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Brain className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">MOD Assistant</h3>
                    <p className="text-blue-100 text-xs">
                      {user ? `Welcome back, ${user.username}` : 'Hello! I\'m here to help'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                  >
                    {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Chat Content */}
            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="h-64 overflow-y-auto p-4 bg-gray-50">
                  {!user && conversations.length === 0 && (
                    <div className="text-center text-gray-500 mt-8">
                      <Brain className="h-10 w-10 mx-auto mb-3 text-gray-400" />
                      <p className="text-sm font-medium">Hi! I'm MOD</p>
                      <p className="text-xs mt-1">
                        I can help with neurological health questions. 
                        <span className="text-blue-600 cursor-pointer hover:underline ml-1">
                          Sign in for full memory features!
                        </span>
                      </p>
                    </div>
                  )}

                  {user && conversations.length === 0 && (
                    <div className="text-center text-gray-500 mt-8">
                      <Brain className="h-10 w-10 mx-auto mb-3 text-gray-400" />
                      <p className="text-sm font-medium">Welcome back!</p>
                      <p className="text-xs mt-1">
                        Ready to help with memory support and health guidance.
                      </p>
                    </div>
                  )}

                  <AnimatePresence initial={false}>
                    {conversations.map((conv, index) => (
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
                            <div className="text-sm whitespace-pre-wrap">
                              {conv.message_content}
                            </div>
                            <div className="flex items-center space-x-2 mt-1 opacity-60">
                              <Clock className="h-3 w-3" />
                              <span className="text-xs">
                                {format(new Date(conv.timestamp), 'HH:mm')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {loading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="max-w-xs p-3 rounded-2xl shadow-sm mb-3 bg-white border border-gray-200 mr-auto rounded-bl-md"
                    >
                      <div className="flex items-center space-x-3">
                        <Loader className="h-4 w-4 animate-spin" />
                        <span className="text-sm">Thinking...</span>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-3 bg-white border-t border-gray-200 rounded-b-2xl">
                  {selectedFile && (
                    <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-xs text-blue-800 truncate">{selectedFile.name}</span>
                      </div>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  <form onSubmit={sendMessage} className="space-y-2">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={user ? "Ask MOD anything..." : "Ask about neurological health..."}
                        className="flex-1 p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        disabled={loading}
                      />
                      <button
                        type="submit"
                        disabled={loading || (!newMessage.trim() && !selectedFile)}
                        className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                      >
                        {loading ? <Loader className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="p-1 text-gray-500 hover:text-blue-600 rounded"
                          title="Upload file"
                        >
                          <Upload className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={isRecording ? stopRecording : startRecording}
                          className={`p-1 rounded ${
                            isRecording 
                              ? 'text-red-600 animate-pulse' 
                              : 'text-gray-500 hover:text-red-600'
                          }`}
                          title={isRecording ? "Stop recording" : "Voice recording"}
                        >
                          <Mic className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="text-xs text-gray-500">
                        {user ? '🧠 Memory Enabled' : '💡 General Support'}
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
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingMOD;