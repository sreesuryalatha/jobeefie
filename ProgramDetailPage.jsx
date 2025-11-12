import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { motion } from "framer-motion";
import {
  BookOpen,
  ArrowLeft,
  Users,
  Clock,
  Award,
  CheckCircle,
  Play,
  FileText,
  Target,
  Sparkles,
  BookMarked,
} from "lucide-react";

const ProgramDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [program, setProgram] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    fetchProgramDetails();
  }, [id]);

  const fetchProgramDetails = async () => {
    try {
      const response = await API.get(`/programs/${id}`);

      if (response.data.success) {
        setProgram(response.data.data);
      }
    } catch (error) {
      console.error("Fetch program error:", error);
      toast({
        title: "Error",
        description: "Failed to fetch program details",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login as a student to enroll",
        variant: "destructive",
      });
      navigate("/login/student");
      return;
    }

    if (currentUser.role !== "student") {
      toast({
        title: "Students Only",
        description: "Only students can enroll in programs",
        variant: "destructive",
      });
      return;
    }

    setIsEnrolling(true);
    try {
      const response = await API.post(
        `/programs/${id}/enroll`,
        {}
      );

      if (response.data.success) {
        toast({
          title: "Success!",
          description: "You have been enrolled in this program",
        });
        setIsEnrolled(true);
        navigate("/student/my-programs");
      }
    } catch (error) {
      console.error("Enroll error:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to enroll",
        variant: "destructive",
      });
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading program...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Program Not Found</h2>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const getLevelColor = (level) => {
    const colors = {
      beginner: "bg-green-100 text-green-800",
      intermediate: "bg-yellow-100 text-yellow-800",
      advanced: "bg-red-100 text-red-800",
    };
    return colors[level] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl">
                    <BookOpen className="h-8 w-8" />
                  </div>
                  <div>
                    <Badge className={getLevelColor(program.level) + " mb-2"}>
                      {program.level}
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-bold">
                      {program.title}
                    </h1>
                  </div>
                </div>
                
                <p className="text-xl text-blue-100 mb-6">
                  {program.description}
                </p>
                
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                    <Users className="h-4 w-4" />
                    <span>{program.enrolledCount || 0} students enrolled</span>
                  </div>
                  {program.duration && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                      <Clock className="h-4 w-4" />
                      <span>{program.duration}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                    <BookMarked className="h-4 w-4" />
                    <span>{program.modules?.length || 0} modules</span>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Enrollment Card */}
            <div className="lg:col-span-1">
              <Card className="bg-white/95 backdrop-blur-sm">
                <CardContent className="p-6">
                  {program.thumbnail ? (
                    <img
                      src={program.thumbnail}
                      alt={program.title}
                      className="w-full h-40 object-cover rounded-lg mb-4"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.insertAdjacentHTML('afterbegin', `
                          <div class="w-full h-40 bg-gradient-to-br from-blue-100 via-indigo-100 to-blue-50 rounded-lg mb-4 flex items-center justify-center">
                            <div class="relative">
                              <div class="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl"></div>
                              <div class="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-xl border-4 border-white">
                                <span class="text-4xl font-bold text-white">${program.title.charAt(0).toUpperCase()}</span>
                              </div>
                            </div>
                          </div>
                        `);
                      }}
                    />
                  ) : (
                    <div className="w-full h-40 bg-gradient-to-br from-blue-100 via-indigo-100 to-blue-50 rounded-lg mb-4 flex items-center justify-center">
                      <div className="relative">
                        <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl"></div>
                        <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-xl border-4 border-white">
                          <span className="text-4xl font-bold text-white">
                            {program.title.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Category</p>
                      <Badge variant="outline">{program.category}</Badge>
                    </div>
                    
                    <Button
                      onClick={handleEnroll}
                      disabled={isEnrolling || isEnrolled}
                      className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-lg font-semibold"
                    >
                      {isEnrolled ? (
                        <>
                          <CheckCircle className="h-5 w-5 mr-2" />
                          Enrolled
                        </>
                      ) : isEnrolling ? (
                        "Enrolling..."
                      ) : (
                        <>
                          <Play className="h-5 w-5 mr-2" />
                          Enroll Now - Free
                        </>
                      )}
                    </Button>
                    
                    {program.videoUrl && (
                      <Button variant="outline" className="w-full">
                        <Play className="h-4 w-4 mr-2" />
                        Watch Intro Video
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* What You'll Learn */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  What You'll Learn
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {program.skills?.map((skill) => (
                    <div key={skill} className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                      <span className="text-gray-700">{skill}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Course Content */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Course Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                {program.modules && program.modules.length > 0 ? (
                  <div className="space-y-3">
                    {program.modules.map((module, index) => (
                      <div
                        key={module.id}
                        className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">
                            {module.title}
                          </h4>
                          {module.estimatedDuration && (
                            <p className="text-sm text-gray-600 mt-1">
                              <Clock className="h-3 w-3 inline mr-1" />
                              {module.estimatedDuration}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">Content will be available after enrollment</p>
                )}
              </CardContent>
            </Card>

            {/* AI-Powered Learning */}
            <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  AI-Powered Learning Experience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">
                  This program features AI-generated content and assessments tailored to your learning pace. Get personalized feedback and adaptive testing to maximize your learning outcomes.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Prerequisites */}
            {program.prerequisites && program.prerequisites.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Prerequisites</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {program.prerequisites.map((prereq) => (
                      <li key={prereq} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span>{prereq}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Instructor */}
            {program.recruiter && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Instructor</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                      {program.recruiter.firstName?.charAt(0)}
                      {program.recruiter.lastName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {program.recruiter.firstName} {program.recruiter.lastName}
                      </p>
                      {program.recruiter.companyName && (
                        <p className="text-sm text-gray-600">
                          {program.recruiter.companyName}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Certificate */}
            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-600" />
                  Get Certified
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700">
                  Complete all modules and pass the assessments to earn your certificate of completion.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProgramDetailPage;
