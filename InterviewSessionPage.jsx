import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Maximize2, 
  Minimize2, 
  ArrowRight, 
  Loader2, 
  Check,
  Play,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Pause
} from 'lucide-react';
import API from '@/services/api';
import { authService } from '@/services/auth';
import { useToast } from '@/components/ui/use-toast';

const InterviewSessionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [interview, setInterview] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [showWelcome, setShowWelcome] = useState(true);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  
  const containerRef = useRef(null);
  const textareaRef = useRef(null);
  const typingIntervalRef = useRef(null);
  const finalTranscriptRef = useRef('');
  const utteranceRef = useRef(null);

  useEffect(() => {
    fetchInterview();
    initSpeechRecognition();
  }, [id]);

  const initSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        let interim = '';
        let final = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + ' ';
          } else {
            interim += transcript;
          }
        }
        
        // Update interim transcript in real-time (live preview)
        setInterimTranscript(interim);
        
        // Add final transcript to answer permanently
        if (final) {
          finalTranscriptRef.current += final;
          setAnswer(finalTranscriptRef.current);
          setInterimTranscript(''); // Clear interim once finalized
        }
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        
        if (event.error === 'no-speech') {
          toast({
            title: "No speech detected",
            description: "Please try speaking again",
            variant: "destructive",
          });
        } else if (event.error === 'not-allowed') {
          toast({
            title: "Microphone access denied",
            description: "Please allow microphone access to use voice input",
            variant: "destructive",
          });
        }
      };
      
      recognitionInstance.onend = () => {
        setIsRecording(false);
      };
      
      setRecognition(recognitionInstance);
    } else {
      console.warn('Speech recognition not supported in this browser');
    }
  };

  const toggleVoiceRecording = () => {
    if (!recognition) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input. Please use Chrome or Edge.",
        variant: "destructive",
      });
      return;
    }
    
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
      setInterimTranscript('');
    } else {
      try {
        // Store current answer as base
        finalTranscriptRef.current = answer;
        recognition.start();
        setIsRecording(true);
        toast({
          title: "🎤 Listening...",
          description: "Speak naturally. Words will appear as you talk.",
        });
      } catch (error) {
        console.error('Error starting recognition:', error);
        toast({
          title: "Error",
          description: "Failed to start voice recording",
          variant: "destructive",
        });
      }
    }
  };

  useEffect(() => {
    if (currentQuestion?.question) {
      setDisplayedText('');
      setIsTyping(false);
      setTimeout(() => {
        typeQuestion(currentQuestion.question);
      }, 100);
    }
  }, [currentQuestion?.id]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
      // Cleanup speech recognition
      if (recognition) {
        try {
          recognition.stop();
        } catch (error) {
          console.error('Error stopping recognition on cleanup:', error);
        }
      }
      // Cleanup speech synthesis
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [recognition]);

  const fetchInterview = async () => {
    try {
      const response = await API.get(`/mock-interviews/${id}`);
      
      if (response.data.success) {
        setInterview(response.data.data.interview);
        setTotalQuestions(response.data.data.interview.totalQuestions);
        const answered = response.data.data.interview.questions?.filter(q => q.answer).length || 0;
        setAnsweredCount(answered);
      }
    } catch (error) {
      console.error('Error fetching interview:', error);
      toast({
        title: "Error",
        description: "Failed to load interview",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentQuestion = async () => {
    console.log('Fetching current question...');
    try {
      const response = await API.get(`/mock-interviews/${id}/current-question`);
      
      if (response.data.success) {
        if (response.data.data.completed) {
          // Interview is complete, finalize it and navigate to results
          try {
            await API.post(`/mock-interviews/${id}/complete`);
            navigate(`/mock-interview/results/${id}`);
          } catch (completionError) {
            console.error('Error completing interview:', completionError);
            toast({
              title: "Error",
              description: "Failed to finalize interview results.",
              variant: "destructive",
            });
            // Still navigate to results page if completion fails, as analysis might be ready
            navigate(`/mock-interview/results/${id}`);
          }
        } else {
          const questionData = response.data.data.question;
          setCurrentQuestion(questionData);
          setQuestionNumber(response.data.data.questionNumber);
          setTotalQuestions(response.data.data.totalQuestions);
        }
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      toast({
        title: "Error",
        description: "Failed to load question",
        variant: "destructive",
      });
    }
  };

  const typeQuestion = (text) => {
    if (!text || typeof text !== 'string') {
      console.warn('Invalid text provided to typeQuestion:', text);
      return;
    }
    
    setIsTyping(true);
    let index = 0;
    
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }
    
    // Start speaking immediately when typing animation starts
    if (speechEnabled) {
      speakQuestion(text);
    }
    
    typingIntervalRef.current = setInterval(() => {
      if (index <= text.length) {
        setDisplayedText(text.substring(0, index));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(typingIntervalRef.current);
      }
    }, 30);
  };

  const speakQuestion = (text) => {
    if (!text || !('speechSynthesis' in window)) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    
    // Configure voice settings for natural speech
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // Try to use a quality English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => 
      voice.lang.startsWith('en') && (voice.name.includes('Google') || voice.name.includes('Natural'))
    ) || voices.find(voice => voice.lang.startsWith('en'));
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.onstart = () => {
      setIsSpeaking(true);
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      if (window.speechSynthesis.speaking) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        } else {
          window.speechSynthesis.pause();
        }
      }
    } else {
      // Re-speak the current question
      if (displayedText && !isTyping) {
        speakQuestion(displayedText);
      }
    }
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const toggleSpeechEnabled = () => {
    const newState = !speechEnabled;
    setSpeechEnabled(newState);
    if (!newState) {
      stopSpeech();
    }
    toast({
      title: newState ? "Speech Enabled" : "Speech Disabled",
      description: newState ? "Questions will be read aloud" : "Questions will not be read aloud",
    });
  };

  const handleStartInterview = async () => {
    setShowWelcome(false);
    await fetchCurrentQuestion();
    requestFullscreen();
  };

  const requestFullscreen = async () => {
    try {
      if (containerRef.current && !document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Exit fullscreen error:', error);
    }
  };

  const toggleFullscreen = () => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      requestFullscreen();
    }
  };

  const handleSubmitAnswer = async () => {
    // Stop any ongoing speech when submitting
    stopSpeech();
    
    if (!answer.trim()) {
      toast({
        title: "Error",
        description: "Please provide an answer before proceeding",
        variant: "destructive",
      });
      return;
    }

    if (answer.trim().split(/\s+/).length < 10) {
      toast({
        title: "Warning",
        description: "Your answer seems too short. Consider providing more details.",
        variant: "destructive",
      });
      return;
    }

    // Stop voice recording if active
    if (isRecording && recognition) {
      recognition.stop();
      setIsRecording(false);
    }

    setSubmitting(true);
    try {
      const response = await API.post(
        `/mock-interviews/${id}/submit-answer`,
        {
          questionId: currentQuestion.id,
          answer: answer.trim(),
        }
      );

      if (response.data.success) {
        const newAnsweredCount = answeredCount + 1;
        setAnsweredCount(newAnsweredCount);
        setAnswer('');
        finalTranscriptRef.current = '';
        setInterimTranscript('');

        const { nextQuestion, nextQuestionNumber, completed } = response.data.data;

        if (completed) {
          navigate(`/mock-interview/results/${id}`);
        } else {
          setCurrentQuestion(nextQuestion);
          setQuestionNumber(nextQuestionNumber);
        }
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to submit answer",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };



  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmitAnswer();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-orange-900">
        <Loader2 className="w-10 h-10 text-orange-400 animate-spin" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`${isFullscreen ? 'fixed inset-0 z-50' : 'min-h-screen'} bg-gradient-to-br from-slate-900 via-gray-900 to-orange-900`}
    >
      {/* Welcome Screen */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl w-full text-center"
            >
              <div className="mb-8">
                <div className="w-16 h-16 mx-auto mb-6 bg-orange-600 rounded-2xl flex items-center justify-center">
                  <Play className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
                  Ready to Begin?
                </h1>
                <p className="text-xl text-gray-200 mb-2">
                  {interview?.jobRole}
                </p>
                <p className="text-gray-400 capitalize">
                  {interview?.experienceLevel} Level • {interview?.totalQuestions} Questions
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6 mb-8 text-left">
                <h3 className="font-semibold text-white mb-4">Before You Start</h3>
                <ul className="space-y-3 text-sm text-gray-300">
                  <li className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Each question will appear with a typing animation</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Provide detailed answers (minimum 10 words recommended)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span>AI will evaluate clarity, grammar, and relevance</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Type your answers or use the voice recording button</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Use Ctrl+Enter to quickly submit your answers</span>
                  </li>
                </ul>
              </div>

              <Button
                onClick={handleStartInterview}
                size="lg"
                className="h-14 px-10 bg-orange-600 hover:bg-orange-700 text-white font-medium"
              >
                <Play className="w-5 h-5 mr-2" />
                Start Interview
              </Button>
              <p className="mt-4 text-sm text-gray-400">This will enter fullscreen mode</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Interview Interface */}
      {!showWelcome && currentQuestion && (
        <div className="min-h-screen flex flex-col text-white">
          {/* Header */}
          <header className="border-b border-white/10 backdrop-blur-sm bg-white/5 sticky top-0 z-10">
            <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-white">
                  Question {questionNumber} of {totalQuestions}
                </span>
                {currentQuestion.category && (
                  <>
                    <span className="text-gray-500">•</span>
                    <span className="text-sm text-gray-400 capitalize">
                      {currentQuestion.category}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Speech Control */}
                <Button
                  onClick={toggleSpeechEnabled}
                  variant="ghost"
                  size="sm"
                  className={`text-gray-300 hover:text-white hover:bg-white/10 ${
                    !speechEnabled ? 'opacity-50' : ''
                  }`}
                  title={speechEnabled ? 'Disable auto-read' : 'Enable auto-read'}
                >
                  {speechEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </Button>

                <Button
                  onClick={toggleFullscreen}
                  variant="ghost"
                  size="sm"
                  className="text-gray-300 hover:text-white hover:bg-white/10"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </header>

          {/* Progress Bar */}
          <div className="bg-white/5">
            <div className="max-w-5xl mx-auto px-4">
              <div className="h-1 bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                  className="h-full bg-orange-600"
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 py-8">
            {/* Question Display */}
            <div className="flex-1 flex items-center justify-center mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <div className="relative">
                  {/* Speaking Indicator */}
                  {isSpeaking && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute -top-12 left-0 right-0 flex items-center justify-center gap-2"
                    >
                      <div className="px-4 py-2 bg-orange-500/20 backdrop-blur-sm rounded-full border border-orange-500/30 flex items-center gap-2">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          <Volume2 className="w-4 h-4 text-orange-400" />
                        </motion.div>
                        <span className="text-sm text-orange-300 font-medium">Reading question...</span>
                        <button
                          onClick={stopSpeech}
                          className="ml-2 text-orange-400 hover:text-orange-300 transition-colors"
                          title="Stop reading"
                        >
                          <VolumeX className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                  
                  <div className="text-2xl md:text-3xl lg:text-4xl font-medium text-white leading-relaxed">
                    {displayedText}
                    {isTyping && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="inline-block w-0.5 h-8 md:h-10 bg-orange-500 ml-1 align-middle"
                      />
                    )}
                  </div>
                  
                  {/* Replay button when not speaking and typing is done */}
                  {!isSpeaking && !isTyping && displayedText && speechEnabled && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      onClick={() => speakQuestion(displayedText)}
                      className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg border border-white/20 flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                      title="Read question again"
                    >
                      <Volume2 className="w-4 h-4" />
                      Read again
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Answer Input */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-4"
            >
              <div className="relative bg-white/10 backdrop-blur-sm rounded-xl border-2 border-white/20 focus-within:border-orange-500 transition-colors">
                <Textarea
                  ref={textareaRef}
                  value={answer + (interimTranscript ? ' ' + interimTranscript : '')}
                  onChange={(e) => {
                    if (!isRecording) {
                      setAnswer(e.target.value);
                      finalTranscriptRef.current = e.target.value;
                    }
                  }}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your answer here or click the mic button to speak..."
                  disabled={isTyping || submitting}
                  className="min-h-[200px] text-base bg-transparent text-white placeholder:text-gray-500 border-0 focus-visible:ring-0 resize-none"
                />
                
                {/* Live transcription indicator */}
                {isRecording && (
                  <div className="absolute top-2 right-2 px-3 py-1.5 bg-red-500/20 backdrop-blur-sm rounded-full border border-red-500/30">
                    <span className="text-xs text-red-300 font-medium flex items-center gap-2">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="w-2 h-2 bg-red-400 rounded-full"
                      />
                      🎤 Listening...
                    </span>
                  </div>
                )}
                
                <div className="flex items-center justify-between px-4 py-3 border-t border-white/10 bg-white/5">
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-400">
                      {answer.trim().split(/\s+/).filter(w => w).length} words
                    </div>
                    
                    {/* Voice Recording Button */}
                    <Button
                      type="button"
                      onClick={toggleVoiceRecording}
                      disabled={isTyping || submitting}
                      variant="ghost"
                      size="sm"
                      className={`h-9 px-3 ${
                        isRecording 
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300' 
                          : 'bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white'
                      } transition-all duration-200`}
                    >
                      {isRecording ? (
                        <>
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            <Mic className="w-4 h-4" />
                          </motion.div>
                          <span className="ml-2 text-xs">Recording...</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          <span className="ml-2 text-xs">Voice</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={isTyping || submitting || !answer.trim()}
                    className="h-11 px-6 bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : answeredCount + 1 >= totalQuestions ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Finish
                      </>
                    ) : (
                      <>
                        Next
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center text-sm text-gray-400">
                <p>
                  Press <kbd className="px-2 py-0.5 bg-white/10 border border-white/20 rounded text-xs text-gray-300">Ctrl</kbd> + <kbd className="px-2 py-0.5 bg-white/10 border border-white/20 rounded text-xs text-gray-300">Enter</kbd> to submit
                </p>
                <span className="hidden sm:inline text-gray-600">•</span>
                <p className="flex items-center gap-2">
                  <Mic className="w-3 h-3" />
                  Speak and see words appear instantly
                </p>
              </div>
            </motion.div>
          </main>
        </div>
      )}
    </div>
  );
};

export default InterviewSessionPage;
