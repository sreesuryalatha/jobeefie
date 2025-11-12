import React from "react";
import { useParams } from "react-router-dom";
import StudentForgotPassword from "@/pages/student/StudentForgotPassword.jsx";
import EmployeeForgotPassword from "@/pages/recruiter/EmployeeForgotPassword.jsx";
import RecruiterForgotPassword from "@/pages/recruiter/RecruiterForgotPassword.jsx";
import NotFoundPage from "@/pages/NotFoundPage.jsx";

const ForgotPasswordPage = () => {
  const { role } = useParams();

  switch (role) {
    case "student":
      return <StudentForgotPassword />;
    case "employee":
      return <EmployeeForgotPassword />;
    case "recruiter":
      return <RecruiterForgotPassword />;
    default:
      return <NotFoundPage />;
  }
};

export default ForgotPasswordPage;
