import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, Link, useNavigate } from "react-router-dom";
import { programService } from "@/lib/programs";
import { authService } from "@/services/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { BookOpen, Clock, Award, Users, CalendarDays, DollarSign, ExternalLink } from "lucide-react";

const ProgramDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [program, setProgram] = React.useState(null);
  const currentUser = authService.getCurrentUser();

  React.useEffect(() => {
    const fetchedProgram = programService.getProgramById(id);
    if (fetchedProgram) {
      setProgram(fetchedProgram);
    } else {
      navigate("/404");
    }
  }, [id, navigate]);

  const handleEnroll = () => {
     if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login to enroll in this program.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (currentUser.role !== 'student') {
       toast({
        title: "Students Only",
        description: "Only students can enroll in programs.",
        variant: "destructive",
      });
      return;
    }

    try {
      programService.enrollInProgram(id, { userId: currentUser.id, userName: currentUser.name, userEmail: currentUser.email });
      toast({
        title: "Enrolled Successfully!",
        description: `You have successfully enrolled in ${program.title}.`,
        variant: "success",
      });
    } catch (error) {
      toast({
        title: "Enrollment Failed",
        description: error.message || "Could not enroll in program.",
        variant: "destructive",
      });
    }
  };

  if (!program) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading program details...</p>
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
            <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-t-lg">
              <div className="flex flex-col md:flex-row justify-between items-start">
                <div>
                  <CardTitle className="text-3xl md:text-4xl font-bold">{program.title}</CardTitle>
                  <p className="text-xl mt-2">By {program.instructor || "Industry Expert"}</p>
                </div>
                <Badge variant="secondary" className="mt-4 md:mt-0 text-lg px-4 py-2 bg-white text-purple-600">
                  {program.category || "General"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Clock className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-semibold">{program.duration}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <Award className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Certificate</p>
                    <p className="font-semibold">{program.certificate ? "Included" : "Not Included"}</p>
                  </div>
                </div>
                 <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <DollarSign className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Price</p>
                    <p className="font-semibold">{program.price ? `$${program.price}` : "Free"}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <CalendarDays className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Start Date</p>
                    <p className="font-semibold">{program.startDate ? new Date(program.startDate).toLocaleDateString() : "Flexible"}</p>
                  </div>
                </div>
              </div>

              <h2 className="text-2xl font-semibold mb-4">Program Overview</h2>
              <p className="text-gray-700 whitespace-pre-line mb-6">{program.description}</p>
              
              {program.modules && program.modules.length > 0 && (
                <>
                  <h2 className="text-2xl font-semibold mb-4">Modules / Curriculum</h2>
                  <ul className="list-disc list-inside text-gray-700 space-y-2 mb-6">
                    {program.modules.map((module, index) => (
                      <li key={index}>
                        <strong>{module.title}:</strong> {module.description}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              
              {program.prerequisites && program.prerequisites.length > 0 && (
                <>
                  <h2 className="text-2xl font-semibold mb-4">Prerequisites</h2>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 mb-6">
                    {program.prerequisites.map((pre, index) => <li key={index}>{pre}</li>)}
                  </ul>
                </>
              )}

              {program.targetAudience && (
                 <>
                  <h2 className="text-2xl font-semibold mb-4">Target Audience</h2>
                  <p className="text-gray-700 mb-6">{program.targetAudience}</p>
                </>
              )}

            </CardContent>
            <CardFooter className="p-8 border-t flex flex-col sm:flex-row justify-between items-center">
              {currentUser && currentUser.role === 'student' ? (
                 <Button 
                  onClick={handleEnroll} 
                  size="lg" 
                  className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                  disabled={program.enrollments && program.enrollments.some(enr => enr.userId === currentUser.id)}
                >
                  {program.enrollments && program.enrollments.some(enr => enr.userId === currentUser.id) ? 'Already Enrolled' : 'Enroll Now'}
                </Button>
              ) : currentUser && currentUser.role === 'recruiter' ? (
                <p className="text-sm text-muted-foreground">Recruiters cannot enroll in programs.</p>
              ) : (
                 <Link to="/login">
                    <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 text-white">Login to Enroll</Button>
                  </Link>
              )}
              {program.programUrl && (
                <a 
                  href={program.programUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-4 sm:mt-0 text-purple-600 hover:underline flex items-center"
                >
                  Visit Program Page <ExternalLink className="h-4 w-4 ml-1" />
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

export default ProgramDetailsPage;