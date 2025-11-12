import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { 
  Video, 
  Calendar, 
  Clock, 
  Zap, 
  ChevronRight,
  Loader2,
  Sparkles,
  Target,
  TrendingUp,
  Award,
  CheckCircle,
  ArrowRight,
  Play,
  BarChart3,
  MessageSquare,
  Mic
} from 'lucide-react';
import API from '@/services/api';
import { authService } from '@/services/auth';
import { useToast } from '@/components/ui/use-toast';

const MockInterviewPage = () => {
  const [formData, setFormData] = useState({
    jobRole: '',
    experienceLevel: 'fresher',
    totalQuestions: 10,
    isInstant: true,
    scheduledAt: '',
  });
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await API.get('/mock-interviews', {
        params: { limit: 5 }
      });
      if (response.data.success) {
        setHistory(response.data.data.interviews);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    
    if (!formData.jobRole.trim()) {
      toast({
        title: "Error",
        description: "Please enter the job role",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await API.post('/mock-interviews', formData);

      if (response.data.success) {
        toast({
          title: "Success",
          description: formData.isInstant 
            ? "Interview started! Preparing questions..." 
            : "Interview scheduled successfully!",
        });
        navigate(`/mock-interview/session/${response.data.data.interview.id}`);
      }
    } catch (error) {
      console.error('Error starting interview:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to start interview",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: 'bg-green-50 text-green-700 border-green-200',
      in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
      scheduled: 'bg-orange-50 text-orange-700 border-orange-200',
    };
    return styles[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  const features = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "Role-Specific Questions",
      description: "Get tailored questions based on your target role and experience level",
      color: "orange"
    },
    {
      icon: <Mic className="w-6 h-6" />,
      title: "Voice Recognition",
      description: "Answer naturally with real-time voice-to-text conversion",
      color: "blue"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Detailed Analytics",
      description: "Comprehensive performance metrics and improvement suggestions",
      color: "green"
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Instant Feedback",
      description: "Get AI-powered evaluation immediately after each answer",
      color: "purple"
    }
  ];

  const stats = [
    { value: "50K+", label: "Interviews Conducted" },
    { value: "95%", label: "Success Rate" },
    { value: "24/7", label: "Available" },
    { value: "100+", label: "Job Roles" }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      
      <main className="flex-grow">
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
                    AI-Powered Interview Practice
                  </div>
                  
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-4 leading-tight">
                    Master Your
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600 mt-2">
                      Interview Skills
                    </span>
                  </h1>
                  
                  <p className="text-lg md:text-xl text-gray-600 mb-5 leading-relaxed">
                    Practice with AI-generated interviews tailored to your role. Get instant feedback and improve your performance.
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
                    <Button
                      onClick={() => document.getElementById('start-form')?.scrollIntoView({ behavior: 'smooth' })}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 text-base font-semibold shadow-lg shadow-orange-500/25"
                    >
                      Start Free Interview
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                    
                    <Button
                      onClick={() => navigate('/mock-interview/history')}
                      variant="outline"
                      className="border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 px-6 py-3 text-base font-semibold"
                    >
                      View History
                    </Button>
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
                          <Video className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">Live Interview</div>
                          <div className="text-sm text-gray-500">In Progress...</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full w-3/4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full" />
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Question 6 of 8</span>
                          <span className="font-semibold text-orange-600">75% Complete</span>
                        </div>
                      </div>

                      <div className="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
                        <div className="flex items-start gap-2">
                          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                            <MessageSquare className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900 mb-1">Current Question</div>
                            <div className="text-sm text-gray-600">Tell me about a challenging project you worked on...</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Floating Stats */}
                    <div className="absolute -right-4 -bottom-4 bg-white rounded-xl shadow-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <div className="text-xl font-bold text-green-600">92%</div>
                          <div className="text-xs text-gray-500">Avg Score</div>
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
                Why Practice With Us?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Everything you need to ace your next interview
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
                >
                  <Card className="h-full border-2 border-gray-100 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group">
                    <CardContent className="p-6">
                      <div className={`w-14 h-14 bg-${feature.color}-100 rounded-xl flex items-center justify-center text-${feature.color}-600 mb-4 group-hover:scale-110 transition-transform`}>
                        {feature.icon}
                      </div>
                      <h3 className="font-bold text-lg text-gray-900 mb-2">{feature.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Interview Form Section */}
        <section id="start-form" className="py-16 px-4 bg-gray-50">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  Start Your Practice Session
                </h2>
                <p className="text-lg text-gray-600">
                  Customize your interview experience
                </p>
              </div>

              <Card className="border-0 shadow-2xl">
                <CardContent className="p-8 md:p-12">
                  <form onSubmit={handleStartInterview} className="space-y-8">
                    {/* Job Role */}
                    <div className="space-y-3">
                      <Label htmlFor="jobRole" className="text-base font-semibold text-gray-900">
                        Select Your Target Role
                      </Label>
                      <select
                        id="jobRole"
                        value={formData.jobRole}
                        onChange={(e) => handleInputChange('jobRole', e.target.value)}
                        className="w-full h-12 px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all bg-white text-gray-900 font-medium"
                        required
                      >
                        <option value="">Choose a role...</option>
                        
                        <optgroup label="💻 Computer Science & IT" className="font-bold">
                          <option value="Software Developer">Software Developer</option>
                          <option value="Frontend Developer">Frontend Developer</option>
                          <option value="Backend Developer">Backend Developer</option>
                          <option value="Full Stack Developer">Full Stack Developer</option>
                          <option value="Mobile App Developer">Mobile App Developer</option>
                          <option value="Data Scientist">Data Scientist</option>
                          <option value="Data Analyst">Data Analyst</option>
                          <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                          <option value="AI Engineer">AI Engineer</option>
                          <option value="DevOps Engineer">DevOps Engineer</option>
                          <option value="Cloud Engineer">Cloud Engineer</option>
                          <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                          <option value="Network Engineer">Network Engineer</option>
                          <option value="Database Administrator">Database Administrator</option>
                          <option value="QA Engineer">QA Engineer</option>
                          <option value="UI/UX Designer">UI/UX Designer</option>
                          <option value="Product Manager">Product Manager</option>
                          <option value="Business Analyst">Business Analyst</option>
                          <option value="System Administrator">System Administrator</option>
                        </optgroup>
                        
                        <optgroup label="⚡ Electronics & Electrical">
                          <option value="Electronics Engineer">Electronics Engineer</option>
                          <option value="Electrical Engineer">Electrical Engineer</option>
                          <option value="VLSI Design Engineer">VLSI Design Engineer</option>
                          <option value="Embedded Systems Engineer">Embedded Systems Engineer</option>
                          <option value="IoT Engineer">IoT Engineer</option>
                          <option value="Robotics Engineer">Robotics Engineer</option>
                          <option value="Power Systems Engineer">Power Systems Engineer</option>
                          <option value="Control Systems Engineer">Control Systems Engineer</option>
                          <option value="Signal Processing Engineer">Signal Processing Engineer</option>
                          <option value="Telecommunications Engineer">Telecommunications Engineer</option>
                        </optgroup>
                        
                        <optgroup label="🔧 Mechanical & Civil">
                          <option value="Mechanical Engineer">Mechanical Engineer</option>
                          <option value="Civil Engineer">Civil Engineer</option>
                          <option value="Structural Engineer">Structural Engineer</option>
                          <option value="Automotive Engineer">Automotive Engineer</option>
                          <option value="Manufacturing Engineer">Manufacturing Engineer</option>
                          <option value="Production Engineer">Production Engineer</option>
                          <option value="Quality Engineer">Quality Engineer</option>
                          <option value="Industrial Engineer">Industrial Engineer</option>
                          <option value="Aerospace Engineer">Aerospace Engineer</option>
                          <option value="Construction Manager">Construction Manager</option>
                        </optgroup>
                        
                        <optgroup label="📊 Management & MBA">
                          <option value="Business Development Manager">Business Development Manager</option>
                          <option value="Operations Manager">Operations Manager</option>
                          <option value="Project Manager">Project Manager</option>
                          <option value="Program Manager">Program Manager</option>
                          <option value="Strategy Consultant">Strategy Consultant</option>
                          <option value="Management Consultant">Management Consultant</option>
                          <option value="Supply Chain Manager">Supply Chain Manager</option>
                          <option value="Logistics Manager">Logistics Manager</option>
                          <option value="Risk Manager">Risk Manager</option>
                          <option value="General Manager">General Manager</option>
                        </optgroup>
                        
                        <optgroup label="💰 Finance & Accounting">
                          <option value="Financial Analyst">Financial Analyst</option>
                          <option value="Investment Banker">Investment Banker</option>
                          <option value="Chartered Accountant">Chartered Accountant</option>
                          <option value="Tax Consultant">Tax Consultant</option>
                          <option value="Auditor">Auditor</option>
                          <option value="Portfolio Manager">Portfolio Manager</option>
                          <option value="Credit Analyst">Credit Analyst</option>
                          <option value="Financial Controller">Financial Controller</option>
                          <option value="Treasury Analyst">Treasury Analyst</option>
                          <option value="Compliance Officer">Compliance Officer</option>
                        </optgroup>
                        
                        <optgroup label="📱 Marketing & Sales">
                          <option value="Digital Marketing Manager">Digital Marketing Manager</option>
                          <option value="Content Marketing Manager">Content Marketing Manager</option>
                          <option value="SEO Specialist">SEO Specialist</option>
                          <option value="Social Media Manager">Social Media Manager</option>
                          <option value="Brand Manager">Brand Manager</option>
                          <option value="Marketing Analyst">Marketing Analyst</option>
                          <option value="Sales Manager">Sales Manager</option>
                          <option value="Account Manager">Account Manager</option>
                          <option value="Business Development Executive">Business Development Executive</option>
                          <option value="Growth Manager">Growth Manager</option>
                        </optgroup>
                        
                        <optgroup label="👥 Human Resources">
                          <option value="HR Manager">HR Manager</option>
                          <option value="Talent Acquisition Specialist">Talent Acquisition Specialist</option>
                          <option value="Recruiter">Recruiter</option>
                          <option value="HR Business Partner">HR Business Partner</option>
                          <option value="Training & Development Manager">Training & Development Manager</option>
                          <option value="Compensation & Benefits Analyst">Compensation & Benefits Analyst</option>
                          <option value="Employee Relations Manager">Employee Relations Manager</option>
                          <option value="Organizational Development Specialist">Organizational Development Specialist</option>
                        </optgroup>
                        
                        <optgroup label="🏥 Healthcare">
                          <option value="Healthcare Consultant">Healthcare Consultant</option>
                          <option value="Medical Coder">Medical Coder</option>
                          <option value="Healthcare Administrator">Healthcare Administrator</option>
                          <option value="Clinical Research Associate">Clinical Research Associate</option>
                          <option value="Biomedical Engineer">Biomedical Engineer</option>
                          <option value="Pharmaceutical Sales Rep">Pharmaceutical Sales Rep</option>
                          <option value="Health Informatics Specialist">Health Informatics Specialist</option>
                        </optgroup>
                        
                        <optgroup label="🎨 Design & Creative">
                          <option value="Graphic Designer">Graphic Designer</option>
                          <option value="Product Designer">Product Designer</option>
                          <option value="Creative Director">Creative Director</option>
                          <option value="Video Editor">Video Editor</option>
                          <option value="Animator">Animator</option>
                          <option value="Game Designer">Game Designer</option>
                          <option value="Interior Designer">Interior Designer</option>
                        </optgroup>
                        
                        <optgroup label="⚖️ Other Roles">
                          <option value="Legal Counsel">Legal Counsel</option>
                          <option value="Corporate Lawyer">Corporate Lawyer</option>
                          <option value="Patent Attorney">Patent Attorney</option>
                          <option value="Research Scientist">Research Scientist</option>
                          <option value="Environmental Engineer">Environmental Engineer</option>
                          <option value="Sustainability Consultant">Sustainability Consultant</option>
                          <option value="Customer Success Manager">Customer Success Manager</option>
                          <option value="Technical Writer">Technical Writer</option>
                          <option value="Content Writer">Content Writer</option>
                        </optgroup>
                      </select>
                    </div>

                    {/* Experience Level */}
                    <div className="space-y-3">
                      <Label className="text-base font-semibold text-gray-900">
                        Experience Level
                      </Label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          { value: 'fresher', label: 'Fresher', desc: '0-2 years', icon: '🌱', color: 'green' },
                          { value: 'intermediate', label: 'Intermediate', desc: '2-5 years', icon: '📈', color: 'yellow' },
                          { value: 'experienced', label: 'Experienced', desc: '5+ years', icon: '🏆', color: 'red' }
                        ].map((level) => (
                          <button
                            key={level.value}
                            type="button"
                            onClick={() => handleInputChange('experienceLevel', level.value)}
                            className={`p-5 rounded-xl border-2 transition-all text-left ${
                              formData.experienceLevel === level.value
                                ? 'border-orange-500 bg-orange-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <div className="text-3xl mb-2">{level.icon}</div>
                            <div className="font-bold text-gray-900">{level.label}</div>
                            <div className="text-sm text-gray-500">{level.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Number of Questions */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold text-gray-900">
                          Number of Questions
                        </Label>
                        <span className="text-3xl font-bold text-orange-600">{formData.totalQuestions}</span>
                      </div>
                      <input
                        type="range"
                        min="8"
                        max="15"
                        value={formData.totalQuestions}
                        onChange={(e) => handleInputChange('totalQuestions', parseInt(e.target.value))}
                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                      />
                      <div className="flex justify-between text-sm text-gray-500 font-medium">
                        <span>8 Questions</span>
                        <span>15 Questions</span>
                      </div>
                    </div>

                    {/* Interview Type */}
                    <div className="space-y-3">
                      <Label className="text-base font-semibold text-gray-900">When do you want to start?</Label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => handleInputChange('isInstant', true)}
                          className={`p-6 rounded-xl border-2 transition-all text-left ${
                            formData.isInstant
                              ? 'border-orange-500 bg-orange-50 shadow-md'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Zap className={`w-8 h-8 mb-3 ${formData.isInstant ? 'text-orange-600' : 'text-gray-400'}`} />
                          <div className="font-bold text-lg text-gray-900 mb-1">Start Instantly</div>
                          <div className="text-sm text-gray-500">Begin your interview now</div>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => handleInputChange('isInstant', false)}
                          className={`p-6 rounded-xl border-2 transition-all text-left ${
                            !formData.isInstant
                              ? 'border-orange-500 bg-orange-50 shadow-md'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Calendar className={`w-8 h-8 mb-3 ${!formData.isInstant ? 'text-orange-600' : 'text-gray-400'}`} />
                          <div className="font-bold text-lg text-gray-900 mb-1">Schedule Later</div>
                          <div className="text-sm text-gray-500">Pick a convenient time</div>
                        </button>
                      </div>
                    </div>

                    {/* Schedule Time */}
                    {!formData.isInstant && (
                      <div className="space-y-3">
                        <Label htmlFor="scheduledAt" className="text-base font-semibold text-gray-900">
                          Choose Date & Time
                        </Label>
                        <Input
                          id="scheduledAt"
                          type="datetime-local"
                          value={formData.scheduledAt}
                          onChange={(e) => handleInputChange('scheduledAt', e.target.value)}
                          className="h-12 text-base border-2"
                          min={new Date().toISOString().slice(0, 16)}
                          required={!formData.isInstant}
                        />
                      </div>
                    )}

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-lg font-bold shadow-xl shadow-orange-500/25"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          {formData.isInstant ? 'Starting Interview...' : 'Scheduling...'}
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 mr-2" />
                          {formData.isInstant ? 'Start Mock Interview' : 'Schedule Interview'}
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Recent Interviews */}
        {history.length > 0 && (
          <section className="py-16 px-4 bg-white">
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Recent Practice Sessions</h2>
                    <p className="text-gray-600">Track your progress and improvement</p>
                  </div>
                  <Button
                    onClick={() => navigate('/mock-interview/history')}
                    variant="outline"
                    className="border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 font-semibold"
                  >
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>

                <div className="grid gap-4">
                  {history.map((interview) => (
                    <Card 
                      key={interview.id}
                      className="border-2 border-gray-100 hover:border-orange-300 hover:shadow-lg transition-all cursor-pointer"
                      onClick={() => interview.status === 'completed' && navigate(`/mock-interview/results/${interview.id}`)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-6 flex-wrap">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Video className="w-7 h-7 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-lg text-gray-900 truncate mb-1">
                                {interview.jobRole}
                              </h3>
                              <div className="flex items-center gap-3 text-sm text-gray-500">
                                <span className="capitalize font-medium">{interview.experienceLevel}</span>
                                <span>•</span>
                                <span>{interview.totalQuestions} questions</span>
                                <span>•</span>
                                <span>{new Date(interview.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            {interview.status === 'completed' && interview.overallScore && (
                              <div className="text-center">
                                <div className="text-4xl font-bold text-orange-600">
                                  {Math.round(interview.overallScore)}%
                                </div>
                                <div className="text-xs text-gray-500 font-medium">Score</div>
                              </div>
                            )}
                            
                            <span className={`px-4 py-2 rounded-lg text-sm font-semibold border-2 ${getStatusBadge(interview.status)}`}>
                              {interview.status.replace('_', ' ').toUpperCase()}
                            </span>
                            
                            {interview.status === 'in_progress' && (
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/mock-interview/session/${interview.id}`);
                                }}
                                className="bg-orange-600 hover:bg-orange-700 font-semibold"
                              >
                                Continue
                                <ArrowRight className="w-4 h-4 ml-2" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MockInterviewPage;
