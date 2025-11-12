import React, { useCallback, useMemo, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authService } from "@/services/auth";
import API from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown } from "lucide-react";
import RoleMenu from "./RoleMenu";

const NavLink = React.memo(({ to, children, onClick, className = "" }) => (
  <Link 
    to={to}
    onClick={onClick}
    className={`relative px-4 py-2 text-gray-700 hover:text-orange-600 font-medium transition-colors duration-200 group cursor-pointer ${className}`}
  >
    {children}
    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 group-hover:w-3/4 transition-all duration-300"></span>
  </Link>
));

NavLink.displayName = "NavLink";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = React.useState(false);
  const [roleMenu, setRoleMenu] = React.useState(null);
  const [scrolled, setScrolled] = React.useState(false);
  const [profilePicture, setProfilePicture] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(false);
  
  const containerRef = useRef(null);
  const profileMenuRef = useRef(null);
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = React.useState(authService.getCurrentUser());
  const logoUrl = "https://storage.googleapis.com/hostinger-horizons-assets-prod/d4aeb18c-b84d-4af5-a05c-621954881f7f/64ece6c7f8b4930c0510a492c380d10e.png";
  
  // Listen for auth changes (login/logout)
  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(authService.getCurrentUser());
      setProfilePicture(null); // Clear cached profile picture
    };
    
    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);

  // Scroll effect with debounce
  useEffect(() => {
    let timeoutId;
    const handleScroll = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setScrolled(window.scrollY > 20);
      }, 50);
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timeoutId);
    };
  }, []);

  // Fetch profile picture
  useEffect(() => {
    const fetchProfilePicture = async () => {
      if (!currentUser) return;
      
      setIsLoading(true);
      try {
        const response = await API.get('/profile');
        
        if (response.data?.success && response.data?.data?.profilePictureUrl) {
          setProfilePicture(response.data.data.profilePictureUrl);
        }
      } catch (error) {
        // Handle 401 Unauthorized - session expired or invalid
        if (error.response?.status === 401) {
          console.warn('Session expired or invalid. Please log in again.');
          // Clear localStorage to prevent repeated failed requests
          authService.logout();
          // Don't redirect immediately, let user continue browsing as guest
        } else {
          console.error('Error fetching profile picture:', error);
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchProfilePicture();
  }, []); // Only run once on mount

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setRoleMenu(null);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setRoleMenu(null);
        setIsProfileMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = useCallback(() => {
    authService.logout();
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate("/");
  }, [navigate]);

  const toggleProfileMenu = useCallback(() => {
    setIsProfileMenuOpen(prev => !prev);
    setRoleMenu(null);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
    setRoleMenu(null);
    setIsProfileMenuOpen(false);
  }, []);

  const goToRolePath = useCallback((basePath, role) => {
    setRoleMenu(null);
    navigate(`${basePath}/${role}`);
  }, [navigate]);

  const getInitials = useCallback((name) => {
    if (!name) return "U";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase();
  }, []);

  const getDashboardLink = useCallback(() => {
    if (!currentUser) return "/";
    if (currentUser.role === "employee") return "/recruiter/dashboard";
    return currentUser.role === "student" ? "/student/dashboard" : "/recruiter/dashboard";
  }, [currentUser]);

  // Memoized user menu items
  const studentMenuItems = useMemo(() => [
    { to: "/student/applications", label: "My Applications" },
    { to: "/student/my-programs", label: "My Programs" },
    { to: "/mock-interview/history", label: "Interview History" }
  ], []);

  const recruiterMenuItems = useMemo(() => [
    { to: "/recruiter/jobs", label: "Manage Jobs" },
    { to: "/recruiter/programs", label: "Manage Programs" },
    { to: "/recruiter/applications", label: "Manage Applications" }
  ], []);

  const mobileAuthOptions = useMemo(() => [
    { role: 'employee', label: 'Employee' },
    { role: 'recruiter', label: 'Recruiter' },
    { role: 'student', label: 'Student' }
  ], []);

  return (
    <nav 
      className={`sticky top-0 z-[100] transition-all duration-300 ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-200' 
          : 'bg-white/80 backdrop-blur-md border-b border-gray-100'
      }`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-3 group transition-transform duration-300 hover:scale-105"
            aria-label="Jobeefie Home"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
              
              <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 p-1 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <div className="w-full h-full rounded-full bg-white p-1.5 overflow-hidden">
                  <img 
                    src={logoUrl} 
                    alt="Jobeefie Logo" 
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>
              </div>
              
              <div className="absolute inset-0 rounded-full border-2 border-orange-400/30 group-hover:border-orange-500/50 transition-colors"></div>
            </motion.div>
            
            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent group-hover:from-orange-700 group-hover:to-amber-700 transition-all">
                Jobeefie
              </span>
              <span className="text-[10px] text-gray-500 font-medium tracking-wide -mt-1">Gateway to Growth</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            <NavLink to="/jobs">Jobs</NavLink>
            <NavLink to="/skillup-programs">Skill Programs</NavLink>
            
            {(currentUser?.role === 'student' || currentUser?.role === 'employee') && (
              <NavLink to="/mock-interview">Mock Interview</NavLink>
            )}
            
            {/* More Dropdown */}
            <div className="relative" ref={containerRef}>
              <button
                className="relative px-4 py-2 text-gray-700 hover:text-orange-600 font-medium transition-colors duration-200 group flex items-center gap-1.5"
                onClick={(e) => {
                  e.stopPropagation();
                  setRoleMenu(roleMenu === 'explore' ? null : 'explore');
                }}
                aria-haspopup="menu"
                aria-expanded={roleMenu === 'explore'}
                aria-controls="explore-menu"
              >
                More
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${roleMenu === 'explore' ? 'rotate-180' : ''}`} />
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 group-hover:w-3/4 transition-all duration-300"></span>
              </button>
              
              <AnimatePresence>
                {roleMenu === 'explore' && (
                  <motion.div
                    id="explore-menu"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden z-50"
                    role="menu"
                  >
                    {(currentUser?.role === 'student' || currentUser?.role === 'employee') && (
                      <>
                        <div className="px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Career Tools</p>
                        </div>
                        <Link
                          to="/resume-analyzer"
                          className="block px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors font-medium border-l-4 border-transparent hover:border-orange-500"
                          onClick={() => setRoleMenu(null)}
                          role="menuitem"
                        >
                          Analyze Resume
                        </Link>
                        <Link
                          to="/resume-analysis-history"
                          className="block px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors font-medium border-l-4 border-transparent hover:border-orange-500"
                          onClick={() => setRoleMenu(null)}
                          role="menuitem"
                        >
                          Resume History
                        </Link>
                        <Link
                          to="/career-path"
                          className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors font-medium border-l-4 border-transparent hover:border-blue-500"
                          onClick={() => setRoleMenu(null)}
                          role="menuitem"
                        >
                          Career Path Planning
                        </Link>
                        <Link
                          to="/career-path/history"
                          className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors font-medium border-l-4 border-transparent hover:border-blue-500"
                          onClick={() => setRoleMenu(null)}
                          role="menuitem"
                        >
                          Career History
                        </Link>
                        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-2"></div>
                      </>
                    )}
                    
                    <div className="px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                      <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Explore</p>
                    </div>
                    
                    <Link
                      to="/college"
                      className="block px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition-colors font-medium border-l-4 border-transparent hover:border-purple-500"
                      onClick={() => setRoleMenu(null)}
                      role="menuitem"
                    >
                      College Directory
                    </Link>
                    <Link
                      to="/challengeZone"
                      className="block px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition-colors font-medium border-l-4 border-transparent hover:border-purple-500"
                      onClick={() => setRoleMenu(null)}
                      role="menuitem"
                    >
                      Challenge Zone
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile or Auth Buttons */}
            {currentUser ? (
              <div className="relative ml-4" ref={profileMenuRef}>
                <button 
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl hover:bg-orange-50/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                  onClick={toggleProfileMenu}
                  aria-haspopup="menu"
                  aria-expanded={isProfileMenuOpen}
                  aria-label={`Profile menu for ${currentUser.name}`}
                >
                  <Avatar className="h-9 w-9 ring-2 ring-orange-500 ring-offset-2 shadow-md">
                    <AvatarImage src={profilePicture || currentUser.avatar} alt={currentUser.name} />
                    <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-600 text-white font-bold text-sm">
                      {getInitials(currentUser.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold text-gray-800 max-w-[100px] truncate hidden sm:inline">{currentUser.name}</span>
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-56 bg-white backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200 overflow-hidden"
                      role="menu"
                    >
                      <div className="py-2">
                        <Link
                          to={getDashboardLink()}
                          className="block px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors font-medium border-l-4 border-transparent hover:border-orange-500"
                          onClick={() => setIsProfileMenuOpen(false)}
                          role="menuitem"
                        >
                          Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          className="block px-4 py-3 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors font-medium border-l-4 border-transparent hover:border-orange-500"
                          onClick={() => setIsProfileMenuOpen(false)}
                          role="menuitem"
                        >
                          Profile Settings
                        </Link>

                        {(currentUser.role === "student" || currentUser.role === "employee") && (
                          <>
                            <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-2"></div>
                            <div className="px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100">
                              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Student</p>
                            </div>
                            {studentMenuItems.map(item => (
                              <Link
                                key={item.to}
                                to={item.to}
                                className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors font-medium border-l-4 border-transparent hover:border-blue-500"
                                onClick={() => setIsProfileMenuOpen(false)}
                                role="menuitem"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </>
                        )}

                        {(currentUser.role === "recruiter" || currentUser.role === "employee") && (
                          <>
                            <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-2"></div>
                            <div className="px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100">
                              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Recruiter</p>
                            </div>
                            {recruiterMenuItems.map(item => (
                              <Link
                                key={item.to}
                                to={item.to}
                                className="block px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors font-medium border-l-4 border-transparent hover:border-green-500"
                                onClick={() => setIsProfileMenuOpen(false)}
                                role="menuitem"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </>
                        )}

                        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-2"></div>
                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium border-l-4 border-transparent hover:border-red-500"
                          role="menuitem"
                        >
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center space-x-3 ml-4" ref={containerRef}>
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setRoleMenu(roleMenu === "login" ? null : "login");
                    }}
                    className="px-6 py-2.5 rounded-xl border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-semibold transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                    aria-haspopup="menu"
                    aria-expanded={roleMenu === "login"}
                  >
                    Login
                  </button>
                  {roleMenu === "login" && <RoleMenu type="login" onSelect={goToRolePath} />}
                </div>

                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setRoleMenu(roleMenu === "register" ? null : "register");
                    }}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 text-white hover:from-orange-600 hover:to-amber-700 font-semibold transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                    aria-haspopup="menu"
                    aria-expanded={roleMenu === "register"}
                  >
                    Register
                  </button>
                  {roleMenu === "register" && <RoleMenu type="register" onSelect={goToRolePath} />}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2.5 rounded-xl hover:bg-gray-100/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            onClick={toggleMobileMenu}
            aria-label="Toggle mobile menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X size={24} className="text-gray-700" />
            ) : (
              <Menu size={24} className="text-gray-700" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden overflow-hidden bg-white/95 backdrop-blur-xl border-t border-gray-200"
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
              <Link
                to="/jobs"
                className="block px-4 py-3 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all font-medium touch-target"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Jobs
              </Link>
              <Link
                to="/skillup-programs"
                className="block px-4 py-3 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all font-medium touch-target"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Skill Programs
              </Link>

              {(currentUser?.role === 'student' || currentUser?.role === 'employee') && (
                <Link
                  to="/mock-interview"
                  className="block px-4 py-3 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all font-medium touch-target"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Mock Interview
                </Link>
              )}

              {currentUser ? (
                <>
                  <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-3"></div>
                  
                  <Link
                    to={getDashboardLink()}
                    className="block px-4 py-3 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all font-medium touch-target"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-4 py-3 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all font-medium touch-target"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Profile Settings
                  </Link>

                  {(currentUser.role === "student" || currentUser.role === "employee") && (
                    <>
                      <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-3"></div>
                      <p className="text-xs font-semibold text-gray-600 px-4 uppercase tracking-wide">Student Options</p>
                      {studentMenuItems.map(item => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all font-medium touch-target ml-2"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </>
                  )}

                  {(currentUser.role === "recruiter" || currentUser.role === "employee") && (
                    <>
                      <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-3"></div>
                      <p className="text-xs font-semibold text-gray-600 px-4 uppercase tracking-wide">Recruiter Options</p>
                      {recruiterMenuItems.map(item => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="block px-4 py-3 text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all font-medium touch-target ml-2"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </>
                  )}

                  <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-3"></div>
                  <p className="text-xs font-semibold text-gray-600 px-4 uppercase tracking-wide mb-3">Explore</p>
                  
                  <Link
                    to="/college"
                    className="block px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all font-medium touch-target ml-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    College Directory
                  </Link>
                  <Link
                    to="/challengeZone"
                    className="block px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all font-medium touch-target ml-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Challenge Zone
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium touch-target mt-3"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="pt-3 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 px-4 uppercase tracking-wide mb-3">Sign In</p>
                    <div className="grid grid-cols-3 gap-2 px-2">
                      {mobileAuthOptions.map(({ role, label }) => (
                        <Link 
                          key={role} 
                          to={`/login/${role}`} 
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg"
                        >
                          <Button 
                            variant="outline" 
                            className="w-full h-auto py-4 flex flex-col items-center gap-1 border-2 border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300 rounded-xl transition-all touch-target text-sm font-semibold"
                          >
                            {label}
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-600 px-4 uppercase tracking-wide mb-3">Create Account</p>
                    <div className="grid grid-cols-3 gap-2 px-2">
                      {mobileAuthOptions.map(({ role, label }) => (
                        <Link 
                          key={role} 
                          to={`/register/${role}`} 
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg"
                        >
                          <Button 
                            className="w-full h-auto py-4 flex flex-col items-center gap-1 bg-gradient-to-br from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 shadow-md hover:shadow-lg rounded-xl transition-all touch-target text-sm font-semibold"
                          >
                            {label}
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </div>
                  
                  <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-3"></div>
                  <p className="text-xs font-semibold text-gray-600 px-4 uppercase tracking-wide mb-3">Explore</p>
                  
                  <Link
                    to="/college"
                    className="block px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all font-medium touch-target"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    College Directory
                  </Link>
                  <Link
                    to="/challengeZone"
                    className="block px-4 py-3 text-gray-700 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all font-medium touch-target"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Challenge Zone
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Touch target utility CSS */}
      <style>{`
        .touch-target {
          min-height: 44px;
          min-width: 44px;
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
