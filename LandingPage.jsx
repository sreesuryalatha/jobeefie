import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { 
  Briefcase, 
  GraduationCap, 
  Building, 
  Award,
  TrendingUp,
  Users,
  Target,
  CheckCircle2,
  ArrowRight,
  Play,
  BookOpen,
  Clock,
  Mic,
  FileText,
  MessageSquare,
  Brain,
  Sparkles,
  LineChart,
  Zap,
} from "lucide-react";


/* -------------------------
   HeroSection - Enhanced with better visual hierarchy
   ------------------------- */
const HeroSection = ({ currentUser }) => (
  <section className="relative gradient-bg text-white py-16 md:py-24 lg:py-28 overflow-hidden">
    {/* Background pattern overlay */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
      <div className="absolute top-40 right-10 w-72 h-72 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-red-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center lg:text-left"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6"
          >
            <TrendingUp className="w-4 h-4 text-yellow-300" />
            <span className="text-sm font-medium text-white">10,000+ Students Placed</span>
          </motion.div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 lg:mb-6 leading-tight">
            Launch Your Career
            <span className="block text-yellow-300 mt-2">Journey Today</span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl mb-6 lg:mb-8 text-yellow-50 leading-relaxed max-w-xl mx-auto lg:mx-0">
            Connect with top employers, find internships, jobs, and upskilling programs tailored for students and recent graduates.
          </p>

          {!currentUser && (
            <>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
                <Link to="/register/student" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto bg-white text-orange-600 hover:bg-yellow-50 hover:scale-105 transition-all duration-300 shadow-lg font-semibold px-8 py-6 text-base">
                    Get Started Free
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/jobs" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-2 border-white text-white hover:bg-white hover:text-orange-600 transition-all duration-300 font-semibold px-8 py-6 text-base">
                    Browse Jobs
                  </Button>
                </Link>
              </div>

              {/* Trust indicators */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-yellow-100">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                  <span>Free Registration</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                  <span>500+ Companies</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                  <span>Verified Jobs</span>
                </div>
              </div>
            </>
          )}

          {currentUser && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/jobs" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-white text-orange-600 hover:bg-yellow-50 hover:scale-105 transition-all duration-300 shadow-lg font-semibold px-8 py-6 text-base">
                  Explore Jobs
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/skillup-programs" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-2 border-white text-white hover:bg-white hover:text-orange-600 transition-all duration-300 font-semibold px-8 py-6 text-base">
                  View Programs
                </Button>
              </Link>
            </div>
          )}
        </motion.div>
        
        {/* Right Visual - Enhanced with modern cards */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className="hidden lg:block relative"
        >
          <div className="relative">
            {/* Main image card */}
            <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-white/20">
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800" 
                alt="Professional team collaboration" 
                className="rounded-xl w-full h-auto object-cover shadow-lg"
              />
              
              {/* Floating stat cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-xl"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">10k+</p>
                    <p className="text-xs text-gray-600">Active Users</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute -top-4 -right-4 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-4 shadow-xl text-white"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <Target className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">95%</p>
                    <p className="text-xs">Success Rate</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>

    <style>{`
      @keyframes blob {
        0%, 100% { transform: translate(0, 0) scale(1); }
        25% { transform: translate(20px, -50px) scale(1.1); }
        50% { transform: translate(-20px, 20px) scale(0.9); }
        75% { transform: translate(50px, 50px) scale(1.05); }
      }
      .animate-blob {
        animation: blob 7s infinite;
      }
      .animation-delay-2000 {
        animation-delay: 2s;
      }
      .animation-delay-4000 {
        animation-delay: 4s;
      }
    `}</style>
  </section>
);


/* -------------------------
   AI Features Section - Showcase AI-powered tools
   ------------------------- */
const AIFeatureCard = ({ icon, title, description, link, gradient, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    viewport={{ once: true }}
    whileHover={{ y: -8, scale: 1.02 }}
    className="group relative bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-orange-200 overflow-hidden"
  >
    {/* Animated gradient background */}
    <div className={`absolute inset-0 ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
    
    <div className="relative z-10">
      {/* Icon with animated glow effect */}
      <div className="relative mb-6">
        <div className={`absolute inset-0 ${gradient} opacity-20 blur-2xl rounded-full scale-150 group-hover:scale-175 transition-transform duration-500`}></div>
        <div className={`relative w-20 h-20 ${gradient} rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg`}>
          {React.cloneElement(icon, { className: "text-white w-10 h-10" })}
        </div>
      </div>
      
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-orange-100 to-yellow-100 rounded-full mb-4">
        <Sparkles className="w-3 h-3 text-orange-600" />
        <span className="text-xs font-bold text-orange-600 uppercase tracking-wide">AI-Powered</span>
      </div>
      
      <h3 className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-orange-600 transition-colors">
        {title}
      </h3>
      
      <p className="text-gray-600 mb-6 leading-relaxed">
        {description}
      </p>
      
      <Link 
        to={link} 
        className="inline-flex items-center text-orange-600 font-semibold hover:text-orange-700 transition-colors group/link"
      >
        Try Now
        <ArrowRight className="ml-2 w-5 h-5 group-hover/link:translate-x-2 transition-transform duration-300" />
      </Link>
    </div>
    
    {/* Corner accent */}
    <div className={`absolute top-0 right-0 w-32 h-32 ${gradient} opacity-5 rounded-bl-full transform translate-x-16 -translate-y-16 group-hover:scale-150 transition-transform duration-500`}></div>
  </motion.div>
);

const AIFeaturesSection = () => (
  <section className="py-20 md:py-28 bg-gradient-to-b from-white via-orange-50/30 to-white relative overflow-hidden">
    {/* Background decorations */}
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute top-20 left-10 w-96 h-96 bg-orange-200/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-yellow-200/20 rounded-full blur-3xl"></div>
    </div>
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-full text-sm font-semibold mb-6 shadow-lg">
          <Brain className="w-4 h-4" />
          <span>Powered by Advanced AI</span>
        </div>
        
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gray-900">
          AI-Powered Career Tools
        </h2>
        
        <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Leverage cutting-edge artificial intelligence to enhance your job search, prepare for interviews, and accelerate your career growth
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AIFeatureCard 
          icon={<Mic />}
          title="Mock Interviews"
          description="Practice with AI-powered mock interviews. Get real-time feedback, personalized tips, and track your improvement over time."
          link="/mock-interview"
          gradient="bg-gradient-to-br from-purple-500 to-pink-500"
          delay={0.1}
        />
        
        <AIFeatureCard 
          icon={<FileText />}
          title="Resume Analyzer"
          description="Upload your resume and get instant AI analysis. Improve ATS scores, fix weaknesses, and optimize for your target role."
          link="/resume-analyzer"
          gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
          delay={0.2}
        />
        
        <AIFeatureCard 
          icon={<MessageSquare />}
          title="Career AI Advisor"
          description="Chat with our AI career advisor 24/7. Get personalized guidance, career path suggestions, and answers to all your questions."
          link="/career-advisor"
          gradient="bg-gradient-to-br from-orange-500 to-amber-500"
          delay={0.3}
        />
      </div>
      
      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        viewport={{ once: true }}
        className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto"
      >
        <div className="text-center p-6 bg-white rounded-2xl shadow-md border border-orange-100">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="w-6 h-6 text-orange-600" />
            <p className="text-3xl font-bold text-gray-900">10k+</p>
          </div>
          <p className="text-gray-600 font-medium">Interviews Completed</p>
        </div>
        
        <div className="text-center p-6 bg-white rounded-2xl shadow-md border border-orange-100">
          <div className="flex items-center justify-center gap-2 mb-2">
            <LineChart className="w-6 h-6 text-orange-600" />
            <p className="text-3xl font-bold text-gray-900">95%</p>
          </div>
          <p className="text-gray-600 font-medium">Improvement Rate</p>
        </div>
        
        <div className="text-center p-6 bg-white rounded-2xl shadow-md border border-orange-100">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Brain className="w-6 h-6 text-orange-600" />
            <p className="text-3xl font-bold text-gray-900">24/7</p>
          </div>
          <p className="text-gray-600 font-medium">AI Assistance</p>
        </div>
      </motion.div>
    </div>
  </section>
);

/* -------------------------
   StatsSection - Enhanced with icons
   ------------------------- */
const StatItem = ({ value, label, icon, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    viewport={{ once: true }}
    className="text-center group"
  >
    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <p className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{value}</p>
    <p className="text-sm md:text-base text-gray-600 font-medium">{label}</p>
  </motion.div>
);


const StatsSection = () => (
  <section className="py-12 md:py-16 bg-gradient-to-b from-gray-50 to-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        <StatItem 
          value="1000+" 
          label="Active Jobs" 
          icon={<Briefcase className="w-8 h-8 text-orange-600" />}
        />
        <StatItem 
          value="500+" 
          label="Companies" 
          icon={<Building className="w-8 h-8 text-orange-600" />}
          delay={0.1} 
        />
        <StatItem 
          value="50+" 
          label="Upskilling Programs" 
          icon={<GraduationCap className="w-8 h-8 text-orange-600" />}
          delay={0.2} 
        />
        <StatItem 
          value="10k+" 
          label="Students Placed" 
          icon={<Award className="w-8 h-8 text-orange-600" />}
          delay={0.3} 
        />
      </div>
    </div>
  </section>
);


/* -------------------------
   FeaturesSection - Enhanced cards with hover effects
   ------------------------- */
const FeatureCard = ({ icon, title, description, link, linkText, delay, gradient }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    viewport={{ once: true }}
    whileHover={{ y: -8, transition: { duration: 0.3 } }}
    className="group relative bg-white p-6 md:p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden"
  >
    {/* Gradient overlay on hover */}
    <div className={`absolute inset-0 ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
    
    <div className="relative z-10">
      <div className={`w-14 h-14 md:w-16 md:h-16 ${gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
        {React.cloneElement(icon, { className: "text-white w-7 h-7 md:w-8 md:h-8" })}
      </div>
      
      <h3 className="text-xl md:text-2xl font-bold mb-3 text-gray-900">{title}</h3>
      <p className="text-sm md:text-base text-gray-600 mb-6 leading-relaxed">{description}</p>
      
      <Link to={link} className="inline-flex items-center text-orange-600 font-semibold hover:text-orange-700 transition-colors group">
        {linkText}
        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
      </Link>
    </div>
  </motion.div>
);


const FeaturesSection = () => (
  <section className="py-16 md:py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-12 md:mb-16"
      >
        <span className="inline-block px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">
          How It Works
        </span>
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 text-gray-900">
          Your Path to Success
        </h2>
        <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          We connect students with opportunities and companies with talent through our comprehensive platform
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        <FeatureCard 
          icon={<Briefcase />} 
          title="Find Opportunities" 
          description="Browse through thousands of internships and entry-level job opportunities from top companies across India."
          link="/jobs"
          linkText="Browse Jobs"
          delay={0.1}
          gradient="bg-gradient-to-br from-yellow-500 to-orange-500"
        />
        <FeatureCard 
          icon={<GraduationCap />} 
          title="Upskill Yourself" 
          description="Enroll in industry-relevant upskilling programs to enhance your resume and accelerate your career prospects."
          link="/skillup-programs"
          linkText="Explore Programs"
          delay={0.2}
          gradient="bg-gradient-to-br from-orange-500 to-red-500"
        />
        <FeatureCard 
          icon={<Building />} 
          title="For Recruiters" 
          description="Post job openings, manage applications, and find the perfect candidates for your organization seamlessly."
          link="/register/recruiter"
          linkText="Start Recruiting"
          delay={0.3}
          gradient="bg-gradient-to-br from-red-500 to-pink-500"
        />
      </div>
    </div>
  </section>
);


/* -------------------------
   JobCard & FeaturedJobsSection - Modern card design
   ------------------------- */
const JobCard = ({ logoText, title, company, tags, description, link, delay, companyLogo }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay, ease: "easeOut" }}
    viewport={{ once: true }}
    className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
  >
    <div className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-orange-600 font-bold text-lg">{logoText}</span>
          </div>
          <div>
            <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-600 transition-colors">{title}</h3>
            <p className="text-gray-600 text-sm">{company}</p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-orange-600 transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>
      </div>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((tag, index) => (
          <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
            {tag.text}
          </span>
        ))}
      </div>
      
      <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">{description}</p>
      
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <Link to={link} className="inline-flex items-center text-orange-600 font-semibold hover:text-orange-700 transition-colors text-sm">
          View Details
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-2 transition-transform duration-300" />
        </Link>
        <Link to={link}>
          <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white">
            Apply Now
          </Button>
        </Link>
      </div>
    </div>
  </motion.div>
);


const FeaturedJobsSection = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await API.get('/jobs', { params: { status: "active" } });
        console.log('Landing Page Jobs Response:', response.data);
        
        // Match the response structure from JobListingPage
        if (response.data.success) {
          const allJobs = response.data.data.jobs || [];
          // Get only the first 3 jobs for featured section
          const featuredJobs = allJobs.slice(0, 3);
          setJobs(featuredJobs);
        } else {
          setJobs([]);
        }
      } catch (error) {
        console.error('Error fetching jobs:', error);
        // Fallback to empty array if there's an error
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // Helper function to get company logo text (first 2 letters)
  const getLogoText = (companyName) => {
    if (!companyName) return "CO";
    const words = companyName.trim().split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return companyName.substring(0, 2).toUpperCase();
  };

  // Helper function to format tags from job data
  const getJobTags = (job) => {
    const tags = [];
    if (job.type) tags.push({ text: job.type });
    if (job.location) tags.push({ text: job.location });
    if (job.workMode) tags.push({ text: job.workMode });
    return tags;
  };

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row justify-between items-center mb-12"
        >
          <div className="text-center md:text-left mb-6 md:mb-0">
            <span className="inline-block px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">
              Top Opportunities
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gray-900">
              Featured Opportunities
            </h2>
            <p className="text-lg md:text-xl text-gray-600">
              Discover the latest job openings and internships
            </p>
          </div>
          <Link to="/jobs">
            <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold px-8 shadow-lg">
              View All Jobs
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-md p-6 animate-pulse">
                <div className="flex items-start space-x-4 mb-4">
                  <div className="w-14 h-14 bg-gray-200 rounded-xl"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="flex gap-2 mb-4">
                  <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                  <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                </div>
                <div className="h-16 bg-gray-200 rounded mb-4"></div>
              </div>
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {jobs.map((job, index) => (
              <JobCard 
                key={job.id}
                logoText={getLogoText(job.company)}
                title={job.title}
                company={job.company}
                tags={getJobTags(job)}
                description={job.description}
                link={`/jobs/${job.id}`}
                delay={0.1 * (index + 1)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Jobs Available</h3>
            <p className="text-gray-500">Check back soon for new opportunities!</p>
          </div>
        )}
      </div>
    </section>
  );
};


/* -------------------------
   ProgramCard & FeaturedProgramsSection - Enhanced design
   ------------------------- */
const ProgramCard = ({thumbnail, title, description, duration, level, link, delay}) => {
  const firstLetter = title ? title.charAt(0).toUpperCase() : 'P';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      viewport={{ once: true }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
    >
      <div className="relative h-48 md:h-56 overflow-hidden">
        {thumbnail ? (
          <>
            <img 
              src={thumbnail}
              alt={title} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = `
                  <div class="w-full h-full bg-gradient-to-br from-orange-100 via-amber-100 to-orange-50 flex items-center justify-center">
                    <div class="relative flex flex-col items-center">
                      <div class="absolute inset-0 bg-orange-500/20 rounded-full blur-3xl scale-150"></div>
                      <div class="relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-2xl border-4 border-white/50">
                        <span class="text-6xl font-bold text-white">${firstLetter}</span>
                      </div>
                    </div>
                  </div>
                  <div class="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                    <span class="text-orange-600 font-semibold text-sm">${duration}</span>
                  </div>
                `;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-100 via-amber-100 to-orange-50 flex items-center justify-center">
            <div className="relative flex flex-col items-center">
              <div className="absolute inset-0 bg-orange-500/20 rounded-full blur-3xl scale-150"></div>
              <div className="relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-2xl border-4 border-white/50 group-hover:scale-110 transition-transform duration-700">
                <span className="text-6xl font-bold text-white">
                  {firstLetter}
                </span>
              </div>
            </div>
          </div>
        )}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
          <span className="text-orange-600 font-semibold text-sm flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {duration}
          </span>
        </div>
        {level && (
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
            <span className="text-orange-600 font-semibold text-xs capitalize">{level}</span>
          </div>
        )}
      </div>
      
      <div className="p-6">
        <div className="flex items-center mb-3">
          <Award className="text-yellow-500 w-5 h-5 mr-2" />
          <span className="text-gray-600 text-sm font-medium">Certificate Included</span>
        </div>
        
        <h3 className="font-bold text-xl mb-3 text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
          {title}
        </h3>
        
        <p className="text-gray-600 text-sm mb-6 line-clamp-2 leading-relaxed">
          {description}
        </p>
        
        <Link to={link}>
          <Button variant="outline" className="w-full border-2 border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white font-semibold transition-all duration-300">
            Learn More
          </Button>
        </Link>
      </div>
    </motion.div>
  );
};


const FeaturedProgramsSection = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedPrograms();
  }, []);

  const fetchFeaturedPrograms = async () => {
    try {
      setLoading(true);
      const response = await API.get('/programs', {
        params: { limit: 3 } // Fetch only 3 programs for landing page
      });
      
      if (response.data.success) {
        setPrograms(response.data.data.programs || []);
      }
    } catch (error) {
      console.error('Failed to fetch programs:', error);
      // Set empty array on error
      setPrograms([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row justify-between items-center mb-12"
        >
          <div className="text-center md:text-left mb-6 md:mb-0">
            <span className="inline-block px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">
              Skill Development
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gray-900">
              Upskilling Programs
            </h2>
            <p className="text-lg md:text-xl text-gray-600">
              Enhance your skills with industry-relevant programs
            </p>
          </div>
          <Link to="/skillup-programs">
            <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold px-8 shadow-lg">
              View All Programs
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
        
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="relative">
              <div className="h-20 w-20 rounded-full border-4 border-orange-200"></div>
              <div className="absolute inset-0 h-20 w-20 rounded-full border-4 border-t-transparent border-orange-600 animate-spin"></div>
            </div>
          </div>
        ) : programs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {programs.map((program, index) => (
              <ProgramCard 
                key={program.id}
                thumbnail={program.thumbnail}
                title={program.title}
                description={program.description}
                duration={program.duration}
                level={program.level}
                link={`/programs/${program.id}`}
                delay={0.1 * (index + 1)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No programs available at the moment</p>
          </div>
        )}
      </div>
    </section>
  );
};


/* -------------------------
   Testimonials - Enhanced carousel design
   ------------------------- */
const TestimonialCard = ({ name, role, quote }) => {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white p-6 md:p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 h-full flex flex-col border border-gray-100"
    >
      <div className="flex items-center mb-6">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-red-400 flex items-center justify-center font-bold text-white text-lg mr-4 flex-shrink-0">
          {initials}
        </div>
        <div>
          <h4 className="font-bold text-base text-gray-900">{name}</h4>
          <p className="text-gray-500 text-sm">{role}</p>
        </div>
      </div>

      <p className="text-gray-700 text-sm md:text-base mb-6 flex-1 leading-relaxed italic">
        "{quote}"
      </p>

      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path
              fillRule="evenodd"
              d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
              clipRule="evenodd"
            />
          </svg>
        ))}
      </div>
    </motion.div>
  );
};


const TestimonialsSection = () => {
  const testimonials = [
    { name:"Ratibhan Singh", role:"HR Executive at Zensar Technologies", quote:"The HRMS certification from Jobeefie transformed my career. The program's real-world case studies and expert mentorship helped me land a role as an HR Executive at Zensar Technologies."},
    { name:"Mahwish Kidwai", role:"Talent Acquisition Specialist at Mindtree", quote:"I wanted to transition into HR, and Jobeefie made it possible! The hands-on training and personalized career guidance led me to a Talent Acquisition role at Mindtree."},
    { name:"Sneha Dubey", role:"HR Generalist at Hexaware Technologies", quote:"Jobeefie's HRMS certification was a game-changer for me. With their placement support, I secured a role as an HR Generalist at Hexaware Technologies."},
    { name:"Deepika Pandey", role:"HR Manager at Persistent Systems", quote:"Having worked in administration, I wanted to explore HR as a career. Jobeefie's structured program helped me make this transition smoothly."},
    { name:"Piyush Kumar", role:"Recruitment Consultant at Mphasis", quote:"I had experience in sales, but Jobeefie's HRMS certification helped me transition into HR. Their placement support was excellent."},
    { name:"Ayush Singh", role:"HR Associate at Coforge", quote:"Jobeefie provided me with the right mix of knowledge and practical exposure. The program's interactive sessions helped me secure a job at Coforge."},
  ];

  const [itemsPerPage, setItemsPerPage] = useState(3);
  const [startIndex, setStartIndex] = useState(0);
  const total = testimonials.length;

  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w < 640) setItemsPerPage(1);
      else if (w < 1024) setItemsPerPage(2);
      else setItemsPerPage(3);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const visibleItems = [];
  for (let i = 0; i < itemsPerPage; i++) {
    const idx = (startIndex + i) % total;
    visibleItems.push(testimonials[idx]);
  }

  const prev = () => {
    setStartIndex((prevIndex) => (prevIndex - itemsPerPage + total) % total);
  };

  const next = () => {
    setStartIndex((prevIndex) => (prevIndex + itemsPerPage) % total);
  };

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">
            Testimonials
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gray-900">Success Stories</h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
            Hear from students who found their dream opportunities through Jobeefie
          </p>
        </div>

        <div className="relative px-4 md:px-12">
          {/* Navigation buttons */}
          <button
            aria-label="Previous testimonials"
            onClick={prev}
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 items-center justify-center rounded-full bg-white shadow-xl hover:bg-orange-500 hover:text-white transition-all duration-300 border border-gray-200"
          >
            <svg className="w-6 h-6" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 15L7 10L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((t, i) => (
              <div key={`${t.name}-${i}`}>
                <TestimonialCard
                  name={t.name}
                  role={t.role}
                  quote={t.quote}
                />
              </div>
            ))}
          </div>

          <button
            aria-label="Next testimonials"
            onClick={next}
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 items-center justify-center rounded-full bg-white shadow-xl hover:bg-orange-500 hover:text-white transition-all duration-300 border border-gray-200"
          >
            <svg className="w-6 h-6" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 5L13 10L8 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* Pagination dots */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {Array.from({ length: Math.ceil(total / itemsPerPage) }).map((_, page) => {
              const pageStart = (page * itemsPerPage) % total;
              const active = pageStart === startIndex;
              return (
                <button
                  key={page}
                  onClick={() => setStartIndex(pageStart)}
                  aria-label={`Go to page ${page + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active ? "w-8 bg-orange-600" : "w-2 bg-gray-300 hover:bg-orange-400"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};


/* -------------------------
   CallToAction - Enhanced design
   ------------------------- */
const CallToActionSection = ({ currentUser }) => (
  <section className="relative py-16 md:py-24 gradient-bg overflow-hidden">
    {/* Background pattern */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-10 left-10 w-64 h-64 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
      <div className="absolute bottom-10 right-10 w-64 h-64 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto"
      >
        {!currentUser ? (
          <>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
              Ready to Take the Next Step?
            </h2>
            <p className="text-lg md:text-xl text-yellow-100 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join Jobeefie today and unlock a world of opportunities. Whether you're a student looking for your first job or a recruiter seeking top talent.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
              <Link to="/register/student">
                <Button size="lg" className="w-full sm:w-auto bg-white text-orange-600 hover:bg-yellow-50 hover:scale-105 transition-all duration-300 font-semibold px-10 py-6 text-base shadow-2xl">
                  Sign Up Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/jobs">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-2 border-white text-white hover:bg-white hover:text-orange-600 transition-all duration-300 font-semibold px-10 py-6 text-base">
                  Explore Opportunities
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 text-yellow-100">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-green-300" />
                <span className="text-sm">No Credit Card Required</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-green-300" />
                <span className="text-sm">Free Forever</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-green-300" />
                <span className="text-sm">24/7 Support</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
              Continue Your Journey
            </h2>
            <p className="text-lg md:text-xl text-yellow-100 mb-10 max-w-2xl mx-auto leading-relaxed">
              Explore more opportunities and take your career to the next level with Jobeefie.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/jobs">
                <Button size="lg" className="w-full sm:w-auto bg-white text-orange-600 hover:bg-yellow-50 hover:scale-105 transition-all duration-300 font-semibold px-10 py-6 text-base shadow-2xl">
                  Find More Jobs
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/skillup-programs">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-2 border-white text-white hover:bg-white hover:text-orange-600 transition-all duration-300 font-semibold px-10 py-6 text-base">
                  Explore Programs
                </Button>
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  </section>
);


const LandingPage = () => {
  const currentUser = authService.getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <HeroSection currentUser={currentUser} />
      <AIFeaturesSection />
      <StatsSection />
      <FeaturesSection />
      <FeaturedJobsSection />
      <FeaturedProgramsSection />
      <TestimonialsSection />
      <CallToActionSection currentUser={currentUser} />
      <Footer />
    </div>
  );
};

export default LandingPage;
