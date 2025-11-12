import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { resendOTP } from '@/services/otpService';

const OTPVerification = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const { userId, role, email } = location.state || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId || !role) {
      setError('Invalid verification request');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/api/auth/verify-otp', {
        userId,
        role,
        otp
      });
      
      navigate(`/login/${role}`, {
        state: {
          successMessage: response.data.message,
          email
        }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setResendStatus('Sending...');
      const result = await resendOTP(userId, role);
      
      if (result.error) {
        setResendStatus(result.error);
      } else {
        setResendStatus('OTP sent successfully!');
      }
    } catch (err) {
      setResendStatus('Failed to resend OTP');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Verify Your Email</h2>
        <p className="text-center mb-6">
          We've sent a 6-digit code to {email || 'your email'}
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="otp" className="block mb-2 font-medium">
              Enter OTP
            </label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-2 border rounded-md"
              placeholder="123456"
              maxLength={6}
              required
            />
          </div>
          
          {error && (
            <div className="mb-4 text-red-500 text-center">
              {error}
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {loading ? 'Verifying...' : 'Verify Account'}
          </button>
        </form>
        
        <div className="mt-4 text-center">
          <button 
            className="text-blue-600 hover:underline"
            onClick={handleResendOTP}
            disabled={resendStatus === 'Sending...'}
          >
            {resendStatus === 'Sending...' ? 'Sending...' : 'Resend OTP'}
          </button>
          {resendStatus && resendStatus !== 'Sending...' && (
            <div className="mt-2 text-sm text-green-600">
              {resendStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;
