import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { authService } from "@/lib/auth";

// Pages
import LandingPage from "@/pages/LandingPage.jsx";
import LoginPage from "@/pages/LoginPage.jsx";
import RegisterPage from "@/pages/RegisterPage.jsx";
import StudentDashboard from "@/pages/student/Dashboard.jsx";
import RecruiterDashboard from "@/pages/recruiter/Dashboard.jsx";
import JobListingPage from "@/pages/JobListingPage.jsx";
import JobDetailsPage from "@/pages/JobDetailsPage.jsx";
import ProgramListingPage from "@/pages/ProgramListingPage.jsx";
import ProgramDetailsPage from "@/pages/ProgramDetailsPage.jsx";
import CreateJobPage from "@/pages/recruiter/CreateJobPage.jsx";
import CreateProgramPage from "@/pages/recruiter/CreateProgramPage.jsx";
import ProfilePage from "@/pages/ProfilePage.jsx";
import ApplicationsPage from "@/pages/student/ApplicationsPage.jsx";
import ManageApplicationsPage from "@/pages/recruiter/ManageApplicationsPage.jsx";
import NotFoundPage from "@/pages/NotFoundPage.jsx";

// Protected route component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const currentUser = authService.getCurrentUser();

  if (!currentUser) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />

        {/* Param-based login/register routes */}
        <Route path="/login/:role" element={<LoginPage />} />
        <Route path="/register/:role" element={<RegisterPage />} />

        <Route path="/jobs" element={<JobListingPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/programs" element={<ProgramListingPage />} />
        <Route path="/programs/:id" element={<ProgramDetailsPage />} />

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
          path="/recruiter/programs/create"
          element={
            <ProtectedRoute allowedRoles={["recruiter"]}>
              <CreateProgramPage />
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

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster />
    </Router>
  );
}

export default App;
