import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { programService } from "@/lib/programs";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, Clock, Award, TrendingUp, Loader2 } from "lucide-react";

const ProgramListingPage = () => {
  const [programs, setPrograms] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchPrograms = async () => {
      setLoading(true);
      const fetchedPrograms = await programService.getAllPrograms();
      setPrograms(fetchedPrograms);
      setLoading(false);
    };
    fetchPrograms();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12 flex justify-center items-center">
          <Loader2 className="h-16 w-16 text-purple-600 animate-spin" />
        </main>
        <Footer />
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
          <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Upskill Yourself with Our Programs
          </h1>
          
          {programs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {programs.map((program, index) => (
                <motion.div
                  key={program.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="h-full flex flex-col shadow-lg hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <div className="relative h-48 mb-4 rounded-t-lg overflow-hidden">
                        <img  
                          alt={program.title || "Program image"} 
                          className="w-full h-full object-cover"
                         src={program.thumbnail || "https://images.unsplash.com/photo-1650234083177-871b96b6c575"} />
                        <Badge className="absolute top-2 right-2 bg-purple-500 text-white">{program.category || 'General'}</Badge>
                      </div>
                      <CardTitle className="text-xl font-bold text-purple-700">{program.title}</CardTitle>
                      <p className="text-sm text-gray-600">By {program.recruiter ? `${program.recruiter.firstName} ${program.recruiter.lastName}` : "Industry Expert"}</p>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-sm text-gray-700 line-clamp-3 mb-4">{program.description}</p>
                      <div className="flex items-center text-sm text-muted-foreground mb-1">
                        <Clock className="h-4 w-4 mr-2 text-purple-500" /> Duration: {program.duration}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Award className="h-4 w-4 mr-2 text-yellow-500" /> 
                        Certificate Included
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Link to={`/programs/${program.id}`} className="w-full">
                        <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white">Learn More</Button>
                      </Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No Programs Available Yet</h2>
              <p className="text-gray-600">Check back soon for new upskilling opportunities!</p>
            </div>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default ProgramListingPage;