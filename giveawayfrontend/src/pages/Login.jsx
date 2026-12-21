import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { IoEye, IoEyeOff } from 'react-icons/io5';
import { CiGift } from 'react-icons/ci';
import { VscSparkleFilled } from 'react-icons/vsc';
import { UserDataContext } from '../context/UserContext.jsx';
import { AuthDataContext } from '../context/AuthContext.jsx';
import Navbar from '../layout/Navbar';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUserData } = useContext(UserDataContext);
  const { serverUrl } = useContext(AuthDataContext);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }

    try {
      setSubmitting(true);

      const res = await axios.post(
        `${serverUrl}/api/auth/login`,
        { email: form.email, password: form.password },
        { withCredentials: true }
      );

      const data = res.data;

      if (!data.success) {
        switch (data.error) {
          case 'INVALID_CREDENTIALS':
            setError('Incorrect email or password.');
            break;
          case 'ACCOUNT_DISABLED':
            setError('This account has been disabled. Contact support for help.');
            break;
          case 'VALIDATION_ERROR':
            setError(data.message || 'Please check your details and try again.');
            break;
          default:
            setError(data.message || 'Something went wrong. Please try again.');
        }
        return;
      }

      setUserData(data.user);
      handleLoginSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Network error — please check your connection and try again.');
    } finally {
      setSubmitting(false);
      
    }
  };

  const handleLoginSuccess = () => {
  const from = location.state?.from?.pathname || '/giveaway';
  navigate(from, { replace: true }); 
};

  return (
    <>
      <Navbar />
      <div className="bg-[#0b0a1a] px-2 min-h-[calc(100vh-72px)] mt-18 w-full flex flex-col items-center justify-start py-16">
        
        {/* Unified Container with Giveaway Section Border & Shadow */}
        <div className="w-full  lg:max-w-3xl md:max-w-2xl bg-[#0b0a1a] text-purple-100 md:border border-purple-900 md:shadow-slate-800 shadow-lg rounded-2xl p-6 md:p-10 flex flex-col items-center">
          
          {/* Welcome Header Content */}
          <div className="flex flex-col justify-center items-center text-center">
            
            <h2 className="text-purple-100 mt-6 font-bold text-3xl md:text-3xl lg:text-4xl">
              WELCOME <span className="text-purple-500">BACK</span>
            </h2>
            <p className="text-slate-400 text-sm mt-1 font-medium px-4 max-w-lg">
              Log in to your account to join exclusive giveaways and win rewards.
            </p>
            <div className="text-purple-400 mt-2 font-medium text-xs md:text-sm flex items-center">
              <VscSparkleFilled className="inline w-4 h-4" />
              <span>&nbsp;Secure & Encrypted Session&nbsp;</span>
              <VscSparkleFilled className="inline w-4 h-4" />
            </div>
          </div>

          {/* Form Section */}
          <div className="w-full max-w-lg  mt-8">
            {error && (
              <div className="mb-4 text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-xl px-3 py-2.5">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-purple-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full bg-[#121124] border border-purple-900/50 rounded-xl px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-purple-300 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full bg-[#121124] border border-purple-900/50 rounded-xl px-3.5 py-3 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <IoEyeOff className="w-4 h-4" /> : <IoEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-purple-600/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
              >
                {submitting ? 'Logging in...' : 'Log In'}
              </button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-6">
              Don&apos;t have an account?{' '}
              <button
                onClick={() => navigate('/signup')}
                className="text-purple-400 font-semibold hover:text-white transition-colors cursor-pointer"
              >
                Sign up
              </button>
            </p>
          </div>

        </div>

      </div>
    </>
  );
};

export default Login;