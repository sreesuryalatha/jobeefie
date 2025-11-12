import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Trophy,
  Target,
} from "lucide-react";

const TakeTestPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [test, setTest] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Check if test data was passed via navigation state
    if (location.state?.test && location.state?.attempt) {
      console.log("📝 Using test data from navigation state");
      setTest(location.state.test);
      setAttempt(location.state.attempt);
      setIsLoading(false);
    } else {
      console.log("⚠️ No test data in state, navigating back");
      toast({
        title: "Error",
        description: "Test data not found. Please start the test again.",
        variant: "destructive",
      });
      navigate(-1);
    }
  }, [id, location.state]);

  useEffect(() => {
    if (hasStarted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [hasStarted, timeLeft]);

  const startTest = () => {
    // Test is already created and attempt is already recorded
    // Just start the timer
    console.log("▶️ Starting test timer");
    setHasStarted(true);
    setTimeLeft(test.duration * 60); // Convert minutes to seconds
  };

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    setAnswers({
      ...answers,
      [questionIndex]: optionIndex,
    });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await API.post(
        `/tests/${test.id}/submit`,
        { answers }
      );

      console.log("✅ Test submitted successfully:", response.data);

      if (response.data.success) {
        setResult(response.data.data);
        toast({
          title: response.data.message,
          description: `You scored ${response.data.data.score}%`,
        });
      }
    } catch (error) {
      console.error("❌ Submit test error:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to submit test",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading test...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!test) {
    return null;
  }

  // Result Screen
  if (result) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto"
          >
            <Card className="text-center p-8">
              <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
                result.isPassed
                  ? "bg-green-100"
                  : "bg-red-100"
              }`}>
                {result.isPassed ? (
                  <Trophy className="h-12 w-12 text-green-600" />
                ) : (
                  <Target className="h-12 w-12 text-red-600" />
                )}
              </div>

              <h2 className="text-3xl font-bold mb-2">
                {result.isPassed ? "Congratulations!" : "Keep Learning!"}
              </h2>
              
              <p className="text-gray-600 mb-8">
                {result.isPassed
                  ? "You have successfully passed this test!"
                  : "Don't give up! Review the material and try again."}
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Score</p>
                  <p className="text-2xl font-bold text-blue-600">{result.score}%</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Correct</p>
                  <p className="text-2xl font-bold text-green-600">
                    {result.correctAnswers}/{result.totalQuestions}
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Passing</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {result.passingScore}%
                  </p>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => navigate("/student/my-programs")}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  Back to My Programs
                </Button>
                {!result.isPassed && (
                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                  >
                    Try Again
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  // Pre-start Screen
  if (!hasStarted) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl">{test.title}</CardTitle>
                {test.description && (
                  <p className="text-gray-600 mt-2">{test.description}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <Clock className="h-6 w-6 text-blue-600 mb-2" />
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-xl font-bold text-gray-900">
                      {test.duration} minutes
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-green-600 mb-2" />
                    <p className="text-sm text-gray-600">Questions</p>
                    <p className="text-xl font-bold text-gray-900">
                      {test.questions?.length || test.totalQuestions}
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <Target className="h-6 w-6 text-purple-600 mb-2" />
                    <p className="text-sm text-gray-600">Passing Score</p>
                    <p className="text-xl font-bold text-gray-900">
                      {test.passingScore}%
                    </p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-orange-600 mb-2" />
                    <p className="text-sm text-gray-600">Attempts</p>
                    <p className="text-xl font-bold text-gray-900">Unlimited</p>
                  </div>
                </div>

                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-semibold text-yellow-900 mb-2">
                    Important Instructions:
                  </h4>
                  <ul className="space-y-1 text-sm text-yellow-800">
                    <li>• Timer will start once you click "Start Test"</li>
                    <li>• You cannot pause the test once started</li>
                    <li>• Test will auto-submit when time runs out</li>
                    <li>• Make sure you have a stable internet connection</li>
                    <li>• All questions must be answered to submit</li>
                  </ul>
                </div>

                <Button
                  onClick={startTest}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-semibold"
                >
                  Start Test
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Test Taking Screen
  const question = test.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / test.questions.length) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar />
      
      {/* Timer Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">
                Question {currentQuestion + 1} of {test.questions.length}
              </span>
              <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              timeLeft < 300 ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
            }`}>
              <Clock className="h-4 w-4" />
              <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">
                    {question.question}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {question.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(currentQuestion, index)}
                      className={`w-full p-4 text-left border-2 rounded-lg transition-all ${
                        answers[currentQuestion] === index
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          answers[currentQuestion] === index
                            ? "border-blue-600 bg-blue-600"
                            : "border-gray-300"
                        }`}>
                          {answers[currentQuestion] === index && (
                            <CheckCircle className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <span className="flex-1 font-medium">{option}</span>
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex justify-between items-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                <div className="flex gap-2">
                  {test.questions.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentQuestion(index)}
                      className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                        index === currentQuestion
                          ? "bg-blue-600 text-white"
                          : answers[index] !== undefined
                          ? "bg-green-100 text-green-700 border border-green-300"
                          : "bg-gray-100 text-gray-600 border border-gray-300"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>

                {currentQuestion < test.questions.length - 1 ? (
                  <Button
                    onClick={() => setCurrentQuestion(currentQuestion + 1)}
                  >
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting || Object.keys(answers).length < test.questions.length}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Test"}
                    <CheckCircle className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TakeTestPage;
