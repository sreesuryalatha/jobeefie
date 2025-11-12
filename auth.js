import API from "./api";

export const authService = {
  register: async (role, userData) => {
    try {
      // Map frontend role to backend route
      let backendRole;
      if (role === "student") backendRole = "students";
      else if (role === "employee") backendRole = "employees";
      else if (role === "recruiter") backendRole = "recruiters";
      else throw new Error("Invalid role");

      // Send POST request to backend
      const response = await API.post(`/${backendRole}/register`, userData);

      // Optionally, store new user immediately (for auto-login after registration)
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        
        // Dispatch auth change event for components listening
        window.dispatchEvent(new Event('authChange'));
        
        return response.data.user;
      }

      // If backend only returns a message
      return response.data;
    } catch (error) {
      console.error("Registration error response:", error.response?.data);
      throw new Error(error.response?.data?.message || "Registration failed");
    }
  },

  login: async (role, credentials) => {
    try {
      // Map role to backend route
      let backendRole;
      if (role === "student") backendRole = "students";
      else if (role === "employee") backendRole = "employees";
      else if (role === "recruiter") backendRole = "recruiters";
      else throw new Error("Invalid role");

      const response = await API.post(`/${backendRole}/login`, credentials);

      // Store user in localStorage
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // Dispatch auth change event for components listening
      window.dispatchEvent(new Event('authChange'));

      return response.data.user; // return user object directly
    } catch (error) {
      console.error("Login error response:", error.response?.data);
      throw new Error(error.response?.data?.message || "Login failed");
    }
  },

  updateProfile: (updates) => {
    try {
      const existing = authService.getCurrentUser() || {};
      const merged = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    } catch (error) {
      console.error("Profile update error:", error);
      throw new Error("Failed to update profile");
    }
  },

  getCurrentUser: () => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  },

  logout: () => {
    // Clear all auth-related data
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    sessionStorage.clear(); // Clear session storage to prevent caching
    
    // Dispatch auth change event to notify components
    window.dispatchEvent(new Event('authChange'));
  },
};
