import React, { useCallback, useMemo, useRef, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import Pagination from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import AdvancedFiltersWrapper from "@/components/jobs/AdvancedFiltersWrapper";
import API from "@/services/api";
import advancedSearch from "@/lib/advancedSearch";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Briefcase, 
  MapPin, 
  Search, 
  Building2, 
  Clock, 
  Filter,
  ArrowRight,
  ChevronDown,
  Check,
  RefreshCw,
  Bookmark,
  AlertCircle,
  X,
  ChevronRight,
} from "lucide-react";

// ============ CUSTOM DROPDOWN COMPONENT ============
const CustomSelect = React.memo(({ value, onChange, options, placeholder, id, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = useCallback((optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  }, [onChange]);

  const selectedOption = useMemo(() => options.find(opt => opt.value === value), [options, value]);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-full px-3 py-2.5 text-left bg-white border border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all flex items-center justify-between text-sm font-medium rounded-lg"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={value ? "text-gray-900" : "text-gray-500"}>
          {displayText}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ml-2 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute z-[9999] w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
            role="listbox"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={`w-full px-3 py-2.5 text-left text-sm transition-colors flex items-center justify-between font-medium ${
                  value === option.value 
                    ? 'bg-orange-50 text-orange-700 border-l-4 border-orange-600' 
                    : 'text-gray-700 hover:bg-gray-50 border-l-4 border-transparent'
                }`}
                role="option"
                aria-selected={value === option.value}
              >
                <span>{option.label}</span>
                {value === option.value && (
                  <Check className="h-4 w-4 text-orange-600 flex-shrink-0" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

CustomSelect.displayName = "CustomSelect";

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

// ============ SLIDER COMPONENT ============
const SalarySlider = React.memo(({ min, max, minValue, maxValue, onChange }) => (
  <div className="space-y-3">
    <p className="text-sm font-bold text-gray-900">Salary Range</p>
    <div className="space-y-2">
      <input
        type="range"
        min={min}
        max={max}
        value={minValue}
        onChange={(e) => onChange([parseInt(e.target.value), maxValue])}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <input
        type="range"
        min={min}
        max={max}
        value={maxValue}
        onChange={(e) => onChange([minValue, parseInt(e.target.value)])}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <div className="flex justify-between items-center text-sm text-gray-600">
        <span>₹{minValue} LPA</span>
        <span>₹{maxValue} LPA</span>
      </div>
    </div>
  </div>
));

SalarySlider.displayName = "SalarySlider";

// ============ SKELETON LOADING COMPONENT ============
const JobCardSkeleton = () => (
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

// ============ MAIN JOB LISTING PAGE ============
const JobListingPage = () => {
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [searchTerm, setSearchTerm] = useState(""); // Input value
  const [activeSearchTerm, setActiveSearchTerm] = useState(""); // Actually used for search
  const [isLoading, setIsLoading] = useState(true);
  const [savedJobs, setSavedJobs] = useState(new Set());
  const { toast } = useToast();
  const abortControllerRef = React.useRef(null);

  // Advanced Filters State - use function form to ensure stable initial state
  const [filters, setFilters] = useState(() => ({
    locations: [],
    experience: [],
    jobType: [],
    workMode: [],
    industry: [],
    postedDate: null,
    salaryMin: 0,
    salaryMax: 100,
  }));
  
  // Use refs to keep stable callback references
  const filtersRef = React.useRef(filters);
  React.useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);
  const [facetCounts, setFacetCounts] = useState({});

  // Initialize pagination with URL sync
  const pagination = usePagination({
    initialPage: 1,
    initialLimit: 20,
    totalItems: totalJobs,
    syncWithUrl: true,
  });
  
  // Keep pagination ref for stable access
  const paginationRef = React.useRef(pagination);
  React.useEffect(() => {
    paginationRef.current = pagination;
  }, [pagination]);

  // Trigger search only on Enter or button click
  const handleSearch = useCallback(() => {
    setActiveSearchTerm(searchTerm);
    pagination.goToPage(1); // Reset to first page on new search
  }, [searchTerm, pagination]);

  useEffect(() => {
    // Abort previous fetch if still running
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    fetchJobs(abortControllerRef.current.signal);
    
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [pagination.page, pagination.limit, filters, activeSearchTerm]); // Only activeSearchTerm, not searchTerm

  const fetchJobs = async (signal) => {
    try {
      setIsLoading(true);
      
      // Use advanced search if there's an active search term
      if (activeSearchTerm && activeSearchTerm.trim().length > 0) {
        const result = await advancedSearch.search({
          query: activeSearchTerm,
          location: filters.locations?.length > 0 ? filters.locations[0] : null,
          filters: {
            experience: filters.experience,
            jobType: filters.jobType,
            workMode: filters.workMode,
            salaryMin: filters.salaryMin > 0 ? filters.salaryMin : null,
            salaryMax: filters.salaryMax < 100 ? filters.salaryMax : null,
          },
          page: pagination.page,
          limit: pagination.limit,
          sortBy: 'relevance'
        });
        
        // Check if aborted
        if (signal?.aborted) return;
        
        if (result.success) {
          setJobs(result.data.jobs || []);
          setTotalJobs(result.data.pagination?.total || 0);
          setFacetCounts(result.data.searchMetadata || {});
          setIsLoading(false);
          
          // Show toast if spelling was corrected
          if (result.data.searchMetadata?.correctedSpelling) {
            toast({
              title: "Search Enhanced",
              description: "We corrected some spellings to give you better results.",
              duration: 3000,
            });
          }
        }
      } else {
        // Fallback to regular API for browsing without search
        const timestamp = new Date().getTime();
        const params = {
          status: "active",
          page: pagination.page,
          limit: pagination.limit,
          _t: timestamp,
        };
        
        // Add filters
        if (filters.locations?.length) params.locations = filters.locations.join(',');
        if (filters.experience?.length) params.experience = filters.experience.join(',');
        if (filters.jobType?.length) params.jobType = filters.jobType.join(',');
        if (filters.workMode?.length) params.workMode = filters.workMode.join(',');
        if (filters.industry?.length) params.industry = filters.industry.join(',');
        if (filters.postedDate) params.postedDate = filters.postedDate;
        if (filters.salaryMin > 0) params.salaryMin = filters.salaryMin;
        if (filters.salaryMax < 100) params.salaryMax = filters.salaryMax;
        
        const response = await API.get("/jobs", { 
          params,
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          },
          signal
        });
        
        // Check if aborted
        if (signal?.aborted) return;
        
        if (response.data.success) {
          setJobs(response.data.data.jobs || []);
          setTotalJobs(response.data.data.pagination?.total || 0);
          setIsLoading(false);
        }
      }
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'CanceledError') {
        console.log('Fetch aborted');
        return;
      }
      
      console.error("Failed to fetch jobs:", error);
      toast({
        title: "Error Loading Jobs",
        description: "Failed to load jobs. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  // Handle save search - use ref to avoid recreating on filter changes
  const handleSaveSearch = useCallback(async (searchName) => {
    try {
      await API.post('/saved-searches', {
        name: searchName,
        filters: filtersRef.current,
      });
      toast({
        title: "Search Saved!",
        description: `Your search "${searchName}" has been saved successfully.`,
      });
    } catch (error) {
      console.error('Save search error:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save search. Please try again.",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Handle create job alert - use ref to avoid recreating on filter changes
  const handleCreateAlert = useCallback(async (alertData) => {
    try {
      await API.post('/job-alerts', {
        name: alertData.name,
        filters: filtersRef.current,
        frequency: alertData.frequency || 'daily',
        email: alertData.email,
        emailEnabled: alertData.emailEnabled ?? true,
        pushEnabled: alertData.pushEnabled ?? true,
      });
      toast({
        title: "Alert Created!",
        description: `You'll receive ${alertData.frequency || 'daily'} notifications for matching jobs.`,
      });
    } catch (error) {
      console.error('Create alert error:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to create alert. Please try again.",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Memoized filter change handler
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
    // Reset to page 1 when filters change to avoid empty results
    if (paginationRef.current) {
      paginationRef.current.goToPage(1);
    }
  }, []);

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setSearchTerm("");
    setActiveSearchTerm("");
    setFilters({
      locations: [],
      experience: [],
      jobType: [],
      workMode: [],
      industry: [],
      postedDate: null,
      salaryMin: 0,
      salaryMax: 100,
    });
    toast({
      title: "Filters Cleared",
      description: "All filters have been reset.",
    });
  }, [toast]);

  const toggleSaveJob = useCallback((jobId) => {
    setSavedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
        toast({
          title: "Job Saved",
          description: "You can view it in your saved jobs later.",
          variant: "default",
        });
      }
      return newSet;
    });
  }, [toast]);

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

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* ============ COMPACT HERO SECTION ============ */}
      <section className="bg-gradient-to-r from-orange-600 to-orange-500 pt-8 pb-10 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-5xl mx-auto"
          >
            {/* Heading */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 leading-tight">
              Find Your Next Role Today
            </h1>
            
            <p className="text-orange-100 text-sm sm:text-base md:text-lg mb-6 font-light max-w-2xl">
              Discover amazing career opportunities from leading companies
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
                  placeholder="Search by job title, company, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full border-0 outline-none bg-transparent h-9 sm:h-10 text-xs sm:text-sm placeholder:text-gray-400 text-gray-900 font-medium"
                  aria-label="Search jobs"
                />
              </div>

              <Button 
                onClick={handleSearch}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 sm:px-8 h-9 sm:h-10 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex-shrink-0 text-sm sm:text-base"
                aria-label="Search for jobs"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </motion.div>

            {/* Popular Searches - RESPONSIVE */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-4 hidden sm:flex flex-wrap items-center gap-2 text-xs"
            >
              <span className="text-orange-100 font-medium">Popular:</span>
              {["Frontend Dev", "UI/UX Designer", "Product Manager", "Data Analyst"].map((term) => (
                <motion.button
                  key={term}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSearchTerm(term);
                    setActiveSearchTerm(term);
                    pagination.goToPage(1);
                  }}
                  className="px-3 py-1.5 font-medium text-orange-700 bg-white/25 hover:bg-white/35 rounded-full transition-all duration-200 whitespace-nowrap"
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
            
            {/* ============ SIDEBAR FILTERS (Advanced Filters Component) ============ */}
            <aside className="lg:col-span-1">
              <AdvancedFiltersWrapper
                filters={filters}
                onFiltersChange={handleFiltersChange}
                facetCounts={facetCounts}
                onSaveSearch={handleSaveSearch}
                onCreateAlert={handleCreateAlert}
              />
            </aside>

            {/* ============ JOB LISTINGS SECTION ============ */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-6 bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-orange-600" />
                  <p className="text-sm font-semibold text-gray-900">
                    <span className="text-orange-600 font-bold text-base">{totalJobs}</span> Jobs Found
                  </p>
                </div>
                <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500">
                  <option>Latest</option>
                  <option>Most Relevant</option>
                  <option>Salary - High to Low</option>
                  <option>Salary - Low to High</option>
                </select>
              </motion.div>

              {/* Loading State */}
              {isLoading && (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <JobCardSkeleton key={i} />
                  ))}
                </div>
              )}

              {/* Job List */}
              {!isLoading && (
                <AnimatePresence mode="wait">
                  {jobs.length > 0 ? (
                    <motion.div
                      key="jobs-list"
                      variants={containerVariants}
                      initial="hidden"
                      animate="visible"
                      className="space-y-3"
                    >
                      {jobs.map((job) => (
                        <motion.div key={job.id} variants={cardVariants}>
                          <Card className="group bg-white border border-gray-200 hover:border-orange-400 hover:shadow-lg transition-all duration-300 rounded-lg overflow-hidden cursor-pointer">
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-4">
                                {/* Left Section */}
                                <div className="flex items-start space-x-4 flex-1 min-w-0">
                                  {/* Company Logo */}
                                  <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow">
                                    <Building2 className="w-7 h-7 text-orange-600" />
                                  </div>

                                  {/* Job Details */}
                                  <div className="flex-1 min-w-0">
                                    <Link to={`/jobs/${job.id}`} className="group/link">
                                      <h3 className="text-base font-bold text-gray-900 group-hover/link:text-orange-600 transition-colors mb-0.5 line-clamp-1">
                                        {job.title}
                                      </h3>
                                    </Link>
                                    <p className="text-sm font-semibold text-gray-600 mb-2.5">
                                      {job.company}
                                    </p>
                                    
                                    {/* Meta Information */}
                                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-600 mb-2.5">
                                      <div className="flex items-center gap-1 px-2.5 py-1 bg-gray-100 rounded font-medium text-gray-700">
                                        <Briefcase className="h-3.5 w-3.5 text-orange-600" />
                                        {job.type}
                                      </div>
                                      <div className="flex items-center gap-1 font-medium text-gray-700">
                                        <MapPin className="h-3.5 w-3.5 text-orange-600" />
                                        {job.location}
                                      </div>
                                      <div className="flex items-center gap-1 font-medium text-gray-700">
                                        <Building2 className="h-3.5 w-3.5 text-orange-600" />
                                        {job.workMode}
                                      </div>
                                      {job.isOnHold && (
                                        <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-300 flex items-center gap-1 font-medium text-xs">
                                          <AlertCircle className="h-3 w-3" />
                                          On Hold
                                        </Badge>
                                      )}
                                    </div>

                                    {/* Description */}
                                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-2">
                                      {job.description}
                                    </p>

                                    {/* Skills */}
                                    {job.skills && job.skills.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5">
                                        {job.skills.slice(0, 4).map((skill, idx) => (
                                          <Badge 
                                            key={idx} 
                                            variant="outline" 
                                            className="text-xs font-medium border-orange-200 text-orange-700 bg-orange-50 hover:bg-orange-100 transition-colors"
                                          >
                                            {skill}
                                          </Badge>
                                        ))}
                                        {job.skills.length > 4 && (
                                          <Badge 
                                            variant="outline" 
                                            className="text-xs font-medium border-gray-300 text-gray-700 bg-gray-50"
                                          >
                                            +{job.skills.length - 4}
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
                                    onClick={() => toggleSaveJob(job.id)}
                                    className={`p-1.5 rounded-lg transition-all duration-200 ${
                                      savedJobs.has(job.id)
                                        ? 'text-orange-600 bg-orange-50'
                                        : 'text-gray-400 hover:text-orange-600 hover:bg-orange-50'
                                    }`}
                                    aria-label={savedJobs.has(job.id) ? "Remove from saved" : "Save job"}
                                  >
                                    {savedJobs.has(job.id) ? (
                                      <Bookmark className="h-4 w-4 fill-current" />
                                    ) : (
                                      <Bookmark className="h-4 w-4" />
                                    )}
                                  </motion.button>
                                  <Link to={`/jobs/${job.id}`}>
                                    <Button 
                                      disabled={job.isOnHold}
                                      size="sm"
                                      className={`font-semibold px-4 py-1.5 text-xs shadow-sm hover:shadow-md transition-all rounded ${
                                        job.isOnHold 
                                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                          : 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white'
                                      }`}
                                    >
                                      {job.isOnHold ? 'On Hold' : 'View'}
                                      {!job.isOnHold && <ArrowRight className="ml-1.5 h-3.5 w-3.5" />}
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
                      key="no-jobs"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-lg border border-gray-200"
                    >
                      <div className="mb-4 p-6 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl shadow-sm">
                        <Briefcase className="h-12 w-12 text-orange-600 mx-auto" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">No Jobs Found</h2>
                      <p className="text-gray-600 text-sm mb-6 max-w-md">
                        Try adjusting your search criteria or filters to find more opportunities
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

              {/* Pagination */}
              {!isLoading && totalJobs > 0 && (
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  totalItems={totalJobs}
                  itemsPerPage={pagination.limit}
                  onPageChange={pagination.goToPage}
                  showFirstLast={true}
                  showItemCount={true}
                  size="default"
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default JobListingPage;
