// src/pages/auth/LoginPage.tsx
import { useState, FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { useRequestOtpMutation, useVerifyOtpMutation } from '../../services/api';
import { setSession, setLoading, setError, clearError } from '../../features/auth/authSlice';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(state => state.auth.isLoading);
  const error = useAppSelector(state => state.auth.error);
  
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');

  const [requestOtp] = useRequestOtpMutation();
  const [verifyOtp] = useVerifyOtpMutation();

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!mobile.trim()) return;

    dispatch(setLoading(true));
    dispatch(clearError());

    try {
      const result = await requestOtp({ mobile: mobile.trim() }).unwrap();
      setRequestId(result.requestId);
      setStep('otp');
    } catch (err: any) {
      dispatch(setError(err.data?.message || 'Failed to send OTP'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!requestId || !otp.trim()) return;

    dispatch(setLoading(true));
    dispatch(clearError());

    try {
      const session = await verifyOtp({ 
        requestId, 
        code: otp.trim() 
      }).unwrap();
      
      dispatch(setSession(session));
    } catch (err: any) {
      dispatch(setError(err.data?.message || 'Invalid OTP'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleResendOtp = () => {
    setRequestId(null);
    setOtp('');
    setStep('mobile');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
            <span className="text-2xl">��</span>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Welcome to Cricket Live Scorer
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Enter your mobile number to get started
          </p>
        </div>

        {/* Form */}
        <div className="card p-8">
          {step === 'mobile' ? (
            <form onSubmit={handleRequestOtp} className="space-y-6">
              <div>
                <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number
                </label>
                <input
                  id="mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email (Optional)
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="input-field"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !mobile.trim()}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Enter Verification Code
                </h3>
                <p className="text-sm text-gray-600">
                  We've sent a 6-digit code to <span className="font-medium">{mobile}</span>
                </p>
              </div>

              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Code
                </label>
                <input
                  id="otp"
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit code"
                  className="input-field text-center text-2xl tracking-widest"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Continue'}
                </button>
                
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="w-full btn-outline"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}