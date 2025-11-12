import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { careerPathService } from '@/lib/careerPath';
import { toast } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import {
  MapPin, Target, TrendingUp, Award, Book, Briefcase, DollarSign,
  Clock, ArrowLeft, Loader2, GraduationCap, Play, MessageSquare,
  FolderGit2, Lightbulb
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CareerPathAnimation from '../components/careerPath/CareerPathAnimation';
import RoadmapView from '../components/careerPath/RoadmapView';
import SkillsGapView from '../components/careerPath/SkillsGapView';
import MilestonesView from '../components/careerPath/MilestonesView';
import SalaryView from '../components/careerPath/SalaryView';
import CertificationsView from '../components/careerPath/CertificationsView';
import ResourcesView from '../components/careerPath/ResourcesView';
import InterviewPrepView from '../components/careerPath/InterviewPrepView';
import PortfolioProjectsView from '../components/careerPath/PortfolioProjectsView';
import InsightsView from '../components/careerPath/InsightsView';

const CareerPathRoadmapPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [careerPath, setCareerPath] = useState(null);
  const [activeTab, setActiveTab] = useState('roadmap');
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    fetchCareerPath();
  }, [id]);

  const fetchCareerPath = async () => {
    try {
      console.log('🔍 Fetching career path with ID:', id);
      
      const response = await careerPathService.getCareerPathById(id);

      console.log('📊 Career path response:', response);

      if (response.success) {
        setCareerPath(response.careerPath);
        console.log('✅ Career path loaded successfully');
      } else {
        console.warn('⚠️ Response success was false');
        toast.error('Career path not found');
        navigate('/career-path/history');
      }
    } catch (error) {
      console.error('❌ Fetch career path error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      if (error.response?.status === 404) {
        toast.error('Career path not found');
      } else if (error.response?.status === 401) {
        toast.error('Please login to view career path');
      } else {
        toast.error('Failed to load career path');
      }
      
      navigate('/career-path/history');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-16 h-16 text-orange-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 text-lg font-medium">Loading your career path...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!careerPath) {
    return null;
  }

  const tabs = [
    { id: 'roadmap', label: 'Career Roadmap', icon: MapPin },
    { id: 'skills', label: 'Skills Gap', icon: Award },
    { id: 'milestones', label: 'Milestones', icon: Target },
    { id: 'salary', label: 'Salary', icon: DollarSign },
    { id: 'certifications', label: 'Certifications', icon: GraduationCap },
    { id: 'resources', label: 'Resources', icon: Book },
    { id: 'interview', label: 'Interview Prep', icon: MessageSquare },
    { id: 'portfolio', label: 'Portfolio Projects', icon: FolderGit2 },
    { id: 'insights', label: 'Market Insights', icon: Lightbulb },
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Button */}
          <button
            onClick={() => navigate('/career-path')}
            className="flex items-center text-orange-600 hover:text-orange-700 mb-6 font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Planner
          </button>

          {/* Header Card */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 mb-8">
            {/* Left Section - Roles (70% width) */}
            <div className="flex flex-col lg:flex-row gap-8 mb-8">
              <div className="flex-1 lg:w-[60%] space-y-8">
                {/* Current Role */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Briefcase className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-500 font-medium">Current Role</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">
                    {careerPath.currentRole}
                  </h2>
                </div>
                
                {/* Target Role */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-orange-600" />
                    <span className="text-sm text-gray-500 font-medium">Target Role</span>
                  </div>
                  <h2 className="text-3xl font-bold text-orange-600">
                    {careerPath.targetRole}
                  </h2>
                </div>
              </div>
              
              {/* Right Section - Info (30% width) */}
              <div className="lg:w-[40%] flex flex-col gap-4">
                {/* Timeline */}
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-1" />
                    <p className="text-sm font-medium text-gray-900 leading-relaxed">
                      {careerPath.estimatedTimeline}
                    </p>
                  </div>
                </div>
                
                {/* Experience Level */}
                <div className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700">
                    {careerPath.experienceLevel} Level
                  </span>
                </div>
                
                {/* Animation Button */}
                <button
                  onClick={() => setShowAnimation(true)}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold transition-all shadow-sm hover:shadow-md"
                >
                  <Play className="w-5 h-5" />
                  Show Animation
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-white border border-gray-200 rounded-xl p-2 mb-8 shadow-sm">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all ${
                      activeTab === tab.id
                        ? 'bg-orange-600 text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'roadmap' && (
              <RoadmapView 
                roadmap={careerPath.careerRoadmap} 
                careerAdvice={careerPath.careerAdvice} 
                industryTrends={careerPath.industryTrends} 
                networkingTips={careerPath.networkingTips} 
              />
            )}
            {activeTab === 'skills' && (
              <SkillsGapView analysis={careerPath.skillsGapAnalysis} />
            )}
            {activeTab === 'milestones' && (
              <MilestonesView milestones={careerPath.milestones} />
            )}
            {activeTab === 'salary' && (
              <SalaryView progression={careerPath.salaryProgression} />
            )}
            {activeTab === 'certifications' && (
              <CertificationsView certifications={careerPath.requiredCertifications} />
            )}
            {activeTab === 'resources' && (
              <ResourcesView resources={careerPath.learningResources} />
            )}
            {activeTab === 'interview' && (
              <InterviewPrepView interviewPreparation={careerPath.interviewPreparation} />
            )}
            {activeTab === 'portfolio' && (
              <PortfolioProjectsView portfolioProjects={careerPath.portfolioProjects} />
            )}
            {activeTab === 'insights' && (
              <InsightsView 
                mentorshipGuidance={careerPath.mentorshipGuidance}
                commonPitfalls={careerPath.commonPitfalls}
                alternativePaths={careerPath.alternativePaths}
                marketDemandScore={careerPath.marketDemandScore}
                industryGrowthRate={careerPath.industryGrowthRate}
                remoteWorkPotential={careerPath.remoteWorkPotential}
                workLifeBalance={careerPath.workLifeBalance}
                keyIndustryTools={careerPath.keyIndustryTools}
              />
            )}
          </div>
        </div>
      </div>
      <Footer />

      {/* Career Path Animation */}
      <AnimatePresence>
        {showAnimation && careerPath && (
          <CareerPathAnimation 
            careerPath={careerPath} 
            onComplete={() => setShowAnimation(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default CareerPathRoadmapPage;
