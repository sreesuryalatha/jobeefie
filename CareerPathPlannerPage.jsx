import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerPathService } from '@/lib/careerPath';
import { toast } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  Target, 
  Briefcase, 
  Award, 
  TrendingUp, 
  MapPin, 
  Building2, 
  Sparkles, 
  Loader2,
  History,
  ChevronRight,
  ArrowRight,
  CheckCircle,
  Zap,
  BarChart3,
  BookOpen,
  Users
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CareerPathAnimation from '../components/careerPath/CareerPathAnimation';

const CareerPathPlannerPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [generatedCareerPath, setGeneratedCareerPath] = useState(null);
  const [formData, setFormData] = useState({
    currentRole: '',
    targetRole: '',
    currentSkills: '',
    experienceLevel: 'fresher',
    currentSalary: '',
    targetSalary: '',
    preferredIndustry: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.currentRole || !formData.targetRole || !formData.currentSkills) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      console.log('🚀 Generating career path with data:', formData);
      
      const skillsArray = formData.currentSkills
        .split(',')
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);

      const response = await careerPathService.generateCareerPath({
        ...formData,
        currentSkills: skillsArray
      });

      console.log('✅ Career path response:', response);

      if (response.success) {
        const careerPath = response.careerPath;
        console.log('📋 Career path ID:', careerPath?.id);
        console.log('🎯 Career path data:', careerPath);
        
        if (!careerPath || !careerPath.id) {
          console.error('❌ Career path missing ID');
          toast.error('Career path generated but missing ID');
          setLoading(false);
          return;
        }
        
        toast.success('Career path generated successfully!');
        setGeneratedCareerPath(careerPath);
        setLoading(false);
        setShowAnimation(true);
        
        console.log('🎬 Animation should now show');
      } else {
        toast.error(response.message || 'Failed to generate career path');
        setLoading(false);
      }
    } catch (error) {
      console.error('❌ Generate career path error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      if (error.response?.status === 401) {
        toast.error('Please login to generate career path');
      } else if (error.response?.status === 500) {
        toast.error(error.response?.data?.message || 'AI service error. Please try again.');
      } else {
        toast.error(error.response?.data?.message || 'Failed to generate career path');
      }
      
      setLoading(false);
    }
  };

  const handleAnimationComplete = () => {
    console.log('🎬 Animation complete, navigating to roadmap');
    console.log('📋 Career path ID for navigation:', generatedCareerPath?.id);
    
    if (!generatedCareerPath || !generatedCareerPath.id) {
      console.error('❌ Cannot navigate - missing career path ID');
      toast.error('Error loading career path details');
      navigate('/career-path/history');
      return;
    }
    
    navigate(`/career-path/${generatedCareerPath.id}`);
  };

  const features = [
    { 
      icon: Target, 
      title: 'Personalized Roadmap', 
      description: 'Custom career path based on your goals and experience',
      color: 'orange'
    },
    { 
      icon: Award, 
      title: 'Skills Analysis', 
      description: 'Identify gaps and get learning recommendations',
      color: 'blue'
    },
    { 
      icon: TrendingUp, 
      title: 'Salary Insights', 
      description: 'Track potential earnings at each career stage',
      color: 'green'
    },
    { 
      icon: BookOpen, 
      title: 'Learning Resources', 
      description: 'Curated courses and certifications for your path',
      color: 'purple'
    }
  ];

  const stats = [
    { value: "10K+", label: "Career Paths Generated" },
    { value: "85%", label: "Career Transition Success" },
    { value: "50+", label: "Industries Covered" },
    { value: "100+", label: "Career Roles" }
  ];

  return (
    <>
      <Navbar />
      
      <div className="min-h-screen bg-white">
        {/* Hero Section - Reduced Height */}
        <section className="relative bg-gradient-to-br from-orange-50 via-white to-orange-50/30 overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle, #f97316 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }} />
          </div>

          <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <div className="max-w-6xl mx-auto">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                {/* Left Content */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold mb-4">
                    <Sparkles className="w-4 h-4" />
                    AI-Powered Career Planning
                  </div>
                  
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-4 leading-tight">
                    Plan Your
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600 mt-2">
                      Career Journey
                    </span>
                  </h1>
                  
                  <p className="text-lg md:text-xl text-gray-600 mb-5 leading-relaxed">
                    Get personalized roadmaps, skill gap analysis, and salary insights powered by AI to accelerate your career growth.
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-4 gap-3 mb-5">
                    {stats.map((stat, idx) => (
                      <div key={idx} className="text-center">
                        <div className="text-xl md:text-2xl font-bold text-orange-600">{stat.value}</div>
                        <div className="text-xs text-gray-600 mt-1">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Buttons - Reduced Size */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => document.getElementById('planner-form')?.scrollIntoView({ behavior: 'smooth' })}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl text-base font-semibold shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2"
                    >
                      Start Planning
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => navigate('/career-path/history')}
                      className="border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 px-6 py-3 rounded-xl text-base font-semibold transition-all flex items-center gap-2"
                    >
                      View History
                    </button>
                  </div>
                </motion.div>

                {/* Right Visual */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="hidden md:block"
                >
                  <div className="relative">
                    {/* Main Card */}
                    <div className="bg-white rounded-2xl shadow-2xl p-6 border-2 border-gray-100">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                          <MapPin className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">Your Career Path</div>
                          <div className="text-sm text-gray-500">From Junior to Senior</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        {[
                          { role: 'Junior Developer', status: 'completed', color: 'green' },
                          { role: 'Mid-Level Developer', status: 'current', color: 'orange' },
                          { role: 'Senior Developer', status: 'upcoming', color: 'gray' },
                          { role: 'Lead Developer', status: 'upcoming', color: 'gray' }
                        ].map((stage, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              stage.status === 'completed' ? 'bg-green-100' :
                              stage.status === 'current' ? 'bg-orange-100' :
                              'bg-gray-100'
                            }`}>
                              {stage.status === 'completed' ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <div className={`w-3 h-3 rounded-full ${
                                  stage.status === 'current' ? 'bg-orange-600' : 'bg-gray-400'
                                }`} />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className={`font-medium ${
                                stage.status === 'current' ? 'text-orange-600' : 'text-gray-700'
                              }`}>
                                {stage.role}
                              </div>
                              <div className="text-xs text-gray-500 capitalize">{stage.status}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Floating Badge */}
                    <div className="absolute -right-4 -bottom-4 bg-white rounded-xl shadow-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <BarChart3 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="text-xl font-bold text-blue-600">4 Years</div>
                          <div className="text-xs text-gray-500">Timeline</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 px-4 bg-white border-y border-gray-100">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Everything You Need to Succeed
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Comprehensive tools and insights for your career growth
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white border-2 border-gray-100 rounded-2xl p-6 hover:border-orange-300 hover:shadow-xl transition-all group"
                >
                  <div className={`w-14 h-14 bg-${feature.color}-100 rounded-xl flex items-center justify-center text-${feature.color}-600 mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Form Section */}
        <section id="planner-form" className="py-16 px-4 bg-gray-50">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  Build Your Career Roadmap
                </h2>
                <p className="text-lg text-gray-600">
                  Fill in your details to get started
                </p>
              </div>

              <div className="bg-white border-0 shadow-2xl rounded-2xl p-8 md:p-12">
                <form onSubmit={handleSubmit} className="space-y-8">
                  
                  {/* Current Role */}
                  <div>
                    <label className="flex items-center text-base font-semibold text-gray-900 mb-3">
                      <Briefcase className="w-5 h-5 mr-2 text-orange-600" />
                      Current Role <span className="text-orange-600 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="currentRole"
                      value={formData.currentRole}
                      onChange={handleChange}
                      placeholder="e.g., Junior Frontend Developer"
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-base outline-none"
                      required
                    />
                  </div>

                  {/* Target Role */}
                  <div>
                    <label className="flex items-center text-base font-semibold text-gray-900 mb-3">
                      <Target className="w-5 h-5 mr-2 text-orange-600" />
                      Target Role <span className="text-orange-600 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="targetRole"
                      value={formData.targetRole}
                      onChange={handleChange}
                      placeholder="e.g., Senior Full Stack Engineer"
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-base outline-none"
                      required
                    />
                  </div>

                  {/* Current Skills */}
                  <div>
                    <label className="flex items-center text-base font-semibold text-gray-900 mb-3">
                      <Award className="w-5 h-5 mr-2 text-orange-600" />
                      Current Skills <span className="text-orange-600 ml-1">*</span>
                    </label>
                    <textarea
                      name="currentSkills"
                      value={formData.currentSkills}
                      onChange={handleChange}
                      placeholder="JavaScript, React, Node.js, Git, MongoDB (comma-separated)"
                      rows="4"
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-base resize-none outline-none"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-2">Separate each skill with a comma</p>
                  </div>

                  {/* Experience Level */}
                  <div>
                    <label className="flex items-center text-base font-semibold text-gray-900 mb-3">
                      <TrendingUp className="w-5 h-5 mr-2 text-orange-600" />
                      Experience Level <span className="text-orange-600 ml-1">*</span>
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {[
                        { value: 'fresher', label: 'Fresher', desc: '0-1 yrs', icon: '🌱' },
                        { value: 'junior', label: 'Junior', desc: '1-3 yrs', icon: '📚' },
                        { value: 'intermediate', label: 'Mid', desc: '3-5 yrs', icon: '📈' },
                        { value: 'senior', label: 'Senior', desc: '5-8 yrs', icon: '🎯' },
                        { value: 'expert', label: 'Expert', desc: '8+ yrs', icon: '🏆' }
                      ].map((level) => (
                        <button
                          key={level.value}
                          type="button"
                          onClick={() => setFormData({...formData, experienceLevel: level.value})}
                          className={`p-4 rounded-xl border-2 transition-all text-center ${
                            formData.experienceLevel === level.value
                              ? 'border-orange-500 bg-orange-50 shadow-md'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="text-2xl mb-1">{level.icon}</div>
                          <div className="font-bold text-sm text-gray-900">{level.label}</div>
                          <div className="text-xs text-gray-500">{level.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Salary Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-base font-semibold text-gray-900 mb-3">
                        Current Salary <span className="text-gray-400 text-sm font-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="currentSalary"
                        value={formData.currentSalary}
                        onChange={handleChange}
                        placeholder="e.g., ₹5,00,000"
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-base outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-base font-semibold text-gray-900 mb-3">
                        Target Salary <span className="text-gray-400 text-sm font-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="targetSalary"
                        value={formData.targetSalary}
                        onChange={handleChange}
                        placeholder="e.g., ₹15,00,000"
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-base outline-none"
                      />
                    </div>
                  </div>

                  {/* Preferred Industry */}
                  <div>
                    <label className="flex items-center text-base font-semibold text-gray-900 mb-3">
                      <Building2 className="w-5 h-5 mr-2 text-gray-600" />
                      Preferred Industry <span className="text-gray-400 text-sm font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      name="preferredIndustry"
                      value={formData.preferredIndustry}
                      onChange={handleChange}
                      placeholder="e.g., FinTech, E-commerce, Healthcare, SaaS"
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-base outline-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-lg font-bold rounded-xl shadow-xl shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating Your Path...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Generate Career Path
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Benefits */}
              <div className="mt-8 bg-orange-50 border-2 border-orange-100 rounded-2xl p-8">
                <h3 className="font-bold text-xl text-gray-900 mb-6 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-orange-600" />
                  What You'll Receive
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    'Step-by-step career roadmap with realistic timelines',
                    'Detailed skills gap analysis with learning resources',
                    'Salary progression predictions for each stage',
                    'Required certifications and cost estimates',
                    'Industry trends and market insights',
                    'Networking strategies and mentor recommendations'
                  ].map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      <Footer />
      
      {/* Career Path Animation */}
      <AnimatePresence>
        {showAnimation && generatedCareerPath && (
          <>
            {console.log('🎬 Rendering CareerPathAnimation component', {
              careerPathId: generatedCareerPath.id,
              hasRoadmap: !!generatedCareerPath.careerRoadmap,
              roadmapLength: generatedCareerPath.careerRoadmap?.length
            })}
            <CareerPathAnimation 
              careerPath={generatedCareerPath} 
              onComplete={handleAnimationComplete}
            />
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default CareerPathPlannerPage;
