import React, { useState, useEffect, useRef } from 'react';
import careerAdvisorService from '../services/careerAdvisorService';
import { Send, Sparkles, MessageCircle, Bot, User, Loader2, Lightbulb } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CareerAdvisorPage = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const messagesEndRef = useRef(null);
  const [conversationHistory, setConversationHistory] = useState([]);

  useEffect(() => {
    // Add welcome message
    setMessages([{
      type: 'ai',
      content: "Hi! I'm your AI Career Advisor. I'm here to help you with career planning, resume tips, interview prep, job search strategies, and more. What can I help you with today?",
      timestamp: new Date()
    }]);

    // Load suggested questions
    loadSuggestions();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadSuggestions = async () => {
    try {
      const response = await careerAdvisorService.getSuggestedQuestions();
      if (response.success) {
        setSuggestions(response.suggestions);
      }
    } catch (error) {
      console.error('Error loading suggestions:', error);
    }
  };

  const sendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    // Add user message
    const userMessage = {
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await careerAdvisorService.getCareerAdvice(message, conversationHistory);

      if (response.success) {
        const aiMessage = {
          type: 'ai',
          content: response.response,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, aiMessage]);
        setConversationHistory(response.conversationHistory);
      }
    } catch (error) {
      console.error('Error getting advice:', error);
      toast.error('Failed to get response. Please try again.');
      
      const errorMessage = {
        type: 'ai',
        content: "I apologize, but I encountered an error. Please try asking your question again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
    sendMessage(suggestion);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <Bot className="w-12 h-12 text-purple-600" />
            <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3">
            AI Career Advisor
          </h1>
          <p className="text-gray-600 text-lg">24/7 personalized career guidance powered by AI</p>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Messages Area */}
          <div className="h-[500px] overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-white to-purple-50/20">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  message.type === 'user' 
                    ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                    : 'bg-gradient-to-br from-purple-600 to-blue-600'
                }`}>
                  {message.type === 'user' ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-white" />
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`flex-1 max-w-[80%] ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block p-4 rounded-2xl ${
                    message.type === 'user'
                      ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white'
                      : 'bg-white border border-gray-200 text-gray-800 shadow-md'
                  }`}>
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  </div>
                  <p className={`text-xs text-gray-500 mt-1 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="inline-block p-4 rounded-2xl bg-white border border-gray-200 shadow-md">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                      <span className="text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length === 1 && suggestions.length > 0 && (
            <div className="px-6 py-4 bg-purple-50/50 border-t border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-yellow-600" />
                <span className="text-sm font-semibold text-gray-700">Suggested Questions:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestions.slice(0, 4).map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-4 py-2 bg-white text-sm text-gray-700 rounded-full hover:bg-purple-100 hover:text-purple-700 transition-all shadow-sm border border-gray-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-6 bg-white border-t border-gray-200">
            <div className="flex gap-3">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your career..."
                className="flex-1 p-4 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                rows="2"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-semibold shadow-lg"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="bg-white rounded-xl p-4 shadow-lg">
            <MessageCircle className="w-8 h-8 text-purple-600 mb-2" />
            <h3 className="font-semibold text-gray-800 mb-1">24/7 Availability</h3>
            <p className="text-sm text-gray-600">Get career advice anytime, anywhere</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-blue-600 mb-2" />
            <h3 className="font-semibold text-gray-800 mb-1">Personalized Advice</h3>
            <p className="text-sm text-gray-600">Tailored to your profile and goals</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg">
            <Bot className="w-8 h-8 text-indigo-600 mb-2" />
            <h3 className="font-semibold text-gray-800 mb-1">AI-Powered</h3>
            <p className="text-sm text-gray-600">Advanced AI with career expertise</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerAdvisorPage;
