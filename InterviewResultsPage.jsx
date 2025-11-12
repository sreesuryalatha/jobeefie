import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  TrendingUp, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle,
  Lightbulb,
  ArrowLeft,
  Award,
  Target,
  Sparkles,
  Loader2
} from 'lucide-react';
import API from '@/services/api';
import { authService } from '@/services/auth';

const InterviewResultsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  useEffect(() => {
    fetchResults();
  }, [id]);

  const fetchResults = async () => {
    try {
      // First, ensure the interview is marked as complete.
      // This might return an error if already completed, which is fine.
      try {
        await API.post(`/mock-interviews/${id}/complete`);
      } catch (completionError) {
        // Ignore errors, especially 404 if already completed
        console.log('Interview completion call might have failed (e.g., already complete):', completionError.message);
      }

      const response = await API.get(`/mock-interviews/${id}`);
      
      if (response.data.success) {
        setInterview(response.data.data.interview);
      }
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-yellow-500 to-orange-600';
    return 'from-red-500 to-rose-600';
  };

  const getScoreLabel = (score) => {
    if (score >= 85) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    return 'Needs Improvement';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <Card className="p-8">
            <p className="text-lg text-gray-600">Interview not found</p>
            <Button onClick={() => navigate('/mock-interview')} className="mt-4">
              Back to Interviews
            </Button>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const scores = {
    overall: interview.overallScore || 0,
    communication: interview.communicationScore || 0,
    technical: interview.technicalScore || 0,
    clarity: interview.clarityScore || 0,
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            onClick={() => navigate('/mock-interview')}
            variant="ghost"
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Interviews
          </Button>
          
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm font-semibold text-green-600">Interview Completed</span>
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
              Your Interview Results
            </h1>
            <p className="text-xl text-gray-600">
              {interview.jobRole} • {interview.experienceLevel} Level
            </p>
          </div>
        </motion.div>

        {/* Overall Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="max-w-3xl mx-auto mb-12"
        >
          <Card className="shadow-2xl border-0 bg-gradient-to-br from-white to-orange-50 overflow-hidden">
            <CardContent className="p-8">
              <div className="text-center">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-orange-600" />
                <h2 className="text-2xl font-semibold mb-2 text-gray-800">Overall Performance</h2>
                
                <div className={`inline-block p-8 rounded-3xl bg-gradient-to-br ${getScoreColor(scores.overall)} shadow-2xl mb-4`}>
                  <div className="text-7xl font-bold text-white">
                    {Math.round(scores.overall)}%
                  </div>
                </div>
                
                <div className="text-2xl font-semibold text-gray-700 mb-4">
                  {getScoreLabel(scores.overall)}
                </div>
                
                {interview.feedback && (
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                    {interview.feedback}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Score Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-3 gap-6 mb-12"
        >
          <Card className="shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <MessageSquare className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg">Communication</h3>
              </div>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {Math.round(scores.communication)}%
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-1000"
                  style={{ width: `${scores.communication}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-lg">Technical</h3>
              </div>
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {Math.round(scores.technical)}%
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-1000"
                  style={{ width: `${scores.technical}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-amber-100 rounded-xl">
                  <Sparkles className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="font-semibold text-lg">Clarity</h3>
              </div>
              <div className="text-4xl font-bold text-amber-600 mb-2">
                {Math.round(scores.clarity)}%
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-1000"
                  style={{ width: `${scores.clarity}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Strengths and Improvements */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {interview.strengths && interview.strengths.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-lg border-0 h-full">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <CheckCircle className="w-5 h-5" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-3">
                    {interview.strengths.map((strength, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {interview.improvements && interview.improvements.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-lg border-0 h-full">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
                  <CardTitle className="flex items-center gap-2 text-orange-700">
                    <Lightbulb className="w-5 h-5" />
                    Areas for Improvement
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-3">
                    {interview.improvements.map((improvement, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <TrendingUp className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Individual Questions Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-orange-600" />
                Question-by-Question Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {interview.questions?.map((question, index) => (
                  <div key={question.id} className="border-2 border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                      className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-semibold text-gray-700">Q{index + 1}</span>
                            <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full capitalize">
                              {question.category}
                            </span>
                            {question.answer?.score && (
                              <span className={`px-2 py-1 ${
                                question.answer.score >= 80 ? 'bg-green-100 text-green-700' :
                                question.answer.score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              } text-xs rounded-full font-semibold`}>
                                {Math.round(question.answer.score)}%
                              </span>
                            )}
                          </div>
                          <p className="text-gray-800">{question.question}</p>
                        </div>
                        <div className={`transform transition-transform ${expandedQuestion === index ? 'rotate-180' : ''}`}>
                          ▼
                        </div>
                      </div>
                    </button>

                    {expandedQuestion === index && question.answer && (
                      <div className="p-6 bg-gray-50 border-t-2 border-gray-200 space-y-6">
                        {/* Your Answer */}
                        <div>
                          <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" />
                            Your Answer
                          </h4>
                          <div className="p-4 bg-white rounded-lg border border-gray-200">
                            <p className="text-gray-700 whitespace-pre-wrap">{question.answer.answer}</p>
                          </div>
                        </div>

                        {/* Scores */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-sm text-gray-600 mb-1">Overall</div>
                            <div className="text-xl font-bold text-blue-600">{Math.round(question.answer.score)}%</div>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-sm text-gray-600 mb-1">Spelling</div>
                            <div className="text-xl font-bold text-green-600">{Math.round(question.answer.spellingScore)}%</div>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-sm text-gray-600 mb-1">Grammar</div>
                            <div className="text-xl font-bold text-purple-600">{Math.round(question.answer.grammarScore)}%</div>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-sm text-gray-600 mb-1">Clarity</div>
                            <div className="text-xl font-bold text-amber-600">{Math.round(question.answer.clarityScore)}%</div>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-sm text-gray-600 mb-1">Relevance</div>
                            <div className="text-xl font-bold text-orange-600">{Math.round(question.answer.relevanceScore)}%</div>
                          </div>
                        </div>

                        {/* Feedback */}
                        {question.answer.feedback && (
                          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <h4 className="font-semibold text-blue-900 mb-2">AI Feedback</h4>
                            <p className="text-blue-800">{question.answer.feedback}</p>
                          </div>
                        )}

                        {/* Spelling Errors */}
                        {question.answer.spellingErrors && question.answer.spellingErrors.length > 0 && (
                          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                            <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                              <AlertCircle className="w-4 h-4" />
                              Spelling Errors
                            </h4>
                            <div className="space-y-1">
                              {question.answer.spellingErrors.map((error, i) => (
                                <div key={i} className="text-red-800 text-sm">
                                  • {error.word} → {error.correction}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Grammar Issues */}
                        {question.answer.grammarIssues && question.answer.grammarIssues.length > 0 && (
                          <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <h4 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
                              <AlertCircle className="w-4 h-4" />
                              Grammar Issues
                            </h4>
                            <div className="space-y-1">
                              {question.answer.grammarIssues.map((issue, i) => (
                                <div key={i} className="text-yellow-800 text-sm">
                                  • {issue.issue}: "{issue.example}" → "{issue.correction}"
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Suggestions */}
                        {question.answer.suggestions && question.answer.suggestions.length > 0 && (
                          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                            <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                              <Lightbulb className="w-4 h-4" />
                              Suggestions for Improvement
                            </h4>
                            <ul className="space-y-1">
                              {question.answer.suggestions.map((suggestion, i) => (
                                <li key={i} className="text-green-800 text-sm">• {suggestion}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-12">
          <Button
            onClick={() => navigate('/mock-interview')}
            size="lg"
            className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 shadow-lg"
          >
            Start New Interview
          </Button>
          <Button
            onClick={() => navigate('/mock-interview/history')}
            variant="outline"
            size="lg"
            className="border-2 border-orange-500 text-orange-600 hover:bg-orange-50"
          >
            View History
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default InterviewResultsPage;
