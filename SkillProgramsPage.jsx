import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import API from "@/services/api";
import { authService } from "@/services/auth";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Search,
  Clock,
  Users,
  Award,
  TrendingUp,
  Filter,
  Star,
  ChevronRight,
  CheckCircle2,
  X,
  ChevronDown,
  RefreshCw,
  Bookmark,
  ArrowRight,
  ExternalLink,
  Target,
  Briefcase,
  Zap,
} from "lucide-react";

// ============ SKILL INFO MODAL ============
const SkillModal = React.memo(({ skill, isOpen, onClose }) => {
  if (!isOpen || !skill) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-600 to-orange-500 p-6 sm:p-8 text-white relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="h-6 w-6" />
              </button>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Target className="h-8 w-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-2">{skill.name}</h1>
                  <p className="text-orange-100">{skill.category || "Technical Skill"}</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Description */}
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">About This Skill</h2>
                <p className="text-gray-700 leading-relaxed">
                  {skill.description || `Master the fundamentals and advanced concepts of ${skill.name}. This skill is in high demand across the industry and offers excellent career growth opportunities.`}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
                  <p className="text-sm text-blue-600 font-semibold mb-1">Demand Level</p>
                  <p className="text-2xl font-bold text-blue-700">{skill.demandLevel || "High"}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center border border-green-100">
                  <p className="text-sm text-green-600 font-semibold mb-1">Salary Range</p>
                  <p className="text-lg font-bold text-green-700">{skill.salaryRange || "₹5-15L"}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 text-center border border-purple-100">
                  <p className="text-sm text-purple-600 font-semibold mb-1">Expertise</p>
                  <p className="text-2xl font-bold text-purple-700">{skill.expertiseLevel || "Intermediate"}</p>
                </div>
              </div>

              {/* Key Benefits */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Why Learn This Skill?</h3>
                <ul className="space-y-2.5">
                  {(skill.benefits || [
                    "Highly demanded in the job market",
                    "Competitive salary packages",
                    "Career growth opportunities",
                    "Industry-standard expertise"
                  ]).map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related Jobs */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Job Opportunities</h3>
                <div className="flex flex-wrap gap-2">
                  {(skill.relatedJobs || ["Developer", "Engineer", "Specialist", "Architect"]).map((job, idx) => (
                    <Badge key={idx} className="bg-orange-100 text-orange-700 border border-orange-200 px-3 py-1.5 font-medium flex items-center gap-2">
                      <Briefcase className="h-3 w-3" />
                      {job}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  className="flex-1 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all"
                  onClick={onClose}
                >
                  <Search className="h-4 w-4 mr-2" />
                  Browse Programs
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-2 border-orange-600 text-orange-600 hover:bg-orange-50 font-bold py-3 rounded-lg"
                  onClick={onClose}
                >
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

SkillModal.displayName = "SkillModal";

// ============ CHECKBOX GROUP COMPONENT ============
const CheckboxGroup = React.memo(({ label, options, selected, onChange, className = "" }) => (
  <div className={className}>
    <p className="text-sm font-bold text-gray-900 mb-3">{label}</p>
    <div className="space-y-2.5">
      {options.map((option) => (
        <label key={option.value} className="flex items-center gap-2.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={(e) => {
              if (e.target.checked) {
                onChange([...selected, option.value]);
              } else {
                onChange(selected.filter(v => v !== option.value));
              }
            }}
            className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-2 focus:ring-orange-500 cursor-pointer"
          />
          <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  </div>
));

CheckboxGroup.displayName = "CheckboxGroup";

// ============ SKELETON LOADING COMPONENT ============
const ProgramCardSkeleton = () => (
  <Card className="bg-white border border-gray-200 rounded-lg overflow-hidden">
    <div className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start space-x-4 flex-1">
          <div className="w-14 h-14 bg-gray-200 rounded-lg animate-pulse flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="h-5 bg-gray-200 rounded w-2/3 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
            <div className="flex gap-2 mt-2">
              <div className="h-6 bg-gray-200 rounded w-16 animate-pulse" />
              <div className="h-6 bg-gray-200 rounded w-20 animate-pulse" />
            </div>
          </div>
        </div>
        <div className="h-9 w-20 bg-gray-200 rounded animate-pulse flex-shrink-0" />
      </div>
    </div>
  </Card>
);

// ============ SKILL PROGRAMS PAGE ============
const SkillProgramsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [programs, setPrograms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState([]);
  const [enrolledProgramIds, setEnrolledProgramIds] = useState([]);
  const [savedPrograms, setSavedPrograms] = useState(new Set());
  const [sortBy, setSortBy] = useState("latest");
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    fetchPrograms();
    if (currentUser) {
      fetchEnrolledPrograms();
    }
  }, []);

  const fetchPrograms = async () => {
    try {
      setIsLoading(true);
      console.log('🔍 Fetching published programs for SkillUp page...');
      
      // Cache-busting
      const timestamp = new Date().getTime();
      const response = await API.get("/programs", { 
        params: { 
          status: "published",
          _t: timestamp 
        },
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      
      console.log('📦 Response:', response.data);
      console.log('📊 Programs found:', response.data.data?.programs?.length || 0);
      
      if (response.data.success) {
        const programsData = response.data.data.programs || [];
        console.log('✅ Setting programs:', programsData.length);
        setPrograms(programsData);
      }
    } catch (error) {
      console.error("❌ Fetch programs error:", error);
      toast({
        title: "Error",
        description: "Failed to fetch programs",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEnrolledPrograms = async () => {
    try {
      const response = await API.get("/student/enrollments");
      
      if (response.data.success && response.data.data) {
        // Extract enrollments array from nested response
        const enrollments = response.data.data.enrollments || response.data.data || [];
        const enrolledIds = enrollments.map(enrollment => enrollment.programId);
        setEnrolledProgramIds(enrolledIds);
      }
    } catch (error) {
      console.error("Fetch enrolled programs error:", error);
    }
  };

  const isEnrolled = (programId) => {
    return enrolledProgramIds.includes(programId);
  };

  const handleSkillClick = (skillName) => {
    setSelectedSkill({
      name: skillName,
      category: "Technical Skill",
      description: `Master the fundamentals and advanced concepts of ${skillName}. This skill is in high demand across the industry and offers excellent career growth opportunities.`,
      demandLevel: "High",
      salaryRange: "₹5-15L",
      expertiseLevel: "Intermediate",
      benefits: [
        `Highly demanded in the job market for ${skillName} professionals`,
        "Competitive salary packages ranging from ₹5L to ₹15L+",
        "Excellent career growth opportunities",
        `Industry-standard expertise in ${skillName}`,
      ],
      relatedJobs: [`${skillName} Developer`, "Senior Developer", "Tech Lead", "Architect"],
    });
    setIsSkillModalOpen(true);
  };

  const filteredPrograms = useMemo(() => {
    let filtered = programs.filter((program) => {
      const searchMatch = 
        program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const categoryMatch = selectedCategory.length === 0 || 
        selectedCategory.includes(program.category?.toLowerCase());
      
      const levelMatch = selectedLevel.length === 0 || 
        selectedLevel.includes(program.level?.toLowerCase());

      return searchMatch && categoryMatch && levelMatch;
    });

    if (sortBy === "latest") {
      filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "popular") {
      filtered = filtered.sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0));
    }

    return filtered;
  }, [programs, searchTerm, selectedCategory, selectedLevel, sortBy]);

  const activeFiltersCount = useMemo(() => {
    return selectedLevel.length + selectedCategory.length;
  }, [selectedLevel, selectedCategory]);

  const clearAllFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedLevel([]);
    setSelectedCategory([]);
  }, []);

  const toggleSaveProgram = useCallback((programId) => {
    setSavedPrograms(prev => {
      const newSet = new Set(prev);
      if (newSet.has(programId)) {
        newSet.delete(programId);
      } else {
        newSet.add(programId);
        toast({
          title: "Program Saved",
          description: "You can view it in your saved programs later.",
          variant: "default",
        });
      }
      return newSet;
    });
  }, [toast]);

  const getLevelColor = (level) => {
    const colors = {
      beginner: "bg-green-50 text-green-700 border-green-200",
      intermediate: "bg-amber-50 text-amber-700 border-amber-200",
      advanced: "bg-orange-50 text-orange-700 border-orange-200",
    };
    return colors[level] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.02, delayChildren: 0.05 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  const levelOptions = [
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
  ];

  const categoryOptions = [
    { value: "web-development", label: "Web Development" },
    { value: "mobile-development", label: "Mobile Development" },
    { value: "data-science", label: "Data Science" },
    { value: "ai-ml", label: "AI & Machine Learning" },
    { value: "design", label: "UI/UX Design" },
    { value: "devops", label: "DevOps" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* ============ SKILL INFO MODAL ============ */}
      <SkillModal 
        skill={selectedSkill} 
        isOpen={isSkillModalOpen} 
        onClose={() => setIsSkillModalOpen(false)}
      />

      {/* ============ HERO SECTION ============ */}
      <section className="bg-gradient-to-r from-orange-600 to-orange-500 pt-8 pb-10 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-5xl mx-auto"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-4"
            >
              <Zap className="h-4 w-4 text-amber-200" />
              <span className="text-sm font-medium text-white">
                AI-Powered Learning Platform
              </span>
            </motion.div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 leading-tight">
              Transform Your Career Journey
            </h1>
            
            <p className="text-orange-100 text-sm sm:text-base md:text-lg mb-6 font-light max-w-2xl">
              Master in-demand skills with expert-curated programs
            </p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="bg-white rounded-lg shadow-lg p-2 sm:p-3 flex flex-col sm:flex-row gap-2"
            >
              <div className="flex-1 flex items-center px-3 sm:px-4 py-2.5 bg-gray-50 rounded-lg border border-gray-200 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-200 transition-all">
                <Search className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 mr-2 sm:mr-3 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search programs, skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border-0 outline-none bg-transparent h-9 sm:h-10 text-xs sm:text-sm placeholder:text-gray-400 text-gray-900 font-medium"
                  aria-label="Search programs"
                />
              </div>

              <Button 
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 sm:px-8 h-9 sm:h-10 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex-shrink-0 text-sm sm:text-base"
                aria-label="Search programs"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </motion.div>

            {/* Popular Programs */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-4 hidden sm:flex flex-wrap items-center gap-3"
            >
              <span className="text-sm font-bold text-white">Popular:</span>
              {["React Mastery", "Node.js Backend", "Web Design", "Python Basics"].map((term) => (
                <motion.button
                  key={term}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSearchTerm(term)}
                  className="px-4 py-2 text-sm font-semibold text-orange-700 bg-white rounded-full transition-all duration-200 whitespace-nowrap shadow-md hover:shadow-lg hover:bg-orange-50"
                >
                  {term}
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ============ MAIN LAYOUT ============ */}
      <main className="flex-grow bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* ============ SIDEBAR FILTERS ============ */}
            <aside className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg border border-gray-200 p-5 sticky top-20 space-y-6 max-h-[calc(100vh-100px)] overflow-y-auto"
              >
                {/* Filter Header */}
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Filter className="h-5 w-5 text-orange-600" />
                    Filters
                  </h2>
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={clearAllFilters}
                      className="text-xs text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-1"
                    >
                      <X className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>

                {/* Level Filter */}
                <CheckboxGroup
                  label="Level"
                  options={levelOptions}
                  selected={selectedLevel}
                  onChange={setSelectedLevel}
                />

                {/* Category Filter */}
                <CheckboxGroup
                  label="Category"
                  options={categoryOptions}
                  selected={selectedCategory}
                  onChange={setSelectedCategory}
                />

                {/* Active Filters Display */}
                {activeFiltersCount > 0 && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-600 font-semibold mb-2.5 uppercase tracking-wide">Applied Filters:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedLevel.map(level => (
                        <Badge key={level} variant="outline" className="text-xs border-orange-200 bg-orange-50 text-orange-700 font-medium">
                          {levelOptions.find(o => o.value === level)?.label}
                        </Badge>
                      ))}
                      {selectedCategory.map(cat => (
                        <Badge key={cat} variant="outline" className="text-xs border-blue-200 bg-blue-50 text-blue-700 font-medium">
                          {categoryOptions.find(o => o.value === cat)?.label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </aside>

            {/* ============ PROGRAMS SECTION ============ */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-6 bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between flex-wrap gap-3"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-orange-600" />
                  <p className="text-sm font-semibold text-gray-900">
                    <span className="text-orange-600 font-bold text-base">{filteredPrograms.length}</span> Programs
                  </p>
                </div>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-700"
                >
                  <option value="latest">Latest</option>
                  <option value="popular">Most Popular</option>
                </select>
              </motion.div>

              {/* Loading State */}
              {isLoading && (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <ProgramCardSkeleton key={i} />
                  ))}
                </div>
              )}

              {/* Programs List */}
              {!isLoading && (
                <AnimatePresence mode="wait">
                  {filteredPrograms.length > 0 ? (
                    <motion.div
                      key="programs-list"
                      variants={containerVariants}
                      initial="hidden"
                      animate="visible"
                      className="space-y-3"
                    >
                      {filteredPrograms.map((program) => (
                        <motion.div key={program.id} variants={cardVariants}>
                          <Card className="group bg-white border border-gray-200 hover:border-orange-400 hover:shadow-lg transition-all duration-300 rounded-lg overflow-hidden">
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-4">
                                {/* Left Section */}
                                <div className="flex items-start space-x-4 flex-1 min-w-0">
                                  {/* Program Logo */}
                                  <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow">
                                    <BookOpen className="w-7 h-7 text-orange-600" />
                                  </div>

                                  {/* Program Details */}
                                  <div className="flex-1 min-w-0">
                                    <Link to={`/programs/${program.id}`} className="group/link">
                                      <h3 className="text-base font-bold text-gray-900 group-hover/link:text-orange-600 transition-colors mb-0.5 line-clamp-1">
                                        {program.title}
                                      </h3>
                                    </Link>
                                    
                                    {/* Meta Information */}
                                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-600 mb-2.5">
                                      <Badge className={`${getLevelColor(program.level)} border px-2.5 py-1 font-semibold`}>
                                        {program.level}
                                      </Badge>
                                      <div className="flex items-center gap-1 font-medium text-gray-700">
                                        <Clock className="h-3.5 w-3.5 text-orange-600" />
                                        {program.duration}
                                      </div>
                                      <div className="flex items-center gap-1 font-medium text-gray-700">
                                        <Users className="h-3.5 w-3.5 text-orange-600" />
                                        {program.enrolledCount || 0} enrolled
                                      </div>
                                      {program.enrolledCount > 100 && !isEnrolled(program.id) && (
                                        <Badge className="bg-orange-500 text-white border-0 px-2 py-0.5 flex items-center gap-1">
                                          <TrendingUp className="h-3 w-3" />
                                          Trending
                                        </Badge>
                                      )}
                                      {isEnrolled(program.id) && (
                                        <Badge className="bg-green-600 text-white border-0 px-2 py-0.5 flex items-center gap-1">
                                          <CheckCircle2 className="h-3 w-3" />
                                          Enrolled
                                        </Badge>
                                      )}
                                    </div>

                                    {/* Description */}
                                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-2">
                                      {program.description}
                                    </p>

                                    {/* Skills - CLICKABLE */}
                                    {program.skills && program.skills.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5">
                                        {program.skills.slice(0, 4).map((skill, idx) => (
                                          <motion.button
                                            key={idx}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => handleSkillClick(skill)}
                                            className="text-xs font-medium border-orange-200 text-orange-700 bg-orange-50 hover:bg-orange-100 transition-colors rounded-md px-2.5 py-1 border cursor-pointer group/skill"
                                          >
                                            <span className="group-hover/skill:mr-1 transition-all">{skill}</span>
                                            <ExternalLink className="h-2.5 w-2.5 inline opacity-0 group-hover/skill:opacity-100 transition-opacity" />
                                          </motion.button>
                                        ))}
                                        {program.skills.length > 4 && (
                                          <Badge 
                                            variant="outline" 
                                            className="text-xs font-medium border-gray-300 text-gray-700 bg-gray-50"
                                          >
                                            +{program.skills.length - 4}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Right Section - Actions */}
                                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                                  <motion.button 
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => toggleSaveProgram(program.id)}
                                    className={`p-1.5 rounded-lg transition-all duration-200 ${
                                      savedPrograms.has(program.id)
                                        ? 'text-orange-600 bg-orange-50'
                                        : 'text-gray-400 hover:text-orange-600 hover:bg-orange-50'
                                    }`}
                                    aria-label={savedPrograms.has(program.id) ? "Remove from saved" : "Save program"}
                                  >
                                    {savedPrograms.has(program.id) ? (
                                      <Bookmark className="h-4 w-4 fill-current" />
                                    ) : (
                                      <Bookmark className="h-4 w-4" />
                                    )}
                                  </motion.button>
                                  <Link to={`/programs/${program.id}`}>
                                    <Button 
                                      size="sm"
                                      className={`font-semibold px-4 py-1.5 text-xs shadow-sm hover:shadow-md transition-all rounded ${
                                        isEnrolled(program.id)
                                          ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
                                          : 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white'
                                      }`}
                                    >
                                      {isEnrolled(program.id) ? 'Continue' : 'Explore'}
                                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                    </Button>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="no-programs"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-lg border border-gray-200"
                    >
                      <div className="mb-4 p-6 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl shadow-sm">
                        <BookOpen className="h-12 w-12 text-orange-600 mx-auto" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">No Programs Found</h2>
                      <p className="text-gray-600 text-sm mb-6 max-w-md">
                        Try adjusting your search criteria or filters to find more programs
                      </p>
                      <Button
                        onClick={clearAllFilters}
                        className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold px-6 py-2 text-sm shadow-md rounded-lg"
                      >
                        <RefreshCw className="mr-1.5 h-4 w-4" />
                        Reset Filters
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              {/* Load More */}
              {!isLoading && filteredPrograms.length > 0 && (
                <div className="flex justify-center mt-8">
                  <Button
                    variant="outline"
                    className="border-2 border-orange-600 text-orange-600 hover:bg-orange-50 font-semibold px-10 py-2 text-sm rounded-lg shadow-sm hover:shadow-md transition-all"
                  >
                    Load More Programs
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SkillProgramsPage;
