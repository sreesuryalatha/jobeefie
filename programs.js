import API from '@/services/api';

// Upskilling programs service
export const programService = {
    // Create a new upskilling program
    createProgram: async (programData) => {
      try {
        const response = await API.post('/programs', programData);
        return response.data.data;
      } catch (error) {
        console.error('Create program error:', error);
        throw error;
      }
    },
    
    // Get all upskilling programs
    getAllPrograms: async () => {
      try {
        const response = await API.get('/programs');
        return response.data.data.programs;
      } catch (error) {
        console.error('Get all programs error:', error);
        return [];
      }
    },
    
    // Get program by ID
    getProgramById: async (programId) => {
      try {
        const response = await API.get(`/programs/${programId}`);
        return response.data.data;
      } catch (error) {
        console.error(`Get program by ID error for program ${programId}:`, error);
        return null;
      }
    },
    
    // Update program
    updateProgram: async (programId, programData) => {
      try {
        const response = await API.put(`/programs/${programId}`, programData);
        return response.data.data;
      } catch (error) {
        console.error('Update program error:', error);
        throw error;
      }
    },
    
    // Get recruiter programs
    getRecruiterPrograms: async () => {
      try {
        const response = await API.get('/recruiter/programs');
        return response.data.data;
      } catch (error) {
        console.error('Get recruiter programs error:', error);
        return [];
      }
    },

    // Publish a program
    publishProgram: async (programId) => {
      try {
        const response = await API.put(
          `/programs/${programId}`,
          { status: 'published', publishedAt: new Date().toISOString() }
        );
        return response.data.data;
      } catch (error) {
        console.error('Publish program error:', error);
        throw error;
      }
    },

    // Delete program
    deleteProgram: async (programId) => {
      try {
        await API.delete(`/programs/${programId}`);
        return true;
      } catch (error) {
        console.error('Delete program error:', error);
        throw error;
      }
    },
    
    // Enroll in a program
    enrollInProgram: async (programId) => {
      try {
        const response = await API.post(`/programs/${programId}/enroll`);
        return response.data.data;
      } catch (error) {
        console.error('Enroll in program error:', error);
        throw error;
      }
    },
    
    // Create a new program module
    createModule: async (moduleData) => {
      try {
        const response = await API.post('/modules', moduleData);
        return response.data.data;
      } catch (error) {
        console.error('Create module error:', error);
        throw error;
      }
    },

    // Generate program outline
    generateOutline: async (outlineData) => {
      try {
        const response = await API.post('/programs/generate-outline', outlineData);
        return response.data.data;
      } catch (error) {
        console.error('Generate outline error:', error);
        throw error;
      }
    },

    // Get certificate by enrollment
    getCertificateByEnrollment: async (enrollmentId) => {
      try {
        const response = await API.get(`/enrollments/${enrollmentId}/certificate`);
        return response.data.data;
      } catch (error) {
        console.error('Get certificate by enrollment error:', error);
        throw error;
      }
    },

    // Get program modules
    getProgramModules: async (programId) => {
      try {
        const response = await API.get(`/programs/${programId}/modules`);
        return response.data.data;
      } catch (error) {
        console.error('Get program modules error:', error);
        return [];
      }
    },

    // Get student enrollments
    getStudentEnrollments: async () => {
      try {
        // Add timestamp to prevent caching
        const response = await API.get('/student/enrollments', {
          params: { _t: Date.now() }
        });
        // Response structure: { success: true, data: { enrollments: [...] } }
        return response.data.data?.enrollments || response.data.data || [];
      } catch (error) {
        console.error('Get student enrollments error:', error);
        throw error;
      }
    }
  };