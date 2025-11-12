import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '@/services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  ArrowLeft,
  FileText,
  Target,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
  Lightbulb,
  AlertCircle,
  Award,
  Calendar,
  BarChart3,
  Loader2
} from 'lucide-react';

const ResumeAnalysisDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalysisDetails();
  }, [id]);

  const fetchAnalysisDetails = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/resume-analyzer/history/${id}`);

      if (response.data.success) {
        setAnalysis(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching analysis:', err);
      setError(err.response?.data?.message || 'Failed to load analysis details');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-orange-500 to-amber-600';
    return 'from-red-500 to-pink-600';
  };

  const getSectionColor = (score) => {
    if (score >= 8) return 'text-green-600 bg-green-100';
    if (score >= 5) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <div className="flex-grow py-8 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-orange-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-600 font-medium">Loading analysis details...</p>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <div className="flex-grow py-8 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-200">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">Analysis Not Found</h2>
              <p className="text-gray-600 mb-6">{error || 'The analysis you are looking for does not exist.'}</p>
              <button
                onClick={() => navigate('/resume-analysis-history')}
                className="px-6 py-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300"
              >
                Back to History
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex-grow py-8 px-4">
        <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/resume-analysis-history')}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to History</span>
        </button>

        {/* Header */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-8 h-8 text-orange-600" />
                <h1 className="text-3xl font-semibold text-gray-900">{analysis.fileName}</h1>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">{analysis.targetRole}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>
                    {new Date(analysis.analyzedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Score Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 border border-orange-200">
              <p className="text-sm text-orange-700 mb-2 font-medium">Overall Score</p>
              <p className={`text-4xl font-semibold bg-gradient-to-r ${getScoreColor(analysis.overallScore)} bg-clip-text text-transparent`}>
                {analysis.overallScore}%
              </p>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-5 border border-amber-200">
              <p className="text-sm text-amber-700 mb-2 font-medium">Role Match</p>
              <p className={`text-4xl font-semibold bg-gradient-to-r ${getScoreColor(analysis.matchPercentage)} bg-clip-text text-transparent`}>
                {analysis.matchPercentage}%
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 border border-green-200">
              <p className="text-sm text-green-700 mb-2 font-medium">ATS Score</p>
              <p className={`text-4xl font-semibold bg-gradient-to-r ${getScoreColor(analysis.atsScore)} bg-clip-text text-transparent`}>
                {analysis.atsScore}%
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 border border-orange-200">
              <p className="text-sm text-orange-700 mb-2 font-medium">Readability</p>
              <p className="text-4xl font-semibold text-orange-600">
                {analysis.readabilityScore}/10
              </p>
            </div>
          </div>
        </div>

        {/* Summary */}
        {analysis.summary && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-orange-600" />
              Summary
            </h2>
            <p className="text-gray-700 leading-relaxed text-base">{analysis.summary}</p>
          </div>
        )}

        {/* Career Advice */}
        {analysis.careerAdvice && (
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl shadow-md border-2 border-orange-200 p-6 md:p-8 mb-6">
            <h2 className="text-xl font-semibold text-orange-900 mb-4 flex items-center gap-2">
              <Lightbulb className="w-6 h-6 text-orange-600" />
              Career Advice
            </h2>
            <p className="text-orange-900 leading-relaxed text-base">{analysis.careerAdvice}</p>
          </div>
        )}

        {/* Section Scores */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Section Analysis</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(analysis.sections).map(([section, score]) => (
              <div key={section} className="text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${getSectionColor(score)} font-semibold text-xl mb-2`}>
                  {score}
                </div>
                <p className="text-sm text-gray-700 capitalize font-medium">{section}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths */}
        {analysis.strengths && analysis.strengths.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-green-600" />
              Strengths
            </h2>
            <ul className="space-y-3">
              {analysis.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700 leading-relaxed text-base">{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Weaknesses */}
        {analysis.weaknesses && analysis.weaknesses.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingDown className="w-6 h-6 text-red-600" />
              Areas for Improvement
            </h2>
            <ul className="space-y-3">
              {analysis.weaknesses.map((weakness, index) => (
                <li key={index} className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700 leading-relaxed text-base">{weakness}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Missing Skills */}
        {analysis.missingSkills && analysis.missingSkills.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-orange-600" />
              Missing Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {analysis.missingSkills.map((skill, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {analysis.recommendations && analysis.recommendations.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="w-6 h-6 text-orange-600" />
              Recommendations
            </h2>
            <ul className="space-y-3">
              {analysis.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-semibold text-sm mt-0.5">
                    {index + 1}
                  </div>
                  <span className="text-gray-700 leading-relaxed text-base">{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Keyword Analysis */}
        {analysis.keywordAnalysis && (
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Present Keywords */}
            {analysis.keywordAnalysis.presentKeywords && analysis.keywordAnalysis.presentKeywords.length > 0 && (
              <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Present Keywords
                </h2>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywordAnalysis.presentKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Missing Keywords */}
            {analysis.keywordAnalysis.missingKeywords && analysis.keywordAnalysis.missingKeywords.length > 0 && (
              <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 md:p-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  Missing Keywords
                </h2>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywordAnalysis.missingKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ATS Status */}
        <div className={`rounded-2xl shadow-md border-2 p-6 md:p-8 ${
          analysis.atsFriendly 
            ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' 
            : 'bg-gradient-to-br from-red-50 to-pink-50 border-red-200'
        }`}>
          <div className="flex items-center gap-3">
            {analysis.atsFriendly ? (
              <>
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <div>
                  <h3 className="text-xl font-semibold text-green-900">ATS Friendly</h3>
                  <p className="text-green-800 leading-relaxed text-base">Your resume is optimized for Applicant Tracking Systems</p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-8 h-8 text-red-600" />
                <div>
                  <h3 className="text-xl font-semibold text-red-900">ATS Optimization Needed</h3>
                  <p className="text-red-800 leading-relaxed text-base">Your resume may not pass through Applicant Tracking Systems effectively</p>
                </div>
              </>
            )}
          </div>
        </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ResumeAnalysisDetailPage;
