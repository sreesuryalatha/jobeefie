import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, Link, useNavigate } from "react-router-dom";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { Briefcase, MapPin, Users, CalendarDays, Building, ExternalLink, Upload, FileText, DollarSign } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [job, setJob] = React.useState(null);
  const currentUser = authService.getCurrentUser();

  React.useEffect(() => {
    const fetchedJob = jobService.getJobById(id);
    if (fetchedJob) {
      setJob(fetchedJob);
    } else {
      navigate("/404");
    }
  }, [id, navigate]);

  const handleApply = () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login to apply for this job.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (currentUser.role !== 'student') {
       toast({
        title: "Students Only",
        description: "Only students can apply for jobs.",
        variant: "destructive",
      });
      return;
    }

    try {
      jobService.applyForJob(id, { userId: currentUser.id, userName: currentUser.name, userEmail: currentUser.email });
      toast({
        title: "Application Sent!",
        description: `You have successfully applied for ${job.title}.`,
        variant: "success",
      });
      // Potentially disable button or navigate to applications page
    } catch (error) {
      toast({
        title: "Application Failed",
        description: error.message || "Could not submit application.",
        variant: "destructive",
      });
    }
  };
  
  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading job details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="shadow-xl">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 rounded-t-lg">
              <div className="flex flex-col md:flex-row justify-between items-start">
                <div>
                  <CardTitle className="text-3xl md:text-4xl font-bold">{job.title}</CardTitle>
                  <div className="flex items-center mt-2">
                    <Building className="h-5 w-5 mr-2" />
                    <p className="text-xl">{job.company}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="mt-4 md:mt-0 text-lg px-4 py-2 bg-white text-blue-600">
                  {job.type}
                </Badge>
              </div>
              <div className="flex items-center mt-4 text-blue-100">
                <MapPin className="h-5 w-5 mr-2" />
                <p>{job.location}</p>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Briefcase className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Experience</p>
                    <p className="font-semibold">{job.experience || "Not specified"}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Users className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Vacancies</p>
                    <p className="font-semibold">{job.vacancies || "1"}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <CalendarDays className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Posted On</p>
                    <p className="font-semibold">{new Date(job.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <h2 className="text-2xl font-semibold mb-4">Job Description</h2>
              <p className="text-gray-700 whitespace-pre-line mb-6">{job.description}</p>
              
              {job.responsibilities && job.responsibilities.length > 0 && (
                <>
                  <h2 className="text-2xl font-semibold mb-4">Responsibilities</h2>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
                    {job.responsibilities.map((resp, index) => <li key={index}>{resp}</li>)}
                  </ul>
                </>
              )}
              
              {job.requirements && job.requirements.length > 0 && (
                <>
                  <h2 className="text-2xl font-semibold mb-4">Requirements</h2>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
                    {job.requirements.map((req, index) => <li key={index}>{req}</li>)}
                  </ul>
                </>
              )}

              {job.skills && job.skills.length > 0 && (
                <>
                  <h2 className="text-2xl font-semibold mb-4">Skills Required</h2>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map(skill => (
                       <Badge key={skill} variant="outline" className="text-md px-3 py-1">{skill}</Badge>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="p-8 border-t flex flex-col sm:flex-row justify-between items-center">
              {currentUser && currentUser.role === 'student' ? (
                <Button 
                  onClick={handleApply} 
                  size="lg" 
                  className="w-full sm:w-auto gradient-bg text-white"
                  disabled={job.applications && job.applications.some(app => app.userId === currentUser.id)}
                >
                  {job.applications && job.applications.some(app => app.userId === currentUser.id) ? 'Already Applied' : 'Apply Now'}
                </Button>
              ) : currentUser && currentUser.role === 'recruiter' ? (
                <p className="text-sm text-muted-foreground">Recruiters cannot apply for jobs.</p>
              ) : (
                 <Link to="/login">
                    <Button size="lg" className="w-full sm:w-auto gradient-bg text-white">Login to Apply</Button>
                  </Link>
              )}
              {job.companyUrl && (
                <a 
                  href={job.companyUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-4 sm:mt-0 text-blue-600 hover:underline flex items-center"
                >
                  Visit Company Website <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              )}
            </CardFooter>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default JobDetailsPage;