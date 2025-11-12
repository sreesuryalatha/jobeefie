import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Target,
  Award,
  Sparkles,
  Download,
} from "lucide-react";

const FinalTestPage = () => {
  const { programId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [program, setProgram] = useState(null);
  const [finalTest, setFinalTest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [enrollment, setEnrollment] = useState(null);

  useEffect(() => {
    fetchFinalTest();
  }, [programId]);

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

  const fetchFinalTest = async () => {
    try {
      
      console.log(`📝 Requesting final test for program ${programId}`);
      
      // Fetch program details
      const programRes = await API.get(`/programs/${programId}`);
      setProgram(programRes.data.data);

      // Fetch enrollment to check if already completed
      const enrollmentRes = await API.get(`/student/enrollments`);
      // Extract enrollments array from nested response
      const enrollments = enrollmentRes.data.data?.enrollments || enrollmentRes.data.data || [];
      const userEnrollment = enrollments.find(e => e.programId === programId);
      setEnrollment(userEnrollment);

      // If already completed, don't fetch test again
      if (userEnrollment?.isCompleted) {
        console.log(`✅ Program already completed - certificate available`);
        setIsLoading(false);
        return;
      }

      // Request final test - auto-generates 40 questions
      const finalTestRes = await API.post(
        `/programs/${programId}/take-final-test`,
        {}
      );

      if (finalTestRes.data.success) {
        console.log(`✅ Final test loaded with ${finalTestRes.data.data.test.questions.length} questions`);
        setFinalTest({
          ...finalTestRes.data.data.test,
          attemptId: finalTestRes.data.data.attempt.id,
        });
      }
    } catch (error) {
      console.error("❌ Fetch final test error:", error);
      const errorMessage = error.response?.data?.message || "Failed to load final test";
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      // If error is about incomplete modules, navigate back
      if (error.response?.status === 400) {
        setTimeout(() => navigate(-1), 2000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const startTest = () => {
    setHasStarted(true);
    setTimeLeft(finalTest.duration * 60);
    toast({
      title: "Final Test Started!",
      description: `You have ${finalTest.duration} minutes. Good luck!`,
    });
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
      
      console.log(`📤 Submitting final test with ${Object.keys(answers).length} answers`);
      console.log(`📝 Answers object:`, answers);
      
      // Format answers as simple array where index = question number, value = selected option
      // Backend expects: [2, 1, 3, 0, ...] where answers[0] = selectedOption for question 0
      const formattedAnswers = finalTest.questions.map((q, index) => 
        answers[index] !== undefined ? answers[index] : -1
      );

      console.log(`✅ Formatted answers array:`, formattedAnswers);

      const response = await API.post(
        `/tests/${finalTest.id}/submit`,
        { 
          attemptId: finalTest.attemptId,
          answers: formattedAnswers  // Simple array format
        }
      );

      if (response.data.success) {
        console.log(`✅ Test submitted successfully. Score: ${response.data.data.score}%`);
        setResult(response.data.data);
        toast({
          title: response.data.data.isPassed ? "🎉 Congratulations!" : "Test Completed",
          description: `You scored ${response.data.data.score}% ${response.data.data.isPassed ? "- You passed!" : ""}`,
        });
      }
    } catch (error) {
      console.error("❌ Submit final test error:", error);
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
            <p className="mt-4 text-gray-600">Loading final test...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Result Screen
  if (result) {
    const enrollmentId = result.enrollment?.id;
    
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
              <div
                className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
                  result.isPassed
                    ? "bg-gradient-to-br from-green-400 to-emerald-500"
                    : "bg-gradient-to-br from-orange-400 to-red-500"
                }`}
              >
                {result.isPassed ? (
                  <Trophy className="h-12 w-12 text-white" />
                ) : (
                  <Target className="h-12 w-12 text-white" />
                )}
              </div>

              <h2 className="text-3xl font-bold mb-2">
                {result.isPassed
                  ? "🎉 Congratulations!"
                  : "Keep Going!"}
              </h2>

              <p className="text-gray-600 mb-8">
                {result.isPassed
                  ? "You passed the final test and completed the program!"
                  : "Review the materials and try again to earn your certificate."}
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Score</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {result.score}%
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Correct</p>
                  <p className="text-2xl font-bold text-green-600">
                    {result.correctAnswers}/{result.totalQuestions}
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Required</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {result.passingScore}%
                  </p>
                </div>
              </div>

              {result.isPassed && result.attempt?.certificate && (
                <div className="mb-6 p-6 bg-gradient-to-br from-yellow-50 via-orange-50 to-yellow-50 border-2 border-yellow-300 rounded-xl shadow-lg">
                  <div className="flex items-center justify-center gap-3 mb-3">
                    <div className="p-2 bg-yellow-500 rounded-full">
                      <Award className="h-6 w-6 text-white animate-pulse" />
                    </div>
                    <h3 className="text-xl font-bold text-yellow-900">
                      🎓 Certificate Generated!
                    </h3>
                  </div>
                  <p className="text-sm text-yellow-800 mb-2 text-center">
                    Congratulations! Your official certificate has been generated.
                  </p>
                  <div className="bg-white rounded-lg p-3 mb-4 border border-yellow-200">
                    <p className="text-xs text-gray-600 mb-1">Certificate Number</p>
                    <p className="text-sm font-mono font-bold text-gray-900">
                      {result.attempt.certificate.certificateNumber}
                    </p>
                  </div>
                  <Button
                    onClick={() => navigate(`/student/certificates/${result.attempt.certificate.id}`)}
                    className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 shadow-md"
                    size="lg"
                  >
                    <Award className="h-5 w-5 mr-2" />
                    View & Download Certificate
                  </Button>
                </div>
              )}

              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => navigate("/student/my-programs")}
                  variant="outline"
                >
                  Back to My Programs
                </Button>
                {!result.isPassed && (
                  <Button
                    onClick={() => window.location.reload()}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600"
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

  // Already Completed Screen - Show certificate option
  if (enrollment?.isCompleted && !result) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 to-emerald-50">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto"
          >
            <Card className="border-4 border-green-400 shadow-2xl">
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <div className="relative inline-block">
                    <Award className="h-24 w-24 text-green-600 mx-auto mb-4" />
                    <CheckCircle className="h-10 w-10 text-green-600 absolute -top-2 -right-2 bg-white rounded-full animate-pulse" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    🎓 Program Completed!
                  </h2>
                  <p className="text-lg text-green-700 mb-2 font-semibold">
                    You've already passed the final test and earned your certificate!
                  </p>
                  <p className="text-gray-600">
                    Your certificate has been sent to your email
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 mb-6 shadow-md border-2 border-green-200">
                  <div className="flex items-center justify-center gap-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">Completion Date</p>
                      <p className="text-lg font-bold text-green-600">
                        {enrollment.completedAt 
                          ? new Date(enrollment.completedAt).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })
                          : 'Recently'}
                      </p>
                    </div>
                    <div className="h-12 w-px bg-gray-300"></div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-1">Program</p>
                      <p className="text-lg font-bold text-green-600">{program?.title || 'Completed'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <Button
                    onClick={async () => {
                      try {
                        const res = await API.get(`/enrollments/${enrollment.id}/certificate`);
                        if (res.data.success) {
                          navigate(`/student/certificates/${res.data.data.id}`);
                        }
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: error.response?.data?.message || "Failed to load certificate",
                          variant: "destructive",
                        });
                      }
                    }}
                    size="lg"
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-6 text-xl shadow-xl"
                  >
                    <Download className="h-6 w-6 mr-3" />
                    View & Download Certificate
                  </Button>

                  <Button
                    onClick={() => navigate("/student/my-programs")}
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back to My Programs
                  </Button>
                </div>

                <p className="text-sm text-green-600 mt-6 font-medium">
                  ✅ Certificate sent to your email • Share on LinkedIn
                </p>
              </CardContent>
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
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-purple-50">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <Card className="border-4 border-purple-200">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <Sparkles className="h-8 w-8" />
                  <CardTitle className="text-3xl">Final Assessment</CardTitle>
                  <Sparkles className="h-8 w-8" />
                </div>
                <p className="text-center text-purple-100">
                  Complete this test to earn your certificate
                </p>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="h-5 w-5 text-yellow-600" />
                    <p className="font-semibold text-yellow-900">
                      Certificate Requirement
                    </p>
                  </div>
                  <p className="text-sm text-yellow-800">
                    You must score at least {finalTest?.passingScore}% to pass this test
                    and earn your certificate
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <Clock className="h-6 w-6 text-blue-600 mb-2" />
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-xl font-bold text-gray-900">
                      {finalTest?.duration} minutes
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-green-600 mb-2" />
                    <p className="text-sm text-gray-600">Questions</p>
                    <p className="text-xl font-bold text-gray-900">
                      {finalTest?.totalQuestions}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Important Instructions:
                  </h4>
                  <ul className="space-y-1 text-sm text-red-800">
                    <li>• This is your final test for the entire program</li>
                    <li>• Timer starts immediately when you begin</li>
                    <li>• You cannot pause once started</li>
                    <li>• Test auto-submits when time runs out</li>
                    <li>• Passing this test unlocks your certificate</li>
                  </ul>
                </div>

                <Button
                  onClick={startTest}
                  className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-lg font-semibold"
                >
                  Start Final Test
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

  // Test Taking Screen (similar to regular test, but with special styling)
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-purple-50 to-pink-50">
      <Navbar />

      {/* Timer Bar */}
      <div className="bg-white border-b-2 border-purple-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Trophy className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">
                Final Assessment - Question {currentQuestion + 1} of{" "}
                {finalTest?.totalQuestions || 20}
              </span>
            </div>
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                timeLeft < 300
                  ? "bg-red-100 text-red-700"
                  : "bg-purple-100 text-purple-700"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Progress Indicator */}
          <div className="mb-6 bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Progress</span>
              <span className="text-sm font-medium text-purple-600">
                {Object.keys(answers).length} / {finalTest?.questions?.length || 0} answered
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                style={{ width: `${(Object.keys(answers).length / (finalTest?.questions?.length || 1)) * 100}%` }}
              />
            </div>
          </div>

          {finalTest?.questions && finalTest.questions.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-2 border-purple-200">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Question {currentQuestion + 1}
                      </CardTitle>
                      {answers[currentQuestion] !== undefined && (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="text-lg text-gray-800 mb-6 leading-relaxed">
                      {finalTest.questions[currentQuestion]?.question}
                    </p>

                    <div className="space-y-3">
                      {finalTest.questions[currentQuestion]?.options?.map((option, index) => (
                        <button
                          key={index}
                          onClick={() => handleAnswerSelect(currentQuestion, index)}
                          className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                            answers[currentQuestion] === index
                              ? "border-purple-500 bg-purple-50 shadow-md"
                              : "border-gray-200 hover:border-purple-300 hover:bg-purple-25"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                answers[currentQuestion] === index
                                  ? "border-purple-500 bg-purple-500"
                                  : "border-gray-300"
                              }`}
                            >
                              {answers[currentQuestion] === index && (
                                <CheckCircle className="h-4 w-4 text-white" />
                              )}
                            </div>
                            <span className={answers[currentQuestion] === index ? "font-medium text-purple-900" : "text-gray-700"}>
                              {option}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-8 pt-6 border-t">
                      <Button
                        onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                        disabled={currentQuestion === 0}
                        variant="outline"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Previous
                      </Button>

                      {currentQuestion < (finalTest?.questions?.length || 0) - 1 ? (
                        <Button
                          onClick={() => setCurrentQuestion(currentQuestion + 1)}
                          className="bg-gradient-to-r from-purple-600 to-pink-600"
                        >
                          Next
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      ) : (
                        <Button
                          onClick={handleSubmit}
                          disabled={isSubmitting}
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                        >
                          {isSubmitting ? "Submitting..." : "Submit Final Test"}
                          <CheckCircle className="h-4 w-4 ml-2" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Generating 40 questions... This may take a moment.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FinalTestPage;
