// Job service for managing job postings and applications
export const jobService = {
    // Create a new job posting
    createJob: (jobData) => {
      try {
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        
        const newJob = {
          ...jobData,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          applications: [],
          salaryRange: jobData.salaryRange,
          education: jobData.education,
          category: jobData.category
        };
        
        jobs.push(newJob);
        localStorage.setItem('jobs', JSON.stringify(jobs));
        
        return newJob;
      } catch (error) {
        console.error('Create job error:', error);
        throw error;
      }
    },
    
    // Get all job postings
    getAllJobs: () => {
      try {
        return JSON.parse(localStorage.getItem('jobs') || '[]');
      } catch (error) {
        console.error('Get all jobs error:', error);
        return [];
      }
    },
    
    // Get job by ID
    getJobById: (jobId) => {
      try {
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        return jobs.find(job => job.id === jobId) || null;
      } catch (error) {
        console.error('Get job by ID error:', error);
        return null;
      }
    },
    
    // Update job posting
    updateJob: (jobId, jobData) => {
      try {
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        
        const updatedJobs = jobs.map(job => 
          job.id === jobId ? { ...job, ...jobData } : job
        );
        
        localStorage.setItem('jobs', JSON.stringify(updatedJobs));
        
        return updatedJobs.find(job => job.id === jobId);
      } catch (error) {
        console.error('Update job error:', error);
        throw error;
      }
    },
    
    // Delete job posting
    deleteJob: (jobId) => {
      try {
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        const filteredJobs = jobs.filter(job => job.id !== jobId);
        
        localStorage.setItem('jobs', JSON.stringify(filteredJobs));
        
        return true;
      } catch (error) {
        console.error('Delete job error:', error);
        throw error;
      }
    },
    
    // Apply for a job
    applyForJob: (jobId, applicationData) => {
      try {
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        const jobIndex = jobs.findIndex(job => job.id === jobId);
        
        if (jobIndex === -1) throw new Error('Job not found');
        
        const application = {
          ...applicationData,
          id: crypto.randomUUID(),
          jobId,
          status: 'pending',
          appliedAt: new Date().toISOString()
        };
        
        // Add application to job
        if (!jobs[jobIndex].applications) {
          jobs[jobIndex].applications = [];
        }
        
        jobs[jobIndex].applications.push(application);
        localStorage.setItem('jobs', JSON.stringify(jobs));
        
        // Also store in applications collection for easier querying
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        applications.push(application);
        localStorage.setItem('applications', JSON.stringify(applications));
        
        return application;
      } catch (error) {
        console.error('Apply for job error:', error);
        throw error;
      }
    },
    
    // Get applications for a specific job
    getJobApplications: (jobId) => {
      try {
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        const job = jobs.find(job => job.id === jobId);
        
        return job?.applications || [];
      } catch (error) {
        console.error('Get job applications error:', error);
        return [];
      }
    },
    
    // Get applications by user ID
    getUserApplications: (userId) => {
      try {
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        return applications.filter(app => app.userId === userId);
      } catch (error) {
        console.error('Get user applications error:', error);
        return [];
      }
    },
    
    // Update application status
    updateApplicationStatus: (applicationId, status) => {
      try {
        // Update in applications collection
        const applications = JSON.parse(localStorage.getItem('applications') || '[]');
        const appIndex = applications.findIndex(app => app.id === applicationId);
        
        if (appIndex === -1) throw new Error('Application not found');
        
        applications[appIndex].status = status;
        applications[appIndex].updatedAt = new Date().toISOString();
        
        localStorage.setItem('applications', JSON.stringify(applications));
        
        // Update in job's applications array
        const jobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        const jobId = applications[appIndex].jobId;
        const jobIndex = jobs.findIndex(job => job.id === jobId);
        
        if (jobIndex !== -1) {
          const appInJobIndex = jobs[jobIndex].applications.findIndex(
            app => app.id === applicationId
          );
          
          if (appInJobIndex !== -1) {
            jobs[jobIndex].applications[appInJobIndex].status = status;
            jobs[jobIndex].applications[appInJobIndex].updatedAt = new Date().toISOString();
            
            localStorage.setItem('jobs', JSON.stringify(jobs));
          }
        }
        
        return applications[appIndex];
      } catch (error) {
        console.error('Update application status error:', error);
        throw error;
      }
    }
  };