import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, Link, useNavigate } from "react-router-dom";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import {
  Briefcase,
  MapPin,
  Users,
  CalendarDays,
  Building,
  ExternalLink,
  FileText,
  DollarSign,
  Clock,
  Building2,
  ArrowLeft,
  CheckCircle2,
  Target,
  Sparkles,
  Gift,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ApplicationFitAnalysis from "@/components/ApplicationFitAnalysis";

// Enhanced Application Modal Component
const JobApplicationModal = ({ isOpen, onClose, job, onSubmit }) => {
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    phone: "",
    currentPosition: "",
    currentCompany: "",
    linkedinProfile: "",
    portfolioUrl: "",
    availabilityPeriod: "",
    experience: "",
    coverLetter: "",
    resumeUrl: "",
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  };

  const processFile = (file) => {
    if (file) {
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        setResumeFile(file);
        setFormData((prev) => ({
          ...prev,
          resumeUrl: `resume_${Date.now()}_${file.name}`,
        }));
      } else {
        alert("Please upload a PDF file only.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const submissionData = {
        ...formData,
        resumeFile: resumeFile,
      };
      await onSubmit(submissionData);
      onClose();
      setFormData({
        email: "",
        fullName: "",
        phone: "",
        currentPosition: "",
        currentCompany: "",
        linkedinProfile: "",
        portfolioUrl: "",
        availabilityPeriod: "",
        experience: "",
        coverLetter: "",
        resumeUrl: "",
      });
      setResumeFile(null);
    } catch (error) {
      console.error("Application submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto border-0 shadow-2xl">
        <DialogHeader className="space-y-3 pb-6 border-b">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                Apply for this role
              </DialogTitle>
              <DialogDescription className="text-base mt-2">
                {job?.title} at <span className="font-semibold text-slate-700">{job?.company}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          {/* Personal Information Section */}
          <div className="bg-slate-50 p-6 rounded-xl space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <Label htmlFor="fullName" className="text-base font-semibold text-slate-900 mb-2 block">
                  Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter your full name"
                  className="h-12 text-base"
                  maxLength={200}
                  required
                />
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="text-base font-semibold text-slate-900 mb-2 block">
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="your.email@example.com"
                  className="h-12 text-base"
                  maxLength={320}
                  required
                />
              </div>

              {/* Phone Number */}
              <div>
                <Label htmlFor="phone" className="text-base font-semibold text-slate-900 mb-2 block">
                  Phone Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="h-12 text-base"
                  maxLength={50}
                  required
                />
              </div>

              {/* Current Position */}
              <div>
                <Label htmlFor="currentPosition" className="text-base font-semibold text-slate-900 mb-2 block">
                  Current Position/Role
                </Label>
                <Input
                  id="currentPosition"
                  type="text"
                  value={formData.currentPosition}
                  onChange={(e) => setFormData((prev) => ({ ...prev, currentPosition: e.target.value }))}
                  placeholder="e.g., Software Engineer, Student, etc."
                  className="h-12 text-base"
                  maxLength={200}
                />
              </div>

              {/* Current Company/Institution */}
              <div>
                <Label htmlFor="currentCompany" className="text-base font-semibold text-slate-900 mb-2 block">
                  Current Company/Institution
                </Label>
                <Input
                  id="currentCompany"
                  type="text"
                  value={formData.currentCompany}
                  onChange={(e) => setFormData((prev) => ({ ...prev, currentCompany: e.target.value }))}
                  placeholder="Company or University name"
                  className="h-12 text-base"
                  maxLength={200}
                />
              </div>

              {/* Availability Period */}
              <div>
                <Label htmlFor="availabilityPeriod" className="text-base font-semibold text-slate-900 mb-2 block">
                  Notice Period/Availability
                </Label>
                <Input
                  id="availabilityPeriod"
                  type="text"
                  value={formData.availabilityPeriod}
                  onChange={(e) => setFormData((prev) => ({ ...prev, availabilityPeriod: e.target.value }))}
                  placeholder="e.g., Immediate, 30 days, 2 months"
                  className="h-12 text-base"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-4">
              {/* LinkedIn Profile */}
              <div>
                <Label htmlFor="linkedinProfile" className="text-base font-semibold text-slate-900 mb-2 block">
                  LinkedIn Profile
                </Label>
                <Input
                  id="linkedinProfile"
                  type="url"
                  value={formData.linkedinProfile}
                  onChange={(e) => setFormData((prev) => ({ ...prev, linkedinProfile: e.target.value }))}
                  placeholder="https://linkedin.com/in/yourprofile"
                  className="h-12 text-base"
                  maxLength={1000}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Max 1000 characters
                </p>
              </div>

              {/* Portfolio/Website URL */}
              <div>
                <Label htmlFor="portfolioUrl" className="text-base font-semibold text-slate-900 mb-2 block">
                  Portfolio/Website URL
                </Label>
                <Input
                  id="portfolioUrl"
                  type="url"
                  value={formData.portfolioUrl}
                  onChange={(e) => setFormData((prev) => ({ ...prev, portfolioUrl: e.target.value }))}
                  placeholder="https://yourportfolio.com"
                  className="h-12 text-base"
                  maxLength={1000}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Max 1000 characters
                </p>
              </div>
            </div>
          </div>

          {/* Resume Upload with Drag & Drop */}
          <div>
            <Label className="text-base font-semibold text-slate-900 mb-3 block">
              Resume/CV <span className="text-red-500">*</span>
            </Label>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : resumeFile
                  ? "border-green-400 bg-green-50"
                  : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
              }`}
            >
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                required
              />
              <div className="text-center">
                {resumeFile ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle2 className="h-12 w-12 text-green-600 mb-3" />
                    <p className="font-semibold text-slate-900">{resumeFile.name}</p>
                    <p className="text-sm text-slate-600 mt-1">
                      {(resumeFile.size / 1024).toFixed(2)} KB
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setResumeFile(null);
                      }}
                      className="mt-3"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Upload className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                    <p className="font-semibold text-slate-900 mb-1">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-slate-600">PDF only (Max 10MB)</p>
                  </div>
                )}
              </div>
            </div>
          </div>


          {/* Experience */}
          <div>
            <Label htmlFor="experience" className="text-base font-semibold text-slate-900 mb-2 block">
              Relevant Experience
            </Label>
            <Textarea
              id="experience"
              value={formData.experience}
              onChange={(e) => setFormData((prev) => ({ ...prev, experience: e.target.value }))}
              placeholder="Describe your relevant experience and skills..."
              rows={4}
              className="resize-none text-base"
            />
          </div>

          {/* Cover Letter */}
          <div>
            <Label htmlFor="coverLetter" className="text-base font-semibold text-slate-900 mb-2 block">
              Cover Letter
            </Label>
            <Textarea
              id="coverLetter"
              value={formData.coverLetter}
              onChange={(e) => setFormData((prev) => ({ ...prev, coverLetter: e.target.value }))}
              placeholder="Tell us why you're the perfect fit for this role..."
              rows={6}
              className="resize-none text-base"
            />
            <p className="text-sm text-slate-500 mt-2">
              Tip: Mention specific skills from the job description
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 h-12 text-base">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !resumeFile || !formData.fullName || !formData.email || !formData.phone}
              className="flex-1 h-12 text-base bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2" />
                  Submitting...
                </>
              ) : (
                "Submit Application"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showAnalysisDialog, setShowAnalysisDialog] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const currentUser = authService.getCurrentUser();
  const abortControllerRef = React.useRef(null);

  useEffect(() => {
    // Abort previous fetch if still running
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    fetchJobDetails(abortControllerRef.current.signal);
    
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [id]);

  const fetchJobDetails = async (signal) => {
    try {
      setIsLoading(true);
      const response = await API.get(`/jobs/${id}`, { signal });

      // Check if aborted
      if (signal?.aborted) return;

      if (response.data.success) {
        const jobData = response.data.data;
        const appliedStatus = currentUser && jobData.applications 
          ? !!jobData.applications.find((app) => app.studentId === currentUser.id)
          : false;

        // Atomic state update
        setJob(jobData);
        setHasApplied(appliedStatus);
        setIsLoading(false);
      }
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'CanceledError') {
        console.log('Fetch aborted');
        return;
      }
      
      console.error("Failed to fetch job:", error);
      toast({
        title: "Error",
        description: "Failed to load job details. Please try again.",
        variant: "destructive",
      });
      navigate("/jobs");
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login as a student to apply for jobs.",
        variant: "destructive",
      });
      navigate("/login/student");
      return;
    }

    if (currentUser.role !== "student") {
      toast({
        title: "Students Only",
        description: "Only students can apply for jobs.",
        variant: "destructive",
      });
      return;
    }

    if (job.isOnHold) {
      toast({
        title: "Job On Hold",
        description: "This job is currently on hold and not accepting applications.",
        variant: "destructive",
      });
      return;
    }

    if (hasApplied) {
      toast({
        title: "Already Applied",
        description: "You have already applied for this job.",
        variant: "destructive",
      });
      return;
    }

    setShowApplicationModal(true);
  };

  const handleApplicationSubmit = async (applicationData) => {
    try {
      const formData = new FormData();
      formData.append("email", applicationData.email);
      formData.append("fullName", applicationData.fullName);
      formData.append("phone", applicationData.phone);
      formData.append("currentPosition", applicationData.currentPosition);
      formData.append("currentCompany", applicationData.currentCompany);
      formData.append("linkedinProfile", applicationData.linkedinProfile);
      formData.append("portfolioUrl", applicationData.portfolioUrl);
      formData.append("availabilityPeriod", applicationData.availabilityPeriod);
      formData.append("experience", applicationData.experience);
      formData.append("coverLetter", applicationData.coverLetter);

      if (applicationData.resumeFile) {
        formData.append("resume", applicationData.resumeFile);
      }

      const response = await API.post(`/jobs/${id}/apply`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        // Update state immediately for instant feedback
        setHasApplied(true);
        setShowApplicationModal(false);
        
        toast({
          title: "Application Sent!",
          description: `You have successfully applied for ${job.title}.`,
        });
        
        // Refresh job details to get updated applications count
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
        fetchJobDetails(abortControllerRef.current.signal);
      }
    } catch (error) {
      console.error("Application error:", error);
      
      // Handle validation errors specifically
      if (error.response?.data?.errors) {
        const validationMessages = error.response.data.errors
          .map(err => `${err.field}: ${err.message}`)
          .join(', ');
        
        toast({
          title: "Validation Error",
          description: validationMessages,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Application Failed",
          description: error.response?.data?.message || "Could not submit application.",
          variant: "destructive",
        });
      }
    }
  };

  const formatSalary = (salary) => {
    if (!salary) return "Not specified";

    if (salary.isCustom && salary.min && salary.max) {
      return `₹${salary.min}-${salary.max} LPA`;
    } else if (salary.range) {
      return `₹${salary.range} LPA`;
    }
    return "Negotiable";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="relative mx-auto mb-6">
              <div className="h-16 w-16 rounded-full border-4 border-slate-200" />
              <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
            </div>
            <p className="text-slate-600 font-medium">Loading job details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="mb-6 p-6 bg-slate-100 rounded-full inline-block">
              <Briefcase className="h-16 w-16 text-slate-400" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Job Not Found</h2>
            <p className="text-slate-600 mb-8 text-lg">
              The job you're looking for doesn't exist or has been removed.
            </p>
            <Link to="/jobs">
              <Button size="lg" className="h-12 px-8">
                Browse Other Jobs
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <Navbar />

      {/* Hero Header */}
      <section className="bg-white border-b border-slate-200/60">
        <div className="container mx-auto px-4 py-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-6 transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Back to all jobs
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
              <div className="flex-grow max-w-3xl">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl">
                    <Building className="h-8 w-8 text-blue-700" />
                  </div>
                  <div className="flex-1">
                    <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-3 leading-tight">
                      {job.title}
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-700 font-semibold mb-4">{job.company}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        <span>{job.location}</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        <span>{job.workMode}</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span>Posted {formatDate(job.postedDate)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="shrink-0 lg:sticky lg:top-24">
                <div className="flex flex-col gap-2">
                  <Badge
                    variant={job.type === "internship" ? "secondary" : "default"}
                    className="text-base px-4 py-2 capitalize"
                  >
                    {job.type}
                  </Badge>
                  {job.isOnHold && (
                    <Badge className="bg-orange-100 text-orange-800 text-base px-4 py-2">
                      On Hold
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Job Description */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-6 w-6 text-blue-700" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Job Description</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line text-base">
                    {job.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Requirements */}
            {job.requirements?.job && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Target className="h-6 w-6 text-purple-700" />
                      </div>
                      <CardTitle className="text-2xl font-bold">Requirements</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {job.requirements.job.split("\n").map((req, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 text-base">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Responsibilities */}
            {job.requirements?.responsibilities && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Sparkles className="h-6 w-6 text-orange-700" />
                      </div>
                      <CardTitle className="text-2xl font-bold">Key Responsibilities</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {job.requirements.responsibilities.split("\n").map((resp, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <div className="h-2 w-2 bg-blue-600 rounded-full shrink-0 mt-2.5" />
                          <span className="text-slate-700 text-base">{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Skills */}
            {job.skills && job.skills.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold">Required Skills</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2.5">
                      {job.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-base px-4 py-2">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Benefits */}
            {job.benefits && job.benefits.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Gift className="h-6 w-6 text-green-700" />
                      </div>
                      <CardTitle className="text-2xl font-bold">Benefits & Perks</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {job.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                          <span className="text-slate-700">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Sticky Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-24 space-y-6"
            >
              {/* Job Overview Card */}
              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-gradient-to-br from-slate-50 to-blue-50/30">
                  <CardTitle className="text-xl font-bold">Job Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 pt-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-blue-100 rounded-lg">
                      <Briefcase className="h-5 w-5 text-blue-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 mb-1 font-medium">Experience</p>
                      <p className="font-semibold text-slate-900">{job.experience || "Not specified"}</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200"></div>

                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-purple-100 rounded-lg">
                      <Users className="h-5 w-5 text-purple-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 mb-1 font-medium">Vacancies</p>
                      <p className="font-semibold text-slate-900">{job.vacancies || 1} position(s)</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200"></div>

                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-green-100 rounded-lg">
                      <DollarSign className="h-5 w-5 text-green-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 mb-1 font-medium">Salary</p>
                      <p className="font-semibold text-slate-900">{formatSalary(job.salary)}</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200"></div>

                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-orange-100 rounded-lg">
                      <CalendarDays className="h-5 w-5 text-orange-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 mb-1 font-medium">Posted Date</p>
                      <p className="font-semibold text-slate-900">{formatDate(job.postedDate)}</p>
                    </div>
                  </div>

                  {job.application?.deadline && (
                    <>
                      <div className="border-t border-slate-200"></div>
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className="h-4 w-4 text-yellow-700" />
                          <p className="text-sm font-semibold text-yellow-800">Application Deadline</p>
                        </div>
                        <p className="text-sm text-yellow-900">{formatDate(job.application.deadline)}</p>
                      </div>
                    </>
                  )}

                  {job.isOnHold && (
                    <>
                      <div className="border-t border-slate-200"></div>
                      <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertCircle className="h-4 w-4 text-orange-700" />
                          <p className="text-sm font-semibold text-orange-800">Job On Hold</p>
                        </div>
                        <p className="text-sm text-orange-900">This position is currently on hold and not accepting applications.</p>
                      </div>
                    </>
                  )}

                  <div className="border-t border-slate-200 my-6"></div>

                  {/* CTA Buttons */}
                  <div className="space-y-3">
                    {currentUser && (currentUser.role === "student" || currentUser.role === "employee") ? (
                      <>
                        <Button
                          onClick={handleApply}
                          disabled={hasApplied || job.isOnHold}
                          className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
                        >
                          {hasApplied ? (
                            <>
                              <CheckCircle2 className="h-5 w-5 mr-2" />
                              Application Submitted
                            </>
                          ) : job.isOnHold ? (
                            <>
                              <AlertCircle className="h-5 w-5 mr-2" />
                              Applications On Hold
                            </>
                          ) : (
                            "Apply for this Job"
                          )}
                        </Button>
                        
                        {/* AI Job Fit Analysis Button */}
                        <Button
                          onClick={() => {
                            setShowAnalysisDialog(true);
                            if (!hasAnalyzed) setHasAnalyzed(true);
                          }}
                          variant="outline"
                          className="w-full h-12 text-base font-semibold border-2 border-purple-600 text-purple-600 hover:bg-purple-50 hover:border-purple-700 hover:text-purple-700"
                        >
                          <Sparkles className="h-5 w-5 mr-2" />
                          {hasAnalyzed ? 'View Job Fit Analysis' : 'Analyze Job Fit with AI'}
                        </Button>
                      </>
                    ) : currentUser && currentUser.role === "recruiter" ? (
                      <div className="text-center p-4 bg-slate-100 rounded-lg">
                        <p className="text-sm text-slate-600">Recruiters cannot apply for jobs</p>
                      </div>
                    ) : (
                      <Link to="/login/student">
                        <Button className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg">
                          Login to Apply
                        </Button>
                      </Link>
                    )}

                    {job.companyUrl && (
                      <Button variant="outline" className="w-full h-11" asChild>
                        <a href={job.companyUrl} target="_blank" rel="noopener noreferrer">
                          Visit Company Website
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </a>
                      </Button>
                    )}
                  </div>

                  {job.views && (
                    <div className="text-center pt-4 border-t border-slate-200">
                      <p className="text-sm text-slate-500">
                        <span className="font-semibold text-slate-700">{job.views}</span> people viewed this job
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

            </motion.div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Application Modal */}
      <JobApplicationModal
        isOpen={showApplicationModal}
        onClose={() => setShowApplicationModal(false)}
        job={job}
        onSubmit={handleApplicationSubmit}
      />

      {/* AI Job Fit Analysis Dialog */}
      {currentUser && (currentUser.role === 'student' || currentUser.role === 'employee') && (
        <ApplicationFitAnalysis
          jobId={id}
          isOpen={showAnalysisDialog}
          onClose={() => setShowAnalysisDialog(false)}
        />
      )}
    </div>
  );
};

export default JobDetailsPage;
