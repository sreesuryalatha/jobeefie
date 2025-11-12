import React, { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import { motion } from "framer-motion";
import API from "@/services/api";
import Cropper from 'react-easy-crop';
import { 
  User, 
  Edit, 
  Save, 
  X, 
  Camera, 
  Mail, 
  Phone, 
  MapPin, 
  Building, 
  LinkIcon,
  Github,
  Linkedin,
  Globe,
  GraduationCap,
  Code,
  Target,
  Trophy,
  BookOpen
} from "lucide-react";


// Helper functions for image cropping
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/jpeg', 0.95);
  });
};


const ProfilePage = () => {
  const { toast } = useToast();
  const currentUser = authService.getCurrentUser();
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  
  // Image cropping states
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const fetchProfile = useCallback(async () => {
    // Prevent multiple simultaneous requests
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      const response = await API.get('/profile');
      
      if (response.data.success) {
        setProfileData(prevData => ({
          ...prevData,
          ...response.data.data
        }));
        if (response.data.data.profilePictureUrl) {
          setProfilePicturePreview(response.data.data.profilePictureUrl);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  // Initial data fetch
  useEffect(() => {
    const fetchInitialData = async () => {
      await fetchProfile();
      
      // Fetch programs and enrollments in parallel
      try {
        await Promise.all([
          API.get('/programs'),
          API.get('/student/enrollments')
        ]);
      } catch (error) {
        console.error('Error fetching additional data:', error);
      }
    };

    fetchInitialData();
  }, []); // Empty dependency array ensures this runs once on mount

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleProfilePictureSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        setImageToCrop(reader.result);
        setShowCropModal(true);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      };
    }
  };

  const handleCropSave = async () => {
    try {
      const croppedImageBlob = await getCroppedImg(imageToCrop, croppedAreaPixels);
      
      const formData = new FormData();
      formData.append('profilePicture', croppedImageBlob, 'profile.jpg');
      
      const response = await API.post('/profile/picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        setProfilePicturePreview(response.data.profilePictureUrl);
        setShowCropModal(false);
        setImageToCrop(null);
        toast({
          title: "Success",
          description: "Profile picture updated successfully",
          variant: "success",
        });
        await fetchProfile();
      }
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      toast({
        title: "Upload Failed",
        description: error.response?.data?.message || "Failed to upload profile picture",
        variant: "destructive",
      });
    }
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      
      const response = await API.put('/profile', profileData);
      
      if (response.data.success) {
        setProfileData(response.data.data);
        setIsEditMode(false);
        toast({
          title: "Success",
          description: "Profile updated successfully",
          variant: "success",
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const getInitials = (firstName, lastName) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading profile...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 font-medium">Failed to load profile</p>
            <Button 
              onClick={fetchProfile} 
              className="mt-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              Retry
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      {/* Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Crop Profile Picture</h2>
              <p className="text-sm text-gray-600 mt-1">Adjust and zoom to fit perfectly</p>
            </div>
            
            <div className="relative h-96 bg-gray-900">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-semibold text-gray-700">Zoom</Label>
                  <span className="text-sm text-gray-500">{zoom.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
              </div>
              
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    setShowCropModal(false);
                    setImageToCrop(null);
                  }}
                  variant="outline"
                  className="flex-1 border-2"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCropSave}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                >
                  Save Profile Picture
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-end gap-6">
            {/* Profile Picture */}
            <div className="relative flex-shrink-0">
              <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-white shadow-2xl bg-white">
                {profilePicturePreview ? (
                  <img 
                    src={profilePicturePreview} 
                    alt={`${profileData.firstName} ${profileData.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-orange-400 to-red-500 text-white font-bold">
                    {getInitials(profileData.firstName, profileData.lastName)}
                  </div>
                )}
              </div>
              <label htmlFor="profile-picture-upload" className="absolute bottom-0 right-0 bg-white text-orange-600 p-3 rounded-full cursor-pointer shadow-lg hover:bg-gray-50 transition-all border-2 border-orange-500">
                <Camera className="w-5 h-5" />
                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureSelect}
                  className="hidden"
                />
              </label>
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-bold mb-2">
                {profileData.firstName} {profileData.lastName}
              </h1>
              <p className="text-xl text-orange-100 mb-3">
                {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {profileData.email}
                </div>
                {profileData.mobile && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {profileData.mobile}
                  </div>
                )}
                {(profileData.city || profileData.state) && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profileData.city}{profileData.city && profileData.state ? ', ' : ''}{profileData.state}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {!isEditMode ? (
                <Button 
                  onClick={() => setIsEditMode(true)}
                  className="bg-white text-orange-600 hover:bg-gray-100 shadow-md font-semibold"
                  size="lg"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => {
                      setIsEditMode(false);
                      fetchProfile();
                    }}
                    variant="outline"
                    className="bg-white border-2 border-white text-orange-600 hover:bg-gray-100"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="bg-green-600 hover:bg-green-700 text-white shadow-md"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-6xl mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Skills Card */}
              {(profileData.skills || isEditMode) && (
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-white">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Code className="w-5 h-5 text-orange-600" />
                      Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    {isEditMode ? (
                      <textarea
                        value={profileData.skills || ''}
                        onChange={(e) => handleInputChange('skills', e.target.value)}
                        rows={4}
                        placeholder="React, Node.js, Python, etc. (comma-separated)"
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none text-sm"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {profileData.skills?.split(',').map((skill, idx) => (
                          <span key={idx} className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm font-medium border border-orange-200">
                            {skill.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Languages Card */}
              {(profileData.languages || isEditMode) && (
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-white">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Globe className="w-5 h-5 text-orange-600" />
                      Languages
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    {isEditMode ? (
                      <input
                        type="text"
                        value={profileData.languages || ''}
                        onChange={(e) => handleInputChange('languages', e.target.value)}
                        placeholder="English, Hindi, etc. (comma-separated)"
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors text-sm"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {profileData.languages?.split(',').map((lang, idx) => (
                          <span key={idx} className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium border border-blue-200">
                            {lang.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Social Links */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-white">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <LinkIcon className="w-5 h-5 text-orange-600" />
                    Social Links
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  {isEditMode ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600 flex items-center gap-1">
                          <Linkedin className="w-3 h-3" />
                          LinkedIn
                        </Label>
                        <input
                          type="url"
                          value={profileData.linkedinUrl || ''}
                          onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600 flex items-center gap-1">
                          <Github className="w-3 h-3" />
                          GitHub
                        </Label>
                        <input
                          type="url"
                          value={profileData.githubUrl || ''}
                          onChange={(e) => handleInputChange('githubUrl', e.target.value)}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600 flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          Portfolio
                        </Label>
                        <input
                          type="url"
                          value={profileData.portfolioUrl || ''}
                          onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                          placeholder="https://yourportfolio.com"
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors text-sm"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {profileData.linkedinUrl && (
                        <a href={profileData.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-gray-700 hover:text-blue-600 transition-colors p-2 hover:bg-blue-50 rounded-lg">
                          <Linkedin className="w-5 h-5 text-blue-600" />
                          <span className="text-sm font-medium">LinkedIn</span>
                        </a>
                      )}
                      {profileData.githubUrl && (
                        <a href={profileData.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-gray-700 hover:text-gray-900 transition-colors p-2 hover:bg-gray-100 rounded-lg">
                          <Github className="w-5 h-5 text-gray-900" />
                          <span className="text-sm font-medium">GitHub</span>
                        </a>
                      )}
                      {profileData.portfolioUrl && (
                        <a href={profileData.portfolioUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-gray-700 hover:text-orange-600 transition-colors p-2 hover:bg-orange-50 rounded-lg">
                          <Globe className="w-5 h-5 text-orange-600" />
                          <span className="text-sm font-medium">Portfolio</span>
                        </a>
                      )}
                      {!profileData.linkedinUrl && !profileData.githubUrl && !profileData.portfolioUrl && (
                        <p className="text-sm text-gray-500 text-center py-4">No links added</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* About */}
              {(profileData.bio || isEditMode) && (
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-white">
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-orange-600" />
                      About Me
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {isEditMode ? (
                      <textarea
                        value={profileData.bio || ''}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        rows={5}
                        placeholder="Tell us about yourself, your experience, and what makes you unique..."
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                      />
                    ) : (
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {profileData.bio}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Personal Information */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-white">
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5 text-orange-600" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">First Name</Label>
                      {isEditMode ? (
                        <input
                          type="text"
                          value={profileData.firstName || ''}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.firstName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Last Name</Label>
                      {isEditMode ? (
                        <input
                          type="text"
                          value={profileData.lastName || ''}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.lastName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Email</Label>
                      <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.email}</p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Mobile</Label>
                      {isEditMode ? (
                        <input
                          type="tel"
                          value={profileData.mobile || ''}
                          onChange={(e) => handleInputChange('mobile', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.mobile || 'Not provided'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Date of Birth</Label>
                      {isEditMode ? (
                        <input
                          type="date"
                          value={profileData.dateOfBirth || ''}
                          onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.dateOfBirth || 'Not provided'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Gender</Label>
                      {isEditMode ? (
                        <select
                          value={profileData.gender || ''}
                          onChange={(e) => handleInputChange('gender', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.gender || 'Not provided'}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Location */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-white">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-orange-600" />
                    Location & Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-sm font-semibold text-gray-700">Address</Label>
                      {isEditMode ? (
                        <textarea
                          value={profileData.address || ''}
                          onChange={(e) => handleInputChange('address', e.target.value)}
                          rows={2}
                          placeholder="Full address"
                          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.address || 'Not provided'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">City</Label>
                      {isEditMode ? (
                        <input
                          type="text"
                          value={profileData.city || ''}
                          onChange={(e) => handleInputChange('city', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.city || 'Not provided'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">State</Label>
                      {isEditMode ? (
                        <input
                          type="text"
                          value={profileData.state || ''}
                          onChange={(e) => handleInputChange('state', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.state || 'Not provided'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Country</Label>
                      {isEditMode ? (
                        <input
                          type="text"
                          value={profileData.country || ''}
                          onChange={(e) => handleInputChange('country', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.country || 'Not provided'}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Pincode</Label>
                      {isEditMode ? (
                        <input
                          type="text"
                          value={profileData.pincode || ''}
                          onChange={(e) => handleInputChange('pincode', e.target.value)}
                          className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                        />
                      ) : (
                        <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.pincode || 'Not provided'}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Student-specific sections */}
              {currentUser.role === 'student' && (
                <>
                  {/* Education */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="border-b bg-white">
                      <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-orange-600" />
                        Education
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">College</Label>
                          {isEditMode ? (
                            <input
                              type="text"
                              value={profileData.college || ''}
                              onChange={(e) => handleInputChange('college', e.target.value)}
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.college || 'Not provided'}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">Stream</Label>
                          {isEditMode ? (
                            <input
                              type="text"
                              value={profileData.stream || ''}
                              onChange={(e) => handleInputChange('stream', e.target.value)}
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.stream || 'Not provided'}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">Degree</Label>
                          {isEditMode ? (
                            <input
                              type="text"
                              value={profileData.degree || ''}
                              onChange={(e) => handleInputChange('degree', e.target.value)}
                              placeholder="e.g., B.Tech"
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.degree || 'Not provided'}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">Specialization</Label>
                          {isEditMode ? (
                            <input
                              type="text"
                              value={profileData.specialization || ''}
                              onChange={(e) => handleInputChange('specialization', e.target.value)}
                              placeholder="e.g., Computer Science"
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.specialization || 'Not provided'}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">CGPA / GPA</Label>
                          {isEditMode ? (
                            <input
                              type="number"
                              step="0.01"
                              value={profileData.cgpa || ''}
                              onChange={(e) => handleInputChange('cgpa', e.target.value)}
                              placeholder="e.g., 8.5"
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.cgpa || 'Not provided'}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">Resume URL</Label>
                          {isEditMode ? (
                            <input
                              type="url"
                              value={profileData.resumeUrl || ''}
                              onChange={(e) => handleInputChange('resumeUrl', e.target.value)}
                              placeholder="https://..."
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg break-all">
                              {profileData.resumeUrl ? (
                                <a href={profileData.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">
                                  View Resume
                                </a>
                              ) : 'Not provided'}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">10th %</Label>
                          {isEditMode ? (
                            <input
                              type="number"
                              step="0.01"
                              value={profileData.tenthPercentage || ''}
                              onChange={(e) => handleInputChange('tenthPercentage', e.target.value)}
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.tenthPercentage ? `${profileData.tenthPercentage}%` : 'Not provided'}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-gray-700">12th %</Label>
                          {isEditMode ? (
                            <input
                              type="number"
                              step="0.01"
                              value={profileData.twelfthPercentage || ''}
                              onChange={(e) => handleInputChange('twelfthPercentage', e.target.value)}
                              className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                            />
                          ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.twelfthPercentage ? `${profileData.twelfthPercentage}%` : 'Not provided'}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Career Details */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="border-b bg-white">
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-orange-600" />
                        Career & Goals
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Career Objective</Label>
                        {isEditMode ? (
                          <textarea
                            value={profileData.careerObjective || ''}
                            onChange={(e) => handleInputChange('careerObjective', e.target.value)}
                            rows={3}
                            placeholder="Your career goals..."
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg min-h-[80px] whitespace-pre-wrap">
                            {profileData.careerObjective || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Hobbies</Label>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={profileData.hobbies || ''}
                            onChange={(e) => handleInputChange('hobbies', e.target.value)}
                            placeholder="Reading, Coding, etc."
                            className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.hobbies || 'Not provided'}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Achievements & Experience */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="border-b bg-white">
                      <CardTitle className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-orange-600" />
                        Achievements & Experience
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Achievements</Label>
                        {isEditMode ? (
                          <textarea
                            value={profileData.achievements || ''}
                            onChange={(e) => handleInputChange('achievements', e.target.value)}
                            rows={3}
                            placeholder="Notable achievements..."
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg min-h-[80px] whitespace-pre-wrap">
                            {profileData.achievements || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Certifications</Label>
                        {isEditMode ? (
                          <textarea
                            value={profileData.certifications || ''}
                            onChange={(e) => handleInputChange('certifications', e.target.value)}
                            rows={3}
                            placeholder="Your certifications..."
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg min-h-[80px] whitespace-pre-wrap">
                            {profileData.certifications || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Projects</Label>
                        {isEditMode ? (
                          <textarea
                            value={profileData.projects || ''}
                            onChange={(e) => handleInputChange('projects', e.target.value)}
                            rows={4}
                            placeholder="Describe your projects..."
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg min-h-[100px] whitespace-pre-wrap">
                            {profileData.projects || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Internship Experience</Label>
                        {isEditMode ? (
                          <textarea
                            value={profileData.internshipExperience || ''}
                            onChange={(e) => handleInputChange('internshipExperience', e.target.value)}
                            rows={3}
                            placeholder="Your internship experiences..."
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors resize-none"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg min-h-[80px] whitespace-pre-wrap">
                            {profileData.internshipExperience || 'Not provided'}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* Recruiter-specific */}
              {currentUser.role === 'recruiter' && (
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-white">
                    <CardTitle className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-orange-600" />
                      Company Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Company Name</Label>
                        {isEditMode ? (
                          <input
                            type="text"
                            value={profileData.companyName || ''}
                            onChange={(e) => handleInputChange('companyName', e.target.value)}
                            className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profileData.companyName || 'Not provided'}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Company Website</Label>
                        {isEditMode ? (
                          <input
                            type="url"
                            value={profileData.companyWebsite || ''}
                            onChange={(e) => handleInputChange('companyWebsite', e.target.value)}
                            className="w-full h-11 px-4 py-2 border-2 border-gray-200 rounded-lg text-gray-900 outline-none focus:outline-none focus:ring-0 focus:border-orange-400 transition-colors"
                          />
                        ) : (
                          <p className="text-gray-900 p-3 bg-gray-50 rounded-lg break-all">
                            {profileData.companyWebsite ? (
                              <a href={profileData.companyWebsite} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">
                                {profileData.companyWebsite}
                              </a>
                            ) : 'Not provided'}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default ProfilePage;
