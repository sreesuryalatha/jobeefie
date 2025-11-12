import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import mlService from '../services/mlService';
import { Brain, Sparkles, TrendingUp, Target, Briefcase, BookOpen, DollarSign, BarChart3, Award, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';

const MLInsightsPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recommendations');
  const [jobRecommendations, setJobRecommendations] = useState([]);
  const [programRecommendations, setProgramRecommendations] = useState([]);
  const [engagementScore, setEngagementScore] = useState(null);
  const [careerSuccess, setCareerSuccess] = useState(null);
  const [skillDemand, setSkillDemand] = useState(null);

  useEffect(() => {
    fetchMLData();
  }, []);

  const fetchMLData = async () => {
    try {
      setLoading(true);
      const [jobs, programs, engagement, career, skills] = await Promise.all([
        mlService.getJobRecommendations('hybrid', 6).catch(() => ({ recommendations: [] })),
        mlService.getProgramRecommendations('hybrid', 6).catch(() => ({ recommendations: [] })),
        mlService.getEngagementScore().catch(() => null),
        mlService.predictCareerSuccess().catch(() => null),
        mlService.getSkillDemandForecast().catch(() => null)
      ]);

      setJobRecommendations(jobs.recommendations || []);
      setProgramRecommendations(programs.recommendations || []);
      setEngagementScore(engagement);
      setCareerSuccess(career);
      setSkillDemand(skills);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load ML insights');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 text-purple-600 animate-pulse mx-auto mb-4" />
          <p className="text-xl font-semibold text-gray-700">Loading AI Insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Brain className="w-10 h-10 text-purple-600" />
            <Sparkles className="w-6 h-6 text-yellow-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3">
            AI-Powered Career Insights
          </h1>
          <p className="text-gray-600 text-lg">Personalized recommendations powered by machine learning</p>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {engagementScore && (
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <Zap className="w-8 h-8 text-orange-500" />
                <span className="text-3xl font-bold text-orange-600">{engagementScore.engagementScore}</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">Engagement Score</h3>
              <p className="text-sm text-gray-600">{engagementScore.message}</p>
            </div>
          )}
          
          {careerSuccess && (
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <Target className="w-8 h-8 text-purple-500" />
                <span className="text-3xl font-bold text-purple-600">{Math.round(careerSuccess.successScore)}%</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">Success Probability</h3>
              <p className="text-sm text-gray-600">{careerSuccess.successLevel}</p>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <BarChart3 className="w-8 h-8 text-blue-500" />
              <span className="text-3xl font-bold text-blue-600">{jobRecommendations.length + programRecommendations.length}</span>
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">AI Recommendations</h3>
            <p className="text-sm text-gray-600">Jobs & Programs matched for you</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
              activeTab === 'recommendations'
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Sparkles className="w-4 h-4 inline mr-2" />
            Recommendations
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
              activeTab === 'skills'
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Award className="w-4 h-4 inline mr-2" />
            Top Skills
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all whitespace-nowrap ${
              activeTab === 'insights'
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Brain className="w-4 h-4 inline mr-2" />
            Career Insights
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'recommendations' && (
          <div className="space-y-8">
            {/* Jobs */}
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-purple-600" />
                Recommended Jobs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobRecommendations.map((rec, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-purple-300"
                    onClick={() => navigate(`/jobs/${rec.job.id}`)}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800 mb-1">{rec.job.title}</h3>
                        <p className="text-sm text-gray-600">{rec.job.companyName}</p>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">{rec.matchScore}%</div>
                    </div>
                    <div className="text-sm text-gray-600 mb-3">
                      {rec.job.location} • {rec.job.employmentType}
                    </div>
                    {rec.job.salaryMin && (
                      <div className="text-sm font-semibold text-green-600">
                        ${rec.job.salaryMin.toLocaleString()} - ${(rec.job.salaryMax || rec.job.salaryMin * 1.3).toLocaleString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Programs */}
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-600" />
                Recommended Programs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {programRecommendations.map((rec, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-blue-300"
                    onClick={() => navigate(`/skillup-programs/${rec.program.id}`)}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-lg text-gray-800 flex-1">{rec.program.title}</h3>
                      <div className="text-2xl font-bold text-blue-600 ml-2">{rec.matchScore}%</div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{rec.program.description}</p>
                    <div className="flex gap-2 text-sm mb-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs">{rec.program.level}</span>
                      <span className="text-gray-600">{rec.program.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && skillDemand && (
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Top In-Demand Skills</h2>
            <div className="space-y-4">
              {skillDemand.skills?.skills?.slice(0, 10).map((skill, idx) => (
                <div key={idx} className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl">
                  <div className="text-2xl font-bold text-purple-600 w-8">{idx + 1}</div>
                  <div className="flex-1">
                    <div className="font-semibold text-lg text-gray-800 capitalize">{skill.skill}</div>
                    <div className="flex gap-4 text-sm text-gray-600 mt-1">
                      <span>Demand: {skill.currentDemand} jobs</span>
                      <span>Growth: +{skill.growthRate.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-blue-600">
                    Projected: {skill.projectedDemand}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'insights' && careerSuccess && (
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Career Success Profile</h2>
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-semibold text-gray-700">Overall Success Score</span>
                <span className="text-4xl font-bold text-purple-600">{Math.round(careerSuccess.successScore)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="h-4 rounded-full bg-gradient-to-r from-purple-600 to-blue-600"
                  style={{ width: `${careerSuccess.successScore}%` }}
                ></div>
              </div>
            </div>

            {careerSuccess.factors && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {Object.entries(careerSuccess.factors).map(([key, value]) => (
                  <div key={key} className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl">
                    <div className="text-sm text-gray-600 capitalize mb-1">
                      {key.replace('Score', '').replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-2xl font-bold text-purple-600">{value} pts</div>
                  </div>
                ))}
              </div>
            )}

            {careerSuccess.recommendations && careerSuccess.recommendations.length > 0 && (
              <div className="p-4 bg-yellow-50 rounded-xl border-l-4 border-yellow-400">
                <h3 className="font-semibold text-gray-800 mb-3">Recommendations</h3>
                <ul className="space-y-2">
                  {careerSuccess.recommendations.map((rec, idx) => (
                    <li key={idx} className="text-gray-700 flex items-start gap-2">
                      <span className="text-yellow-600 mt-1">→</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MLInsightsPage;
