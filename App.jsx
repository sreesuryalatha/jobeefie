import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { authService } from "@/services/auth";

// Pages
import LandingPage from "@/pages/LandingPage.jsx";
import LoginPage from "@/pages/LoginPage.jsx";
import RegisterPage from "@/pages/RegisterPage.jsx";
import StudentDashboard from "@/pages/student/Dashboard.jsx";
import RecruiterDashboard from "@/pages/recruiter/Dashboard.jsx";
import JobListingPage from "@/pages/JobListingPage.jsx";
import JobDetailsPage from "@/pages/JobDetailsPage.jsx";
import ProgramListingPage from "@/pages/ProgramListingPage.jsx";
import CreateJobPage from "@/pages/recruiter/CreateJobPage.jsx";
import EditJobPage from "@/pages/recruiter/EditJobPage.jsx";
import ManageJobsPage from "@/pages/recruiter/ManageJobsPage.jsx";
import ProfilePage from "@/pages/ProfilePage.jsx";
import ApplicationsPage from "@/pages/student/ApplicationsPage.jsx";
import ManageApplicationsPage from "@/pages/recruiter/ManageApplicationsPage.jsx";

// Skill Program Pages
import SkillProgramsPage from "@/pages/SkillProgramsPage.jsx";
import ProgramDetailPage from "@/pages/ProgramDetailPage.jsx";
import CreateSkillProgramPage from "@/pages/recruiter/CreateSkillProgramPage.jsx";
import EditSkillProgramPage from "@/pages/recruiter/EditSkillProgramPage.jsx";
import ManageSkillProgramsPage from "@/pages/recruiter/ManageSkillProgramsPage.jsx";
import RecruiterProgramDetailsPage from "@/pages/recruiter/ProgramDetailsPage.jsx";
import AddModulePage from "@/pages/recruiter/AddModulePage.jsx";
import ModuleViewPage from "@/pages/recruiter/ModuleViewPage.jsx";
import EditModulePage from "@/pages/recruiter/EditModulePage.jsx";
import CreateTestPage from "@/pages/recruiter/CreateTestPage.jsx";
import MyProgramsPage from "@/pages/student/MyProgramsPage.jsx";
import ProgramLearningPage from "@/pages/student/ProgramLearningPage.jsx";
import ModuleLearningPage from "@/pages/student/ModuleLearningPage.jsx";
import TakeTestPage from "@/pages/TakeTestPage.jsx";
import FinalTestPage from "@/pages/FinalTestPage.jsx";
import CertificatePage from "@/pages/CertificatePage.jsx";
import ResumeAnalyzerPage from "@/pages/ResumeAnalyzerPage.jsx";
import ResumeAnalysisHistoryPage from "@/pages/ResumeAnalysisHistoryPage.jsx";
import ResumeAnalysisDetailPage from "@/pages/ResumeAnalysisDetailPage.jsx";
import MockInterviewPage from "@/pages/MockInterviewPage.jsx";
import InterviewSessionPage from "@/pages/InterviewSessionPage.jsx";
import InterviewResultsPage from "@/pages/InterviewResultsPage.jsx";
import InterviewHistoryPage from "@/pages/InterviewHistoryPage.jsx";
import CareerPathPlannerPage from "@/pages/CareerPathPlannerPage.jsx";
import CareerPathRoadmapPage from "@/pages/CareerPathRoadmapPage.jsx";
import CareerPathHistoryPage from "@/pages/CareerPathHistoryPage.jsx";
import MLInsightsPage from "@/pages/MLInsightsPage.jsx";
import CareerAdvisorPage from "@/pages/CareerAdvisorPage.jsx";
import CareerAdvisorWidget from "@/components/CareerAdvisorWidget.jsx";
import NotFoundPage from "@/pages/NotFoundPage.jsx";
import ComingSoonPage from "@/pages/ComingSoonPage.jsx";
import OTPVerificationPage from '@/pages/OTPVerificationPage.jsx';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage.jsx';

