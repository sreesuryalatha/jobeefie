// src/pages/RegisterPage.jsx
import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Eye, EyeOff, Mail, Lock, User, Phone, Building2, GraduationCap, Calendar, Upload, FileText } from "lucide-react";


const MAX_RESUME_SIZE = 5 * 1024 * 1024; // 5 MB


const RegisterPage = () => {
  const { role: paramRole } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Common fields
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [mobile, setMobile] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  // Student-specific
  const [college, setCollege] = React.useState("");
  const [stream, setStream] = React.useState("");
  const [passedOutYear, setPassedOutYear] = React.useState("");

  // Employee-specific
  const [previousCompany, setPreviousCompany] = React.useState("");
  const [resumeFile, setResumeFile] = React.useState(null);
  const [resumeDataUrl, setResumeDataUrl] = React.useState("");

  const [role, setRole] = React.useState(paramRole || "");
  const [isLoading, setIsLoading] = React.useState(false);

  // Redirect if user is already logged in
  React.useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      // Redirect based on their role
      if (currentUser.role === "student") {
        navigate("/student/dashboard", { replace: true });
      } else if (currentUser.role === "recruiter" || currentUser.role === "employee") {
        navigate("/recruiter/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [navigate]);

  React.useEffect(() => {
    // Allow employee self-registration
    setRole(paramRole || "");
    setFirstName("");
    setLastName("");
    setEmail("");
    setMobile("");
    setPassword("");
    setConfirmPassword("");
    setCollege("");
    setStream("");
    setPassedOutYear("");
    setPreviousCompany("");
    setResumeFile(null);
    setResumeDataUrl("");
  }, [paramRole]);

  const handleFileChange = (file) => {
    if (!file) {
      setResumeFile(null);
      setResumeDataUrl("");
      return;
    }

    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.type)) {
      toast({ title: "Invalid file", description: "Only PDF / DOC / DOCX allowed.", variant: "destructive" });
      setResumeFile(null);
      setResumeDataUrl("");
      return;
    }
    if (file.size > MAX_RESUME_SIZE) {
      toast({ title: "File too large", description: "Resume must be <= 5MB.", variant: "destructive" });
      setResumeFile(null);
      setResumeDataUrl("");
      return;
    }

    setResumeFile(file);

    const reader = new FileReader();
    reader.onload = () => setResumeDataUrl(reader.result);
    reader.onerror = () =>
      toast({
        title: "File Error",
        description: "Failed to read resume file.",
        variant: "destructive",
      });
    reader.readAsDataURL(file);
  };

  const validate = () => {
    if (!firstName.trim() || !lastName.trim()) {
      toast({ title: "Validation", description: "First and last name are required.", variant: "destructive" });
      return false;
    }
    if (!email.trim()) {
      toast({ title: "Validation", description: "Email is required.", variant: "destructive" });
      return false;
    }
    if (!/^\d{7,15}$/.test(mobile)) {
      toast({ title: "Validation", description: "Enter a valid mobile number (digits only).", variant: "destructive" });
      return false;
    }
    if (password.length < 6) {
      toast({ title: "Validation", description: "Password should be at least 6 characters.", variant: "destructive" });
      return false;
    }
    if (password !== confirmPassword) {
      toast({ title: "Validation", description: "Passwords do not match.", variant: "destructive" });
      return false;
    }
    if (!role) {
      toast({ title: "Validation", description: "Role is required.", variant: "destructive" });
      return false;
    }
    if (role === "student") {
      if (!college.trim() || !stream.trim()) {
        toast({ title: "Validation", description: "College and Stream are required.", variant: "destructive" });
        return false;
      }
      const year = parseInt(passedOutYear, 10);
      if (isNaN(year) || year < 1900 || year > 2100) {
        toast({ title: "Validation", description: "Enter a valid passed out year.", variant: "destructive" });
        return false;
      }
    }
    if (role === "employee" && !resumeFile) {
      toast({ title: "Validation", description: "Resume file is required.", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        password,
        role,
      };

      if (role === "student") {
        payload.college = college.trim();
        payload.stream = stream.trim();
        payload.passedOutYear = parseInt(passedOutYear.trim(), 10);
      } else if (role === "employee") {
        payload.previousCompany = previousCompany.trim();
        payload.resume = resumeFile;
      }

      const result = await authService.register(role, payload);
      const verificationUserId = result?.userId;

      if (!verificationUserId) {
        throw new Error("Registration response missing userId for verification");
      }

      navigate(`/verify-otp`, {
        state: {
          userId: verificationUserId,
          role,
          email: payload.email
        }
      });

      toast({
        title: "Registration Successful",
        description: `Welcome, ${firstName}! Please verify your email.`,
        variant: "success",
      });
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || "An unexpected error occurred.";
      toast({
        title: "Registration Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const roleName = role ? role.charAt(0).toUpperCase() + role.slice(1) : "User";

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-2xl"
        >
          <Card className="shadow-2xl border-0 overflow-hidden">
            {/* Header */}
            <CardHeader className="text-center space-y-2 pb-6 pt-8 px-8">
              <CardTitle className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-600 via-red-500 to-orange-600 bg-clip-text text-transparent">
                Create Account
              </CardTitle>
              <CardDescription className="text-gray-600 text-base">
                Register as <span className="font-semibold text-orange-600">{roleName}</span> to get started
              </CardDescription>
            </CardHeader>

            <CardContent className="px-8 pb-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name Fields - Side by Side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="text-sm font-semibold text-gray-700">
                      First Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                      <input
                        id="firstName"
                        type="text"
                        placeholder="First name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        disabled={isLoading}
                        className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="text-sm font-semibold text-gray-700">
                      Last Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                      <input
                        id="lastName"
                        type="text"
                        placeholder="Last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        disabled={isLoading}
                        className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                    />
                  </div>
                </div>

                {/* Mobile Field */}
                <div className="space-y-2">
                  <Label htmlFor="mobile" className="text-sm font-semibold text-gray-700">
                    Mobile Number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                    <input
                      id="mobile"
                      type="tel"
                      placeholder="Mobile number"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      required
                      disabled={isLoading}
                      className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                    />
                  </div>
                </div>

                {/* Student-specific fields */}
                {role === "student" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="college" className="text-sm font-semibold text-gray-700">
                        College Name
                      </Label>
                      <div className="relative">
                        <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                        <input
                          id="college"
                          type="text"
                          placeholder="College name"
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          required
                          disabled={isLoading}
                          className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="stream" className="text-sm font-semibold text-gray-700">
                          Stream
                        </Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                          <input
                            id="stream"
                            type="text"
                            placeholder="Stream"
                            value={stream}
                            onChange={(e) => setStream(e.target.value)}
                            required
                            disabled={isLoading}
                            className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="passedOutYear" className="text-sm font-semibold text-gray-700">
                          Passed Out Year
                        </Label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                          <input
                            id="passedOutYear"
                            type="number"
                            placeholder="Year"
                            value={passedOutYear}
                            onChange={(e) => setPassedOutYear(e.target.value)}
                            required
                            disabled={isLoading}
                            className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Employee-specific fields */}
                {role === "employee" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="previousCompany" className="text-sm font-semibold text-gray-700">
                        Previous Company
                      </Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                        <input
                          id="previousCompany"
                          type="text"
                          placeholder="Previous company"
                          value={previousCompany}
                          onChange={(e) => setPreviousCompany(e.target.value)}
                          disabled={isLoading}
                          className="w-full pl-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        Upload Resume (PDF/DOC/DOCX, max 5MB)
                      </Label>
                      <div className="relative">
                        <label
                          htmlFor="resume-upload"
                          className="flex items-center justify-center w-full h-24 px-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-orange-400 transition-colors bg-gray-50"
                        >
                          <div className="text-center">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">
                              {resumeFile ? (
                                <span className="text-orange-600 font-medium flex items-center justify-center gap-2">
                                  <FileText className="w-4 h-4" />
                                  {resumeFile.name}
                                </span>
                              ) : (
                                <>Click to upload or drag and drop</>
                              )}
                            </p>
                          </div>
                        </label>
                        <input
                          id="resume-upload"
                          name="resume"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                          disabled={isLoading}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Password Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        className="w-full pl-11 pr-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-600 transition-colors"
                        disabled={isLoading}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700">
                      Confirm Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        className="w-full pl-11 pr-11 h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:outline-none focus:ring-0 focus:border-gray-200 transition-colors disabled:bg-gray-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-600 transition-colors"
                        disabled={isLoading}
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold shadow-lg bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all duration-300 mt-6"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating Account...</span>
                    </div>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="bg-gray-50 px-8 py-5 border-t border-gray-100">
              <p className="text-sm text-gray-600 text-center w-full">
                Already have an account?{" "}
                <Link
                  to={`/login/${role || ""}`}
                  className="font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                >
                  Login here
                </Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};


export default RegisterPage;
