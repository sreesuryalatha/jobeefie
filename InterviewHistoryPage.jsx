import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { 
  Clock, 
  TrendingUp, 
  Award,
  Trash2,
  Eye,
  Calendar,
  Loader2,
  ArrowLeft,
  Video,
  BarChart3,
  CheckCircle,
  PlayCircle,
  Target
} from 'lucide-react';
import API from '@/services/api';
import { authService } from '@/services/auth';
import { useToast } from '@/components/ui/use-toast';

const InterviewHistoryPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, avgScore: 0, completed: 0 });
  const [renderKey, setRenderKey] = useState(Date.now());
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await API.get('/mock-interviews', {
        params: { 
          limit: 50,
          _t: Date.now()
        }
      });
      
      if (response.data.success) {
        const interviews = response.data.data.interviews;
        setInterviews(interviews);
        
        const completed = interviews.filter(i => i.status === 'completed');
        const avgScore = completed.length > 0
          ? completed.reduce((sum, i) => sum + (i.overallScore || 0), 0) / completed.length
          : 0;
        
        setStats({
          total: interviews.length,
          avgScore: Math.round(avgScore),
          completed: completed.length
        });
      }
    } catch (error) {
      console.error('Error fetching history:', error);
      toast({
        title: "Error",
        description: "Failed to load interview history",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (!window.confirm('Are you sure you want to delete this interview? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await API.delete(`/mock-interviews/${id}`);
      
      const updatedInterviews = interviews.filter(interview => interview.id !== id);
      setInterviews([...updatedInterviews]);
      
      const completed = updatedInterviews.filter(i => i.status === 'completed');
      const avgScore = completed.length > 0
        ? completed.reduce((sum, i) => sum + (i.overallScore || 0), 0) / completed.length
        : 0;
      
      setStats({
        total: updatedInterviews.length,
        avgScore: Math.round(avgScore),
        completed: completed.length
      });
      
      setRenderKey(Date.now());
      
      toast({
        title: "✅ Deleted",
        description: "Interview removed successfully",
      });
      
      setTimeout(async () => {
        await fetchHistory();
      }, 1000);
      
    } catch (error) {
      console.error('Delete error:', error);
      
      if (error.response?.status === 404) {
        await fetchHistory();
        toast({
          title: "Already Deleted",
          description: "This interview was already removed. Refreshing list...",
        });
      } else {
        toast({
          title: "Error",
          description: error.response?.data?.message || "Failed to delete interview",
          variant: "destructive",
        });
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'scheduled': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      
      <main className="flex-grow">
        {/* Header Section */}
        <section className="bg-gradient-to-br from-orange-50 via-white to-orange-50/30 border-b border-gray-100">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="max-w-6xl mx-auto">
              <Button
                onClick={() => navigate('/mock-interview')}
                variant="ghost"
                className="mb-6 hover:bg-orange-50"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Mock Interview
              </Button>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold mb-4">
                  <Video className="w-4 h-4" />
                  Practice History
                </div>

                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
                  Interview History
                </h1>
                <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                  Track your progress and review past performances
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="border-2 border-gray-100 hover:border-orange-200 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Total Interviews</p>
                        <p className="text-4xl font-bold text-gray-900">{stats.total}</p>
                      </div>
                      <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center">
                        <Video className="w-7 h-7 text-orange-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-2 border-gray-100 hover:border-orange-200 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Average Score</p>
                        <p className={`text-4xl font-bold ${getScoreColor(stats.avgScore)}`}>
                          {stats.avgScore}%
                        </p>
                      </div>
                      <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-7 h-7 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-2 border-gray-100 hover:border-orange-200 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Completed</p>
                        <p className="text-4xl font-bold text-green-600">{stats.completed}</p>
                      </div>
                      <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-7 h-7 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Interview List */}
            {interviews.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-2 border-gray-100">
                  <CardContent className="p-16 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <Video className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No Interviews Yet</h3>
                    <p className="text-gray-600 mb-8 max-w-md mx-auto">
                      Start your first mock interview to practice your skills and get instant feedback
                    </p>
                    <Button
                      onClick={() => navigate('/mock-interview')}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-8 py-6 text-lg font-semibold"
                    >
                      <PlayCircle className="w-5 h-5 mr-2" />
                      Start Interview
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-2 border-gray-100">
                  <CardHeader className="border-b border-gray-100">
                    <CardTitle className="text-2xl">All Interviews ({interviews.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4" key={renderKey}>
                      {interviews.map((interview, index) => (
                        <motion.div
                          key={`${interview.id}-${renderKey}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="group"
                        >
                          <Card className="border-2 border-gray-100 hover:border-orange-300 hover:shadow-lg transition-all">
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between gap-6">
                                {/* Left: Interview Info */}
                                <div className="flex items-start gap-4 flex-1">
                                  <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <Video className="w-7 h-7 text-white" />
                                  </div>
                                  
                                  <div className="flex-1">
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                                      {interview.jobRole}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-4">
                                      <span className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        {new Date(interview.createdAt).toLocaleDateString('en-US', { 
                                          month: 'short', 
                                          day: 'numeric', 
                                          year: 'numeric' 
                                        })}
                                      </span>
                                      <span>•</span>
                                      <span className="capitalize font-medium">{interview.experienceLevel}</span>
                                      <span>•</span>
                                      <span>{interview.totalQuestions} questions</span>
                                      {interview.duration && (
                                        <>
                                          <span>•</span>
                                          <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {Math.floor(interview.duration / 60)} min
                                          </span>
                                        </>
                                      )}
                                    </div>

                                    {/* Score Breakdown */}
                                    {interview.status === 'completed' && (
                                      <div className="flex flex-wrap gap-4">
                                        <div className="flex items-center gap-2">
                                          <div className="text-xs text-gray-600">Communication:</div>
                                          <div className={`text-sm font-bold ${getScoreColor(interview.communicationScore || 0)}`}>
                                            {Math.round(interview.communicationScore || 0)}%
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <div className="text-xs text-gray-600">Technical:</div>
                                          <div className={`text-sm font-bold ${getScoreColor(interview.technicalScore || 0)}`}>
                                            {Math.round(interview.technicalScore || 0)}%
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <div className="text-xs text-gray-600">Clarity:</div>
                                          <div className={`text-sm font-bold ${getScoreColor(interview.clarityScore || 0)}`}>
                                            {Math.round(interview.clarityScore || 0)}%
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Right: Score & Actions */}
                                <div className="flex items-center gap-4 flex-shrink-0">
                                  {interview.status === 'completed' && interview.overallScore && (
                                    <div className="text-center px-6 py-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border-2 border-orange-200">
                                      <div className={`text-3xl font-bold ${getScoreColor(interview.overallScore)}`}>
                                        {Math.round(interview.overallScore)}%
                                      </div>
                                      <div className="text-xs text-gray-600 mt-1 font-medium">Overall Score</div>
                                    </div>
                                  )}

                                  <div className="flex flex-col gap-2">
                                    <span className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize border-2 text-center ${getStatusColor(interview.status)}`}>
                                      {interview.status.replace('_', ' ')}
                                    </span>

                                    <div className="flex gap-2">
                                      {interview.status === 'completed' && (
                                        <Button
                                          onClick={() => navigate(`/mock-interview/results/${interview.id}`)}
                                          size="sm"
                                          className="bg-orange-600 hover:bg-orange-700 text-white flex-1"
                                        >
                                          <Eye className="w-4 h-4 mr-1" />
                                          View
                                        </Button>
                                      )}
                                      
                                      {interview.status === 'in_progress' && (
                                        <Button
                                          onClick={() => navigate(`/mock-interview/session/${interview.id}`)}
                                          size="sm"
                                          className="bg-blue-600 hover:bg-blue-700 flex-1"
                                        >
                                          <PlayCircle className="w-4 h-4 mr-1" />
                                          Continue
                                        </Button>
                                      )}

                                      <Button
                                        onClick={(e) => handleDelete(interview.id, e)}
                                        size="sm"
                                        variant="ghost"
                                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default InterviewHistoryPage;
