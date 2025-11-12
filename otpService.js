import axios from 'axios';

const api = axios.create({
  baseURL: '/api/auth'
});

export const resendOTP = async (userId, role) => {
  try {
    await api.post('/resend-otp', { userId, role });
    return { success: true };
  } catch (err) {
    return { error: err.response?.data?.error || 'Failed to resend OTP' };
  }
};
