import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '@/services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Calendar, 
  TrendingUp, 
  Eye, 
  Trash2, 
  ChevronRight,
  CheckCircle2,
  XCircle,
  BarChart3,
  Target,
  History,
  Loader2,
  ArrowLeft,
  FileCheck,
  Award,
  Zap,
  Download
} from 'lucide-react';

const ResumeAnalysisHistoryPage = () => {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await API.get('/resume-analyzer/history');

      if (response.data.success) {
        setAnalyses(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
      setError(err.response?.data?.message || 'Failed to load analysis history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this analysis?')) {
      return;
    }

    try {
      setDeletingId(id);
      await API.delete(`/resume-analyzer/history/${id}`);

      setAnalyses(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error('Error deleting analysis:', err);
      alert(err.response?.data?.message || 'Failed to delete analysis');
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewDetails = (id) => {
    navigate(`/resume-analysis/${id}`);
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
              <button
                onClick={() => navigate('/resume-analyzer')}
                className="mb-6 flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Analyzer
              </button>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold mb-4">
                  <History className="w-4 h-4" />
                  Analysis History
                </div>

                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
                  Resume Analysis History
                </h1>
                <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                  View and track all your previous resume analyses
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        {analyses.length > 0 && (
          <section className="py-12 px-4 bg-white">
            <div className="max-w-6xl mx-auto">
              <div className="grid md:grid-cols-4 gap-6 mb-12">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">Total Analyses</p>
                      <p className="text-4xl font-bold text-gray-900">{analyses.length}</p>
                    </div>
                    <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center">
                      <FileText className="w-7 h-7 text-orange-600" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">Avg Overall Score</p>
                      <p className="text-4xl font-bold text-green-600">
                        {Math.round(analyses.reduce((sum, a) => sum + a.overallScore, 0) / analyses.length)}%
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-7 h-7 text-green-600" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">Avg Match Rate</p>
                      <p className="text-4xl font-bold text-blue-600">
                        {Math.round(analyses.reduce((sum, a) => sum + a.matchPercentage, 0) / analyses.length)}%
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Target className="w-7 h-7 text-blue-600" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">ATS Friendly</p>
                      <p className="text-4xl font-bold text-purple-600">
                        {analyses.filter(a => a.atsFriendly).length}/{analyses.length}
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7 text-purple-600" />
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        )}

        {/* Error Message */}
        {error && (
          <section className="py-4 px-4">
            <div className="max-w-6xl mx-auto">
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-3 text-red-700">
                  <XCircle className="w-6 h-6 flex-shrink-0" />
                  <p className="font-medium">{error}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Content Section */}
        <section className="py-12 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            {/* Empty State */}
            {analyses.length === 0 && !error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border-2 border-gray-100 rounded-2xl p-16 text-center"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <FileText className="w-10 h-10 text-orange-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                  No Analysis History Yet
                </h2>
                <p className="text-gray-600 mb-8 max-w-md mx-auto text-lg">
                  You haven't analyzed any resumes yet. Upload your first resume to get started!
                </p>
                <button
                  onClick={() => navigate('/resume-analyzer')}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg shadow-orange-500/25 transition-all inline-flex items-center gap-2"
                >
                  <Zap className="w-5 h-5" />
                  Analyze Resume
                </button>
              </motion.div>
            )}

            {/* Analysis List */}
            {analyses.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    All Analyses ({analyses.length})
                  </h2>
                </div>

                {analyses.map((analysis, index) => (
                  <motion.div
                    key={analysis.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group"
                  >
                    <div className="bg-white border-2 border-gray-100 rounded-2xl hover:border-orange-300 hover:shadow-xl transition-all p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                        {/* Left: File Info */}
                        <div className="flex items-start gap-4 flex-1">
                          <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <FileCheck className="w-7 h-7 text-white" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">
                              {analysis.fileName}
                            </h3>
                            
                            <div className="flex items-center gap-2 mb-3">
                              <Target className="w-4 h-4 text-orange-600" />
                              <span className="text-sm font-semibold text-orange-600">
                                {analysis.targetRole}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(analysis.analyzedAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </div>
                              <span>•</span>
                              <div className="flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {(analysis.fileSize / 1024).toFixed(2)} KB
                              </div>
                            </div>

                            {analysis.summary && (
                              <p className="mt-3 text-sm text-gray-700 line-clamp-2">
                                {analysis.summary}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Center: Scores */}
                        <div className="flex gap-4 justify-center">
                          <div className="text-center">
                            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200 flex items-center justify-center mb-2">
                              <span className={`text-2xl font-bold ${getScoreColor(analysis.overallScore)}`}>
                                {analysis.overallScore}%
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 font-medium">Overall</p>
                          </div>

                          <div className="text-center">
                            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 flex items-center justify-center mb-2">
                              <span className={`text-2xl font-bold ${getScoreColor(analysis.matchPercentage)}`}>
                                {analysis.matchPercentage}%
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 font-medium">Match</p>
                          </div>

                          <div className="text-center">
                            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 flex items-center justify-center mb-2">
                              <span className={`text-2xl font-bold ${getScoreColor(analysis.atsScore)}`}>
                                {analysis.atsScore}%
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 font-medium">ATS</p>
                          </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex flex-col gap-3 flex-shrink-0">
                          <button
                            onClick={() => handleViewDetails(analysis.id)}
                            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </button>
                          
                          <button
                            onClick={() => handleDelete(analysis.id)}
                            disabled={deletingId === analysis.id}
                            className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {deletingId === analysis.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Bottom: Status Bar */}
                      <div className="mt-6 pt-6 border-t-2 border-gray-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {analysis.atsFriendly ? (
                              <>
                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                                </div>
                                <span className="text-sm font-semibold text-green-700">ATS Friendly</span>
                              </>
                            ) : (
                              <>
                                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                                  <XCircle className="w-5 h-5 text-red-600" />
                                </div>
                                <span className="text-sm font-semibold text-red-700">ATS Optimization Needed</span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-600">Readability:</span>
                            <span className="font-bold text-gray-900">{analysis.readabilityScore}/10</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ResumeAnalysisHistoryPage;