// Protected route component
// NOTE: Employees have FULL access to both student and recruiter routes
const ProtectedRoute = ({ children, allowedRoles }) => {
  const currentUser = authService.getCurrentUser();

  if (!currentUser) return <Navigate to="/" replace />;

  if (allowedRoles) {
    const userRole = currentUser.role;
    // Employee role has access to BOTH student and recruiter routes
    const hasAccess = allowedRoles.includes(userRole) || 
                     (userRole === 'employee' && (allowedRoles.includes('student') || allowedRoles.includes('recruiter')));
    
    if (!hasAccess) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />

          {/* Param-based login/register routes */}
          <Route path="/login/:role" element={<LoginPage />} />
          <Route path="/login" element={<Navigate to="/login/student" replace />} />
          <Route
              path="/register/:role"
              element={<RegisterPage key={window.location.pathname} />}
            />
          <Route path="/register" element={<Navigate to="/register/student" replace />} />
          
          <Route path="/jobs" element={<JobListingPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          
          {/* Skill-Up Programs - Public */}
          <Route path="/skillup-programs" element={<SkillProgramsPage />} />
          <Route path="/programs/:id" element={<ProgramDetailPage />} />
          <Route path="/upskilling-programs" element={<ProgramListingPage />} />
          <Route path="/college" element={<ComingSoonPage title="College Portal" description="Connect with top colleges and explore educational opportunities. This feature is coming soon!" />} />
          <Route path="/challengeZone" element={<ComingSoonPage title="Challenge Zone" description="Test your skills with coding challenges and competitions. This exciting feature is coming soon!" />} />
          <Route path="/forgot-password/:role" element={<ForgotPasswordPage />} />

          {/* OTP Verification Route */}
          <Route 
            path="/verify-otp" 
            element={<OTPVerificationPage />} 
          />

          {/* Student routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/applications"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-programs"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <MyProgramsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/programs/:id/learn"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ProgramLearningPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/modules/:moduleId/learn"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ModuleLearningPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <TakeTestPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests/:id/take"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <TakeTestPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/programs/:programId/final-test"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <FinalTestPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/certificates/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <CertificatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/certificate/:enrollmentId"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <CertificatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-analyzer"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ResumeAnalyzerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-analysis-history"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ResumeAnalysisHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-analysis/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ResumeAnalysisDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Career Path Planner routes */}
          <Route
            path="/career-path"
            element={
              <ProtectedRoute allowedRoles={["student", "employee"]}>
                <CareerPathPlannerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-path/history"
            element={
              <ProtectedRoute allowedRoles={["student", "employee"]}>
                <CareerPathHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-path/:id"
            element={
              <ProtectedRoute allowedRoles={["student", "employee"]}>
                <CareerPathRoadmapPage />
              </ProtectedRoute>
            }
          />

          {/* ML Insights */}
          <Route
            path="/ml-insights"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <MLInsightsPage />
              </ProtectedRoute>
            }
          />

          {/* Recruiter routes */}
          <Route
            path="/recruiter/dashboard"
            element={
              <ProtectedRoute allowedRoles={["recruiter"]}>
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs/create"
            element={
              <ProtectedRoute allowedRoles={["recruiter"]}>
                <CreateJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs/edit/:id"
            element={
              <ProtectedRoute allowedRoles={["recruiter"]}>
                <EditJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs"
            element={
              <ProtectedRoute allowedRoles={["recruiter"]}>
                <ManageJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/programs/create"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <CreateSkillProgramPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/programs"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <ManageSkillProgramsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/programs/:id"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <RecruiterProgramDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/programs/:id/edit"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <EditSkillProgramPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/programs/:id/add-module"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <AddModulePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/modules/:id"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <ModuleViewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/modules/:id/edit"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <EditModulePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/programs/:programId/modules/:moduleId/create-test"
            element={
              <ProtectedRoute allowedRoles={["recruiter", "employee"]}>
                <CreateTestPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/applications"
            element={
              <ProtectedRoute allowedRoles={["recruiter"]}>
                <ManageApplicationsPage />
              </ProtectedRoute>
            }
          />

          {/* Common protected routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Mock Interview Routes - Available to students and employees */}
          <Route
            path="/mock-interview"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <MockInterviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mock-interview/session/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <InterviewSessionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mock-interview/results/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <InterviewResultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mock-interview/history"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <InterviewHistoryPage />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Toaster />
      </Router>
      
      {/* AI Career Advisor Widget - Mounted outside Router to persist across all pages */}
      <CareerAdvisorWidget />
    </>
  );
}

export default App;
