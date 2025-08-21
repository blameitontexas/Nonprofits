import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import axios from 'axios';
import { MessageCircle, Send, Clock, Brain, User, Bot, Loader } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ConversationMemory = ({ userId, className = "", userRole = "user", currentPage = "dashboard", dashboardData = null }) => {
  const [conversations, setConversations] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (userId) {
      fetchConversationHistory();
      // Generate session ID for new conversations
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
      // Sort conversations by timestamp to ensure proper order (oldest first)
      const sortedConversations = (response.data.conversations || []).sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );
      setConversations(sortedConversations);
    } catch (error) {
      console.error('Failed to fetch conversation history:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || loading) return;

    setLoading(true);
    const message = newMessage.trim();
    setNewMessage('');

    try {
      const response = await axios.post(`${API}/llm/chat?user_id=${userId}`, {
        message: message,
        provider: "openai",
        model: "gpt-4o",
        session_id: sessionId,
        system_message: "You are MOD, the central AI for SynapTECH Research Foundation. You help with neurological health, memory reconstruction, and provide compassionate, evidence-based support. Always be empathetic and professional."
      });

      // Refresh conversation history to show new messages
      await fetchConversationHistory();
    } catch (error) {
      console.error('Failed to send message:', error);
      // Add error message to conversations
      const errorMessage = {
        id: `error_${Date.now()}`,
        message_role: 'system',
        message_content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
        llm_provider: 'system'
      };
      setConversations(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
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
        return 'conversation-bubble user';
      case 'assistant':
        return 'conversation-bubble assistant';
      case 'system':
        return 'conversation-bubble system';
      default:
        return 'conversation-bubble assistant';
    }
  };

  return (
    <div className={`conversation-memory ${className}`}>
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">MOD - AI Assistant</h3>
              <p className="text-blue-100 text-sm">Your neurological health companion</p>
            </div>
          </div>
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
                <p className="text-lg font-medium">Start a conversation with MOD</p>
                <p className="text-sm mt-2">I'm here to help with neurological health questions and memory support.</p>
              </motion.div>
            ) : (
              conversations.map((conv, index) => (
                <motion.div
                  key={conv.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={getMessageBubbleClass(conv.message_role)}
                >
                  <div className="flex items-start space-x-2">
                    <div className="flex-shrink-0 mt-1">
                      {getMessageIcon(conv.message_role)}
                    </div>
                    <div className="flex-1">
                      <div className="message-content">
                        {conv.message_content}
                      </div>
                      <div className="timestamp flex items-center space-x-2 mt-2">
                        <Clock className="h-3 w-3" />
                        <span>{format(new Date(conv.timestamp), 'MMM dd, yyyy HH:mm')}</span>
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
              className="conversation-bubble assistant"
            >
              <div className="flex items-center space-x-3">
                <Loader className="h-4 w-4 animate-spin" />
                <span>MOD is thinking...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="p-4 bg-white border-t border-gray-200">
          <form onSubmit={sendMessage} className="flex space-x-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Ask MOD about neurological health, memory, or any concerns..."
              className="flex-1 modern-input"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !newMessage.trim()}
              className="btn-primary px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </form>
          
          <div className="mt-3 text-xs text-gray-500 text-center">
            <span>💬 All conversations are saved to your memory for continuity of care</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationMemory;