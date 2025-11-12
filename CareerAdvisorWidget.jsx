import React, { useState, useEffect, useRef } from 'react';
import careerAdvisorService from '../services/careerAdvisorService';
import { Send, Bot, User, Loader2, Lightbulb, X, Minimize2, MessageCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '@/services/auth';
import DOMPurify from 'dompurify';

const CareerAdvisorWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const messagesEndRef = useRef(null);

  // Check authentication status
  const checkAuth = () => {
    const currentUser = authService.getCurrentUser();
    const isAllowed = currentUser && (currentUser.role === 'student' || currentUser.role === 'employee');
    setIsAuthenticated(isAllowed);
    return isAllowed;
  };

  // Check auth on mount and listen for storage changes
  useEffect(() => {
    checkAuth();

    // Listen for storage changes (logout/login in same tab)
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'token' || e.key === null) {
        checkAuth();
      }
    };

    // Listen for custom auth events
    const handleAuthChange = () => {
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authChange', handleAuthChange);

    // Check auth periodically in case of logout
    const interval = setInterval(checkAuth, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChange', handleAuthChange);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Check if user is logged in
      const token = localStorage.getItem('token');
      if (!token) {
        setMessages([{
          type: 'ai',
          content: "⚠️ Please log in to use the AI Career Advisor. Redirecting you to the login page...",
          timestamp: new Date()
        }]);
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
        return;
      }
      
      // Add welcome message
      setMessages([{
        type: 'ai',
        content: "Hi! 👋 I'm your AI Career Advisor. I can help you with career planning, resume tips, interview prep, job search strategies, and more. What can I help you with today?",
        timestamp: new Date()
      }]);
      loadSuggestions();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setHasNewMessage(false);
    }
  }, [isOpen]);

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

      console.log('API Response:', response);

      if (response && response.success && response.response) {
        const aiMessage = {
          type: 'ai',
          content: response.response,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, aiMessage]);
        setConversationHistory(response.conversationHistory || []);
        
        if (!isOpen) {
          setHasNewMessage(true);
        }
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error getting advice:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      let errorText = "Sorry, I'm having trouble connecting right now. ";
      
      if (error.response?.status === 401) {
        errorText = "Your session has expired. Please refresh the page and log in again.";
        toast.error(errorText, { duration: 6000 });
        
        // Optionally redirect to login after a delay
        setTimeout(() => {
          if (!localStorage.getItem('token')) {
            window.location.href = '/';
          }
        }, 3000);
      } else if (error.response?.status === 500) {
        errorText += "The server is having issues. Please try again in a moment.";
        toast.error(errorText);
      } else if (!navigator.onLine) {
        errorText += "Please check your internet connection.";
        toast.error(errorText);
      } else {
        errorText += "Please try again. If the problem persists, the server may be starting up.";
        toast.error(errorText);
      }
      
      const errorMessage = {
        type: 'ai',
        content: errorText,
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

  // Enhanced markdown renderer for chat messages with XSS protection
  const renderMarkdown = (text) => {
    if (!text) return '';
    
    // Split by lines to handle different markdown elements
    const lines = text.split('\n');
    const elements = [];
    
    lines.forEach((line, index) => {
      let processedLine = line;
      
      // Convert **bold** to <strong>
      processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>');
      
      // Convert *italic* to <em>
      processedLine = processedLine.replace(/(?<!\*)\*(?!\*)([^*]+)\*(?!\*)/g, '<em class="italic">$1</em>');
      
      // SECURITY: Sanitize content before rendering with dangerouslySetInnerHTML
      const sanitize = (html) => DOMPurify.sanitize(html, { 
        ALLOWED_TAGS: ['strong', 'em', 'b', 'i', 'u', 'span'],
        ALLOWED_ATTR: ['class']
      });
      
      // Handle headings
      if (processedLine.match(/^###\s/)) {
        const content = processedLine.replace(/^###\s/, '');
        elements.push(
          <h3 key={index} className="font-bold text-base text-gray-900 mt-3 mb-2" dangerouslySetInnerHTML={{ __html: sanitize(content) }} />
        );
      } else if (processedLine.match(/^##\s/)) {
        const content = processedLine.replace(/^##\s/, '');
        elements.push(
          <h2 key={index} className="font-bold text-lg text-gray-900 mt-3 mb-2" dangerouslySetInnerHTML={{ __html: sanitize(content) }} />
        );
      } else if (processedLine.match(/^#\s/)) {
        const content = processedLine.replace(/^#\s/, '');
        elements.push(
          <h1 key={index} className="font-bold text-xl text-gray-900 mt-3 mb-2" dangerouslySetInnerHTML={{ __html: sanitize(content) }} />
        );
      }
      // Handle numbered lists
      else if (processedLine.match(/^\d+\.\s/)) {
        const number = processedLine.match(/^\d+/)[0];
        const content = processedLine.replace(/^\d+\.\s/, '');
        elements.push(
          <div key={index} className="flex gap-2 mb-2 items-start">
            <span className="text-orange-600 font-semibold flex-shrink-0">{number}.</span>
            <span dangerouslySetInnerHTML={{ __html: sanitize(content) }} className="flex-1" />
          </div>
        );
      }
      // Handle bullet lists
      else if (processedLine.match(/^[-•*]\s/)) {
        const content = processedLine.replace(/^[-•*]\s/, '');
        elements.push(
          <div key={index} className="flex gap-2 mb-2 items-start">
            <span className="text-orange-600 flex-shrink-0">•</span>
            <span dangerouslySetInnerHTML={{ __html: sanitize(content) }} className="flex-1" />
          </div>
        );
      }
      // Empty line - add spacing
      else if (processedLine.trim() === '') {
        elements.push(<div key={index} className="h-2"></div>);
      }
      // Regular text
      else {
        elements.push(
          <div key={index} dangerouslySetInnerHTML={{ __html: sanitize(processedLine) }} className="mb-1 leading-relaxed" />
        );
      }
    });
    
    return <div className="space-y-0.5">{elements}</div>;
  };

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-full shadow-2xl hover:scale-110 transition-transform z-[9999] flex items-center justify-center group"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
          {hasNewMessage && (
            <span className="absolute top-0 right-0 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full animate-pulse"></span>
          )}
          <span className="hidden sm:block absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
            💬 AI Career Advisor
          </span>
        </button>
      )}

      {/* Chat Widget */}
      {isOpen && (
        <div className={`fixed bottom-0 right-0 sm:bottom-6 sm:right-6 w-full sm:w-96 sm:max-w-md bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl z-[9999] flex flex-col transition-all ${
          isMinimized ? 'h-16' : 'h-[85vh] sm:h-[600px] max-h-[600px]'
        }`}>
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-t-2xl">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center">
                <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base">AI Career Advisor</h3>
                <p className="text-[10px] sm:text-xs opacity-90">Online • Always here to help</p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 bg-gradient-to-b from-gray-50 to-white">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-2 ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div className={`flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center ${
                      message.type === 'user' 
                        ? 'bg-gradient-to-br from-blue-500 to-indigo-500' 
                        : 'bg-gradient-to-br from-orange-500 to-red-500'
                    }`}>
                      {message.type === 'user' ? (
                        <User className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                      ) : (
                        <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div className={`flex-1 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block p-2 sm:p-3 rounded-2xl max-w-[90%] sm:max-w-[85%] ${
                        message.type === 'user'
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white'
                          : 'bg-white border border-orange-200 text-gray-800 shadow-sm'
                      }`}>
                        {message.type === 'ai' ? (
                          <div className="text-xs sm:text-sm">
                            {renderMarkdown(message.content)}
                          </div>
                        ) : (
                          <p className="text-xs sm:text-sm whitespace-pre-wrap break-words">{message.content}</p>
                        )}
                      </div>
                      <p className="text-[10px] sm:text-xs text-gray-400 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex gap-2">
                    <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                      <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="inline-block p-2 sm:p-3 rounded-2xl bg-white border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin text-orange-600" />
                          <span className="text-xs sm:text-sm text-gray-600">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Suggested Questions */}
              {messages.length === 1 && suggestions.length > 0 && (
                <div className="px-3 sm:px-4 py-2 bg-orange-50 border-t border-gray-200">
                  <div className="flex items-center gap-1 mb-2">
                    <Lightbulb className="w-3 h-3 text-yellow-600" />
                    <span className="text-[10px] sm:text-xs font-semibold text-gray-700">Quick questions:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {suggestions.slice(0, 3).map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="px-2 py-1 bg-white text-[10px] sm:text-xs text-gray-700 rounded-full hover:bg-orange-100 hover:text-orange-700 transition-all shadow-sm border border-orange-200"
                      >
                        {suggestion.length > 25 ? suggestion.substring(0, 25) + '...' : suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area */}
              <div className="p-2 sm:p-3 bg-white border-t border-gray-200 rounded-b-2xl sm:rounded-b-2xl">
                <div className="flex gap-1.5 sm:gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask me anything..."
                    className="flex-1 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
                    disabled={isLoading}
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={!inputMessage.trim() || isLoading}
                    className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 shadow-lg"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default CareerAdvisorWidget;
