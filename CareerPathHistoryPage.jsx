import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerPathService } from '@/lib/careerPath';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  MapPin, Target, Clock, Trash2, Eye, ArrowLeft, Briefcase, Calendar, Loader2, 
  AlertCircle, Sparkles, History as HistoryIcon, CheckCircle, TrendingUp
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CareerPathHistoryPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [careerPaths, setCareerPaths] = useState([]);
  const [renderKey, setRenderKey] = useState(Date.now());

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      console.log('🔍 Fetching career path history...');
      
      const response = await careerPathService.getCareerPathHistory();

      console.log('📊 Career path history response:', response);

      if (response.success) {
        const paths = response.careerPaths || [];
        console.log('✅ Setting career paths:', paths.length, 'paths found');
        setCareerPaths(paths);
      } else {
        console.warn('⚠️ Response success was false:', response);
        setCareerPaths([]);
      }
    } catch (error) {
      console.error('❌ Fetch history error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        fullError: error
      });
      
      if (error.response?.status === 401) {
        toast.error('Please login to view your career path history');
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to view career paths');
      } else {
        toast.error('Failed to load career path history');
      }
      
      setCareerPaths([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this career path?')) {
      return;
    }

    try {
      const response = await careerPathService.deleteCareerPath(id);

      if (response.success) {
        const updatedPaths = careerPaths.filter(path => path.id !== id);
        setCareerPaths([...updatedPaths]);
        setRenderKey(Date.now());
        
        toast.success('Career path deleted successfully');
        
        setTimeout(async () => {
          await fetchHistory();
        }, 1000);
      }
    } catch (error) {
      console.error('Delete career path error:', error);
      
      if (error.response?.status === 404) {
        await fetchHistory();
        setRenderKey(Date.now());
        toast.success('Career path already deleted. Refreshing list...');
      } else {
        toast.error('Failed to delete career path');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
                onClick={() => navigate('/career-path')}
                className="mb-6 flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Planner
              </button>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold mb-4">
                  <HistoryIcon className="w-4 h-4" />
                  Career Path History
                </div>

                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
                  Your Career Roadmaps
                </h1>
                <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                  View and manage your previously generated career paths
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
                className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-200 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-2">Total Paths</p>
                    <p className="text-4xl font-bold text-orange-600">{careerPaths.length}</p>
                  </div>
                  <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center">
                    <MapPin className="w-7 h-7 text-orange-600" />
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
                    <p className="text-sm font-medium text-gray-600 mb-2">Most Recent</p>
                    <p className="text-lg font-bold text-blue-600">
                      {careerPaths.length > 0 ? formatDate(careerPaths[0].generatedAt) : '-'}
                    </p>
                  </div>
                  <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Calendar className="w-7 h-7 text-blue-600" />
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
                    <p className="text-sm font-medium text-gray-600 mb-2">Career Goals</p>
                    <p className="text-4xl font-bold text-green-600">
                      {new Set(careerPaths.map(p => p.targetRole)).size}
                    </p>
                  </div>
                  <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                    <Target className="w-7 h-7 text-green-600" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Career Paths List */}
            {careerPaths.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white border-2 border-gray-100 rounded-2xl p-16 text-center"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <MapPin className="w-10 h-10 text-orange-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-3">No Career Paths Yet</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto text-lg">
                  Generate your first career path to see personalized roadmaps and guidance
                </p>
                <button
                  onClick={() => navigate('/career-path')}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg shadow-orange-500/25 transition-all inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Create Career Path
                </button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" key={renderKey}>
                {careerPaths.map((path, index) => (
                  <motion.div
                    key={`${path.id}-${renderKey}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group"
                  >
                    <div className="bg-white border-2 border-gray-100 rounded-2xl hover:border-orange-300 hover:shadow-xl transition-all p-6">
                      {/* Header */}
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-7 h-7 text-white" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                            <Briefcase className="w-4 h-4" />
                            <span className="truncate">From: <span className="font-medium text-gray-900">{path.currentRole}</span></span>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <Target className="w-5 h-5 text-orange-600" />
                            <h3 className="text-xl font-bold text-gray-900 truncate">{path.targetRole}</h3>
                          </div>
                        </div>
                      </div>

                      {/* Info Grid */}
                      <div className="space-y-3 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Clock className="w-4 h-4 text-purple-600" />
                          </div>
                          <span className="text-gray-600">Timeline:</span>
                          <span className="font-semibold text-purple-600">{path.estimatedTimeline}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Calendar className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="text-gray-600">Generated:</span>
                          <span className="font-semibold text-gray-700">{formatDate(path.generatedAt)}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </div>
                          <span className="text-gray-600">Steps:</span>
                          <span className="font-semibold text-gray-700">{path.careerRoadmap?.length || 0} milestones</span>
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="mb-4 pb-4 border-b-2 border-gray-100">
                        <p className="text-xs font-semibold text-gray-700 mb-2">Your Skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {path.currentSkills.slice(0, 5).map((skill, idx) => (
                            <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-lg">
                              {skill}
                            </span>
                          ))}
                          {path.currentSkills.length > 5 && (
                            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-lg">
                              +{path.currentSkills.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => navigate(`/career-path/${path.id}`)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-xl transition-all"
                        >
                          <Eye className="w-4 h-4" />
                          View Roadmap
                        </button>
                        <button
                          onClick={() => handleDelete(path.id)}
                          className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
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

export default CareerPathHistoryPage;
