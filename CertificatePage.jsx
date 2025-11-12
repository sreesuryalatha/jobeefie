import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { motion } from "framer-motion";
import {
  Award,
  Download,
  Share2,
  CheckCircle,
  Calendar,
  User,
  BookOpen,
  Star,
  Sparkles,
  Mail,
  Loader2,
} from "lucide-react";

const CertificatePage = () => {
  const { enrollmentId, id } = useParams(); // Support both routes
  const navigate = useNavigate();
  const { toast } = useToast();
  const [certificate, setCertificate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isEmailing, setIsEmailing] = useState(false);

  useEffect(() => {
    fetchCertificate();
  }, [enrollmentId, id]);

  const fetchCertificate = async () => {
    try {
      let response;
      
      // Try fetching by certificate ID first (new route)
      if (id) {
        console.log(`📜 Fetching certificate by ID: ${id}`);
        response = await API.get(`/certificates/${id}`);
      } 
      // Fallback to enrollment ID (old route)
      else if (enrollmentId) {
        console.log(`📜 Fetching certificate by enrollment ID: ${enrollmentId}`);
        response = await API.get(`/enrollments/${enrollmentId}/certificate`);
      }

      if (response?.data?.success) {
        const certData = response.data.data || response.data.certificate;
        console.log(`✅ Certificate loaded:`, certData);
        setCertificate(certData);
      }
    } catch (error) {
      console.error("❌ Fetch certificate error:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to load certificate",
        variant: "destructive",
      });
      navigate(-1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!certificate?.id) return;
    
    try {
      setIsDownloading(true);
      
      // Fetch PDF as blob
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const baseUrl = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
      
      const response = await fetch(`${baseUrl}/certificates/${certificate.id}/download`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to download certificate');
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificate-${certificate.certificateNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success!",
        description: "Certificate downloaded successfully",
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Error",
        description: "Failed to download certificate",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleEmail = async () => {
    if (!certificate?.id) return;
    
    try {
      setIsEmailing(true);
      
      const response = await API.post(`/certificates/${certificate.id}/email`, {});

      if (response.data.success) {
        toast({
          title: "Email Sent!",
          description: `Certificate sent to ${response.data.data.email}`,
        });
      }
    } catch (error) {
      console.error('Email error:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to send email",
        variant: "destructive",
      });
    } finally {
      setIsEmailing(false);
    }
  };

  const handleShare = () => {
    if (navigator.share && certificate) {
      navigator.share({
        title: `Certificate - ${certificate.programTitle}`,
        text: `I completed ${certificate.programTitle} on Jobeefie!`,
        url: certificate.verificationUrl,
      });
    } else {
      navigator.clipboard.writeText(certificate?.verificationUrl || "");
      toast({
        title: "Link Copied!",
        description: "Certificate verification link copied to clipboard",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Generating certificate...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!certificate) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-block"
            >
              <Award className="h-20 w-20 text-yellow-500 mx-auto mb-4" />
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Congratulations!
            </h1>
            <p className="text-lg text-gray-600">
              You've successfully completed the program
            </p>
          </div>

          {/* Certificate Card - Compact Design */}
          <Card className="border-2 border-gray-200 shadow-xl max-w-3xl mx-auto">
            <CardContent className="p-0">
              <div className="bg-gradient-to-br from-gray-50 to-blue-50 p-8 md:p-10">
                {/* Header */}
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-2xl">✨</span>
                    <h2 className="text-2xl md:text-3xl font-bold text-blue-600">
                      Certificate of Completion
                    </h2>
                    <span className="text-2xl">✨</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    This is to certify that
                  </p>
                </div>

                {/* Student Name */}
                <div className="text-center mb-5">
                  <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {certificate.studentName}
                  </h3>
                  <div className="w-48 h-0.5 bg-blue-600 mx-auto"></div>
                </div>

                {/* Program Details */}
                <div className="text-center mb-5">
                  <p className="text-gray-700 text-sm mb-3">
                    has successfully completed the
                  </p>
                  <h4 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">
                    {certificate.programTitle}
                  </h4>
                  {certificate.level && (
                    <div className="flex items-center justify-center gap-3 text-sm">
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded font-medium capitalize">
                        {certificate.level}
                      </span>
                      {certificate.duration && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded font-medium">
                          {certificate.duration}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Skills */}
                {certificate.skills && certificate.skills.length > 0 && (
                  <div className="mb-5">
                    <p className="text-center text-sm text-gray-600 mb-2">
                      Skills Mastered:
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {certificate.skills.slice(0, 6).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded flex items-center gap-1 border border-green-200"
                        >
                          <CheckCircle className="h-3 w-3" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Score */}
                <div className="text-center mb-5">
                  <div className="inline-block px-5 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg shadow-md">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      <span className="font-bold text-sm">
                        Final Score: {certificate.finalScore}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 border-t border-gray-200 pt-5">
                  <div className="flex items-center gap-2 justify-center md:justify-start">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Completion Date</p>
                      <p className="font-semibold text-sm text-gray-900">
                        {new Date(certificate.completionDate).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 justify-center md:justify-end">
                    <User className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Issued By</p>
                      <p className="font-semibold text-sm text-gray-900">
                        {certificate.issuedBy || 'Jobeefie Learning Platform'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Certificate Number */}
                <div className="text-center border-t border-gray-200 pt-4">
                  <p className="text-xs text-gray-500 mb-1">Certificate Number</p>
                  <p className="font-mono text-xs font-semibold text-gray-700">
                    {certificate.certificateNumber}
                  </p>
                  {certificate.verificationUrl && (
                    <a
                      href={certificate.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                    >
                      Verify Certificate →
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              {isDownloading ? "Downloading..." : "Download PDF"}
            </Button>
            
            <Button
              onClick={handleEmail}
              disabled={isEmailing}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
            >
              {isEmailing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Mail className="h-4 w-4 mr-2" />
              )}
              {isEmailing ? "Sending..." : "Send to Email"}
            </Button>
            
            <Button onClick={handleShare} variant="outline" className="shadow-lg">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>

          {/* Back to My Programs */}
          <div className="flex justify-center mt-6">
            <Button
              onClick={() => navigate("/student/my-programs")}
              variant="outline"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              My Programs
            </Button>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default CertificatePage;
