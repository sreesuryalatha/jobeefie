// src/components/RoleMenu.jsx
import React from "react";

const RoleMenu = ({ type, onSelect }) => {
  return (
    <div className="absolute right-0 mt-2 w-44 bg-white border rounded-md shadow-lg z-20">
      {/* Arrow for visual */}
      <div className="absolute -top-2 right-4 w-3 h-3 bg-white transform rotate-45 border-l border-t" />

      {/* Employee option now available for both login and register */}
      <button
        onClick={() => onSelect(`/${type}`, "employee")}
        className="w-full text-left px-4 py-2 hover:bg-gray-100"
      >
        Employee
      </button>

      <button
        onClick={() => onSelect(`/${type}`, "recruiter")}
        className="w-full text-left px-4 py-2 hover:bg-gray-100"
      >
        Recruiter
      </button>

      <button
        onClick={() => onSelect(`/${type}`, "student")}
        className="w-full text-left px-4 py-2 hover:bg-gray-100"
      >
        Student
      </button>
    </div>
  );
};

export default RoleMenu;
