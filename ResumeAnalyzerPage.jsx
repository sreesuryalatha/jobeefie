import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ResumeAnalysisLoader from '../components/ResumeAnalysisLoader';
import API from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  Upload, FileText, CheckCircle, XCircle, AlertCircle, Brain,
  TrendingUp, TrendingDown, Target, Award, Lightbulb, Star,
  ArrowRight, FileCheck, BarChart3, Shield, Zap, History,
  Download, RefreshCw, Sparkles, MessageSquare
} from 'lucide-react';
import { toast } from '../components/ui/use-toast';

const ResumeAnalyzerPage = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    
    if (!allowedTypes.includes(selectedFile.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF, DOC, DOCX, or TXT file",
        variant: "destructive"
      });
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "File size should not exceed 5MB",
        variant: "destructive"
      });
      return;
    }

    setFile(selectedFile);
    setAnalysis(null);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please upload your resume first",
        variant: "destructive"
      });
      return;
    }

    if (!targetRole.trim()) {
      toast({
        title: "Target role required",
        description: "Please enter the role you're aiming for",
        variant: "destructive"
      });
      return;
    }

    // Prevent double submission
    if (isAnalyzing) {
      console.log('Analysis already in progress');
      return;
    }

    // Abort previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('targetRole', targetRole);

      const response = await API.post('/resume-analyzer/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        signal: abortControllerRef.current.signal
      });

      // Check if aborted
      if (abortControllerRef.current.signal?.aborted) return;

      if (response.data.success) {
        setAnalysis(response.data.data.analysis);
        toast({
          title: "✅ Analysis Complete!",
          description: "Your resume has been analyzed successfully",
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'CanceledError') {
        console.log('Analysis aborted');
        return;
      }
      
      console.error('Analysis error:', error);
      toast({
        title: "Analysis failed",
        description: error.response?.data?.message || error.message || "Failed to analyze resume. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const features = [
    {
      icon: Shield,
      title: 'ATS Compatible',
      description: 'Ensure your resume passes applicant tracking systems',
      color: 'orange'
    },
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced algorithms analyze every detail',
      color: 'blue'
    },
    {
      icon: Target,
      title: 'Role Matching',
      description: 'Get matched against your target position',
      color: 'green'
    },
    {
      icon: Zap,
      title: 'Instant Feedback',
      description: 'Comprehensive results in seconds',
      color: 'purple'
    }
  ];

  const stats = [
    { value: "100K+", label: "Resumes Analyzed" },
    { value: "95%", label: "Success Rate" },
    { value: "24/7", label: "Available" },
    { value: "50+", label: "Industries" }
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
                    AI-Powered ATS Scanner
                  </div>
                  
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-4 leading-tight">
                    Get Your Resume
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600 mt-2">
                      ATS-Ready
                    </span>
                  </h1>
                  
                  <p className="text-lg md:text-xl text-gray-600 mb-5 leading-relaxed">
                    Beat Applicant Tracking Systems with instant AI-powered analysis. Get actionable feedback to land more interviews.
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
                      onClick={() => document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' })}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 text-base font-semibold shadow-lg shadow-orange-500/25"
                    >
                      Analyze Resume
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                    
                    <Button
                      onClick={() => navigate('/resume-analysis-history')}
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
                          <FileCheck className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">Resume Analysis</div>
                          <div className="text-sm text-gray-500">ATS Score Check</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Overall Score</span>
                          <span className="text-2xl font-bold text-orange-600">87/100</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full w-[87%] bg-gradient-to-r from-orange-500 to-orange-600 rounded-full" />
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className="p-3 bg-green-50 rounded-lg border border-green-200 flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="text-xs text-gray-500">ATS Compatible</div>
                            <div className="text-sm font-semibold text-gray-900">Passes screening</div>
                          </div>
                        </div>
                        
                        <div className="p-3 bg-orange-50 rounded-lg border border-orange-200 flex items-center gap-2">
                          <MessageSquare className="w-5 h-5 text-orange-600 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="text-xs text-gray-500">Keywords Found</div>
                            <div className="text-sm font-semibold text-gray-900">12 of 15 matches</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Floating Badge */}
                    <div className="absolute -right-4 -bottom-4 bg-white rounded-xl shadow-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <div className="text-xl font-bold text-green-600">92%</div>
                          <div className="text-xs text-gray-500">Match Rate</div>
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
                Why Use Our ATS Scanner?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Comprehensive analysis to optimize your resume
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

        {/* Upload/Results Section */}
        <section id="upload-section" className="py-16 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              {analysis ? (
                /* Analysis Results */
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Score Card - Hero */}
                  <Card className="border-2 border-gray-100 shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-8 text-white">
                      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        {/* Score Circle */}
                        <div className="relative">
                          <svg className="w-48 h-48 transform -rotate-90">
                            <circle
                              cx="96"
                              cy="96"
                              r="88"
                              stroke="rgba(255,255,255,0.2)"
                              strokeWidth="12"
                              fill="none"
                            />
                            <circle
                              cx="96"
                              cy="96"
                              r="88"
                              stroke="white"
                              strokeWidth="12"
                              fill="none"
                              strokeDasharray={`${(analysis.overallScore / 100) * 553} 553`}
                              strokeLinecap="round"
                              className="transition-all duration-1000"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <div className="text-6xl font-bold">{analysis.overallScore}</div>
                            <div className="text-sm opacity-90">/ 100</div>
                          </div>
                        </div>

                        {/* Score Info */}
                        <div className="flex-1 text-center md:text-left">
                          <h2 className="text-3xl font-bold mb-3">Your ATS Score</h2>
                          <p className="text-orange-100 text-lg mb-6 max-w-lg">
                            {analysis.summary}
                          </p>
                          
                          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                            <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                              <div className="text-2xl font-bold">{analysis.matchPercentage}%</div>
                              <div className="text-xs opacity-90">Role Match</div>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                              <div className="text-2xl font-bold">
                                {analysis.atsFriendly ? '✓' : '✗'}
                              </div>
                              <div className="text-xs opacity-90">ATS Ready</div>
                            </div>
                          </div>
                        </div>

                        {/* Action Button */}
                        <div className="flex flex-col gap-3">
                          <Button
                            onClick={() => {
                              setAnalysis(null);
                              setFile(null);
                              setTargetRole('');
                            }}
                            className="bg-white text-orange-600 hover:bg-orange-50 font-semibold"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Analyze Another
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Section Scores */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {Object.entries(analysis.sections).map(([section, score]) => (
                      <Card key={section} className="border border-gray-200 hover:border-orange-300 transition-colors">
                        <CardContent className="p-6 text-center">
                          <div className={`text-4xl font-bold mb-2 ${getScoreColor(score * 10)}`}>
                            {score}
                          </div>
                          <div className="text-sm text-gray-600 capitalize font-medium">
                            {section}
                          </div>
                          <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-500"
                              style={{ width: `${score * 10}%` }}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Two Column Layout */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Strengths */}
                    <Card className="border-2 border-green-100 bg-green-50/30">
                      <CardHeader className="border-b border-green-100">
                        <CardTitle className="flex items-center gap-2 text-green-900">
                          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-white" />
                          </div>
                          What's Working
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <ul className="space-y-3">
                          {analysis.strengths.map((strength, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-gray-700">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                              <span>{strength}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Weaknesses */}
                    <Card className="border-2 border-orange-100 bg-orange-50/30">
                      <CardHeader className="border-b border-orange-100">
                        <CardTitle className="flex items-center gap-2 text-orange-900">
                          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                            <AlertCircle className="h-5 w-5 text-white" />
                          </div>
                          Needs Improvement
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <ul className="space-y-3">
                          {analysis.weaknesses.map((weakness, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-gray-700">
                              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
                              <span>{weakness}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Missing Skills */}
                  {analysis.missingSkills && analysis.missingSkills.length > 0 && (
                    <Card className="border-2 border-red-100 bg-red-50/30">
                      <CardHeader className="border-b border-red-100">
                        <CardTitle className="flex items-center gap-2 text-red-900">
                          <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                            <Target className="h-5 w-5 text-white" />
                          </div>
                          Missing Skills for {targetRole}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="flex flex-wrap gap-2">
                          {analysis.missingSkills.map((skill, idx) => (
                            <Badge 
                              key={idx} 
                              variant="outline" 
                              className="px-3 py-1 border-red-200 text-red-700 bg-white hover:bg-red-50"
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Recommendations */}
                  <Card className="border-2 border-blue-100 bg-blue-50/30">
                    <CardHeader className="border-b border-blue-100">
                      <CardTitle className="flex items-center gap-2 text-blue-900">
                        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                          <Lightbulb className="h-5 w-5 text-white" />
                        </div>
                        Action Steps
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {analysis.recommendations.map((rec, idx) => (
                          <div key={idx} className="flex gap-4 p-4 bg-white rounded-lg border border-blue-100">
                            <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                              {idx + 1}
                            </div>
                            <p className="text-gray-700 flex-1">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Keyword Analysis */}
                  {analysis.keywordAnalysis && (
                    <Card className="border-2 border-purple-100 bg-purple-50/30">
                      <CardHeader className="border-b border-purple-100">
                        <CardTitle className="flex items-center gap-2 text-purple-900">
                          <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                            <Zap className="h-5 w-5 text-white" />
                          </div>
                          Keyword Optimization
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="grid md:grid-cols-2 gap-8">
                          <div>
                            <div className="flex items-center gap-2 mb-4">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              <h4 className="font-semibold text-gray-900">Found in Your Resume</h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {analysis.keywordAnalysis.presentKeywords.map((kw, idx) => (
                                <Badge key={idx} className="bg-green-100 text-green-800 border-green-200 hover:bg-green-200">
                                  {kw}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-4">
                              <XCircle className="h-5 w-5 text-red-600" />
                              <h4 className="font-semibold text-gray-900">Add These Keywords</h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {analysis.keywordAnalysis.missingKeywords.map((kw, idx) => (
                                <Badge key={idx} variant="outline" className="border-red-200 text-red-700 bg-white hover:bg-red-50">
                                  {kw}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </motion.div>
              ) : (
                /* Upload Section */
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                      Upload Your Resume
                    </h2>
                    <p className="text-lg text-gray-600">
                      Get instant ATS analysis and feedback
                    </p>
                  </div>

                  <Card className="border-0 shadow-2xl max-w-3xl mx-auto">
                    <CardContent className="p-8 md:p-12">
                      {/* File Upload Area */}
                      <div
                        className={`relative border-2 border-dashed rounded-2xl p-16 text-center transition-all duration-200 cursor-pointer ${
                          dragActive
                            ? 'border-orange-500 bg-orange-50'
                            : file
                            ? 'border-green-500 bg-green-50/50'
                            : 'border-gray-300 bg-gray-50/50 hover:border-orange-400 hover:bg-orange-50/50'
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx,.txt"
                          onChange={handleFileChange}
                        />

                        {file ? (
                          <div className="space-y-4">
                            <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mx-auto">
                              <FileCheck className="h-8 w-8 text-white" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-green-900 mb-1">
                                {file.name}
                              </h3>
                              <p className="text-sm text-green-700">
                                {(file.size / 1024).toFixed(2)} KB • Click to change file
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto">
                              <Upload className="h-8 w-8 text-white" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                Drop your resume here
                              </h3>
                              <p className="text-gray-600 mb-1">
                                or click to browse files
                              </p>
                              <p className="text-sm text-gray-500">
                                PDF, DOC, DOCX, TXT • Max 5MB
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Target Role Input */}
                      <div className="mt-8">
                        <Label htmlFor="targetRole" className="text-base font-semibold mb-3 block text-gray-900">
                          Target Role
                        </Label>
                        <Input
                          id="targetRole"
                          type="text"
                          placeholder="e.g., Software Engineer, Product Manager, Data Analyst..."
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          className="text-base py-6 border-2 border-gray-200 focus-visible:ring-orange-500 focus-visible:border-orange-500"
                        />
                      </div>

                      {/* Analyze Button */}
                      <Button
                        onClick={handleAnalyze}
                        disabled={!file || !targetRole || isAnalyzing}
                        className="w-full mt-8 h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-lg font-bold shadow-xl shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isAnalyzing ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                            Analyzing Resume...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-5 w-5 mr-2" />
                            Analyze Resume
                            <ArrowRight className="h-5 w-5 ml-2" />
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <Footer />

      {/* Loading Animation */}
      {isAnalyzing && <ResumeAnalysisLoader />}
    </div>
  );
};

export default ResumeAnalyzerPage;
