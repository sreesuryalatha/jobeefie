import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Target,
  Lightbulb,
  Award,
  Clock,
  ChevronDown,
  ChevronUp,
  BookOpen,
  ArrowRight,
  Brain,
  Shield,
  Zap,
  X,
} from 'lucide-react';
import API from '@/services/api';
import { authService } from '@/services/auth';
import { useToast } from '@/components/ui/use-toast';

const ApplicationFitAnalysis = ({ jobId, isOpen, onClose }) => {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { toast } = useToast();
  const currentUser = authService.getCurrentUser();

  React.useEffect(() => {
    // Only fetch if dialog is open, no analysis cached, and user is authorized
    if (isOpen && !analysis && !isLoading && currentUser && (currentUser.role === 'student' || currentUser.role === 'employee')) {
      fetchAnalysis();
    }
  }, [isOpen, jobId]);
  
  // Reset analysis when jobId changes
  React.useEffect(() => {
    setAnalysis(null);
  }, [jobId]);

  const fetchAnalysis = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching job fit analysis for job:', jobId);
      
      const response = await API.get(`/jobs/${jobId}/analyze-fit`);

      console.log('Analysis response:', response.data);

      if (response.data.success) {
        setAnalysis(response.data.data);
        console.log('Analysis data set:', JSON.stringify(response.data.data, null, 2));
      } else {
        console.error('Analysis failed:', response.data);
      }
    } catch (error) {
      console.error('Failed to fetch job fit analysis:', error);
      toast({
        title: 'Analysis Failed',
        description: error.response?.data?.message || 'Could not analyze job fit. Please try again.',
        variant: 'destructive',
      });
      setAnalysis(null);
    } finally {
      setIsLoading(false);
    }
  };

  const getFitColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    if (score >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getPriorityColor = (priority) => {
    if (priority === 'Critical' || priority === 'High') return 'bg-red-100 text-red-800';
    if (priority === 'Medium') return 'bg-yellow-100 text-yellow-800';
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto border-0 shadow-2xl bg-gradient-to-br from-blue-50 via-white to-purple-50 z-[9999]">
        <DialogHeader className="border-b border-blue-200 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                  AI Job Fit Analysis
                </DialogTitle>
                <DialogDescription className="text-base mt-1">
                  Personalized insights based on your profile and resume
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="relative mx-auto mb-4">
                <div className="h-16 w-16 rounded-full border-4 border-blue-200" />
                <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
              </div>
              <div className="flex items-center gap-2 text-blue-700 font-semibold justify-center">
                <Brain className="h-5 w-5 animate-pulse" />
                <p>AI is analyzing your fit for this role...</p>
              </div>
              <p className="text-sm text-slate-500 mt-2">This may take a few seconds</p>
            </div>
          </div>
        ) : analysis ? (
          <div className="space-y-6 pt-4">
                {/* Overall Fit Score */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className={`p-6 rounded-xl ${getFitColor(analysis.overallFitScore)} border-2`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium opacity-80">Overall Fit</span>
                      <Target className="h-5 w-5" />
                    </div>
                    <div className="text-4xl font-bold">{analysis.overallFitScore}%</div>
                    <div className="text-sm mt-1 font-semibold">{analysis.fitLevel}</div>
                  </div>

                  <div className={`p-6 rounded-xl ${getFitColor(analysis.matchPercentage)} border-2`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium opacity-80">Skills Match</span>
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="text-4xl font-bold">{analysis.matchPercentage}%</div>
                    <div className="text-sm mt-1 font-semibold">
                      {analysis.skillsAnalysis?.matchingSkills?.length || 0} skills matched
                    </div>
                  </div>

                  <div className="p-6 rounded-xl bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-purple-700">Experience Match</span>
                      <Award className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="text-4xl font-bold text-purple-700">
                      {analysis.experienceMatch || 'N/A'}
                    </div>
                    <div className="text-sm mt-1 font-semibold text-purple-600">
                      Based on your profile
                    </div>
                  </div>
                </div>

                {/* Matching Skills Display */}
                {analysis.skillsAnalysis?.matchingSkills && analysis.skillsAnalysis.matchingSkills.length > 0 && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-5 rounded-xl border-2 border-green-200">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-2 bg-green-500 rounded-lg">
                        <Zap className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="font-bold text-lg text-green-900">Your Matching Skills</h3>
                      <Badge className="bg-green-500 text-white">
                        {analysis.skillsAnalysis.matchingSkills.length} Skills
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysis.skillsAnalysis.matchingSkills.map((skill, index) => (
                        <Badge 
                          key={index} 
                          className="bg-green-100 text-green-800 border border-green-300 px-3 py-1.5 text-sm"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1 inline" />
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resume Insights - if available */}
                {(analysis.resumeScore || analysis.atsScore) && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-2 bg-blue-500 rounded-lg">
                        <Shield className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="font-bold text-lg text-blue-900">Resume Insights</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {analysis.resumeScore && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <div className="text-xs text-blue-600 font-medium mb-1">Resume Score</div>
                          <div className="text-2xl font-bold text-blue-900">{analysis.resumeScore}/100</div>
                        </div>
                      )}
                      {analysis.atsScore && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <div className="text-xs text-blue-600 font-medium mb-1">ATS Score</div>
                          <div className="text-2xl font-bold text-blue-900">{analysis.atsScore}/100</div>
                        </div>
                      )}
                      {analysis.interviewScore && (
                        <div className="bg-white p-4 rounded-lg border border-blue-200">
                          <div className="text-xs text-blue-600 font-medium mb-1">Interview Avg</div>
                          <div className="text-2xl font-bold text-blue-900">{analysis.interviewScore}%</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Data Source Indicator */}
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div className="flex items-start gap-3">
                    <Brain className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-slate-700">
                      <span className="font-semibold text-slate-900">Analysis based on: </span>
                      <span>
                        {analysis.dataSource?.resume && 'Your uploaded resume, '}
                        {analysis.dataSource?.interviews && 'Mock interview performance, '}
                        {analysis.dataSource?.learning && 'Skill-up programs, '}
                        {analysis.dataSource?.profile && 'Your profile data'}
                        {!analysis.dataSource && 'Your profile and available data'}
                      </span>
                    </div>
                  </div>
                </div>





                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowDetails(!showDetails)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {showDetails ? 'Hide' : 'View'} Detailed Analysis
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>

                <AnimatePresence>
                  {showDetails && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-6"
                    >
                      {/* Strengths */}
                      {analysis.strengths && analysis.strengths.length > 0 && (
                        <div className="bg-white p-5 rounded-xl border-2 border-slate-200">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-green-100 rounded-lg">
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            </div>
                            <h3 className="font-bold text-lg">Your Strengths</h3>
                          </div>
                          <div className="space-y-3">
                            {analysis.strengths.map((strength, index) => (
                              <div key={index} className="p-4 bg-green-50 rounded-lg border border-green-200">
                                <h4 className="font-semibold text-green-900 mb-1">{strength.title}</h4>
                                <p className="text-sm text-green-800 mb-2">{strength.description}</p>
                                <p className="text-xs text-green-700 italic">
                                  <span className="font-semibold">Why it matters:</span> {strength.relevance}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Weaknesses/Areas for Improvement */}
                      {analysis.weaknesses && analysis.weaknesses.length > 0 && (
                        <div className="bg-white p-5 rounded-xl border-2 border-slate-200">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-yellow-100 rounded-lg">
                              <AlertTriangle className="h-5 w-5 text-yellow-600" />
                            </div>
                            <h3 className="font-bold text-lg">Areas for Improvement</h3>
                          </div>
                          <div className="space-y-3">
                            {analysis.weaknesses.map((weakness, index) => (
                              <div key={index} className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                <h4 className="font-semibold text-yellow-900 mb-1">{weakness.title}</h4>
                                <p className="text-sm text-yellow-800 mb-2">{weakness.description}</p>
                                <p className="text-xs text-yellow-700 italic">
                                  <span className="font-semibold">Impact:</span> {weakness.impact}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Missing Skills */}
                      {analysis.skillsAnalysis?.missingSkills && analysis.skillsAnalysis.missingSkills.length > 0 && (
                        <div className="bg-white p-5 rounded-xl border-2 border-slate-200">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-red-100 rounded-lg">
                              <XCircle className="h-5 w-5 text-red-600" />
                            </div>
                            <h3 className="font-bold text-lg">Skills You Need to Learn</h3>
                          </div>
                          <div className="space-y-3">
                            {analysis.skillsAnalysis.missingSkills.map((skill, index) => (
                              <div key={index} className="p-4 bg-red-50 rounded-lg border border-red-200">
                                <div className="flex items-start justify-between mb-2">
                                  <h4 className="font-semibold text-red-900">{skill.skill}</h4>
                                  <Badge className={getPriorityColor(skill.priority)}>
                                    {skill.priority}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-red-800">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    <span>{skill.learningTime}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <BookOpen className="h-4 w-4" />
                                    <span>{skill.resources}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recommendations */}
                      {analysis.recommendations && analysis.recommendations.length > 0 && (
                        <div className="bg-white p-5 rounded-xl border-2 border-slate-200">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-purple-100 rounded-lg">
                              <Lightbulb className="h-5 w-5 text-purple-600" />
                            </div>
                            <h3 className="font-bold text-lg">Recommendations</h3>
                          </div>
                          <div className="space-y-3">
                            {analysis.recommendations.map((rec, index) => (
                              <div key={index} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <Badge variant="outline" className="text-xs">
                                        {rec.category}
                                      </Badge>
                                      <Badge className={getPriorityColor(rec.priority)}>
                                        {rec.priority}
                                      </Badge>
                                    </div>
                                    <h4 className="font-semibold text-purple-900">{rec.title}</h4>
                                  </div>
                                </div>
                                <p className="text-sm text-purple-800 mb-2">{rec.description}</p>
                                <div className="flex items-center gap-1 text-xs text-purple-700">
                                  <Clock className="h-3 w-3" />
                                  <span>Time to implement: {rec.timeToImplement}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}



                      {/* Action Plan */}
                      {analysis.actionPlan && analysis.actionPlan.length > 0 && (
                        <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-5 rounded-xl border-2 border-slate-200">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-slate-700 rounded-lg">
                              <Target className="h-5 w-5 text-white" />
                            </div>
                            <h3 className="font-bold text-lg">Action Plan</h3>
                          </div>
                          <ul className="space-y-2">
                            {analysis.actionPlan.map((action, index) => (
                              <li key={index} className="text-sm text-slate-700 flex items-start gap-2">
                                <ArrowRight className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <p className="text-slate-700 font-medium">Unable to load analysis</p>
              <p className="text-sm text-slate-500 mt-2">Please try again</p>
              <Button 
                onClick={() => fetchAnalysis()} 
                className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600"
              >
                Retry Analysis
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ApplicationFitAnalysis;
