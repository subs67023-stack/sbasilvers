import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Crown,
  Lock,
  Sparkles,
  AlertTriangle,
  Mail,
  User,
  Phone,
  Users,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

const AuthForm = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    gender: ''
  });

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await login(formData.email, formData.password);

      // Auto-route based on role
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/under-progress', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userData = {
        ...formData,
        role: 'user'
      };

      await signup(userData);
      navigate('/under-progress', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
      gender: ''
    });
    setError('');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        backgroundImage: 'url(/silver-jewelry-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Animated Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/70 to-black/80 animate-gradient" />

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="particle particle-1" />
        <div className="particle particle-2" />
        <div className="particle particle-3" />
        <div className="particle particle-4" />
        <div className="particle particle-5" />
      </div>

      <div className="max-w-md w-full relative z-10 animate-fadeInUp my-4">
        {/* Logo & Brand */}
        <div className="text-center mb-6 sm:mb-8 animate-fadeInDown">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-amber-300 mb-3 shadow-lg">
            <Crown className="w-7 h-7" strokeWidth={2} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-1.5 tracking-wider drop-shadow-lg animate-slideInLeft">
            SBA SILVERS
          </h1>
          <p className="text-gray-300 text-base sm:text-lg tracking-wide animate-slideInRight">
            Silver Grace Jewelry
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/30 animate-scaleIn">
          {/* Tab Navigation */}
          <div className="grid grid-cols-2 gap-1.5 mb-6 bg-gray-100 p-1.5 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                resetForm();
              }}
              className={`py-2.5 px-4 rounded-lg font-semibold text-sm transition-all duration-200 ${
                activeTab === 'login'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/70'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('signup');
                resetForm();
              }}
              className={`py-2.5 px-4 rounded-lg font-semibold text-sm transition-all duration-200 ${
                activeTab === 'signup'
                  ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/70'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Title with Icon */}
          <div className="text-center mb-6">
            <div
              className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3 ${
                activeTab === 'login'
                  ? 'bg-blue-50 text-blue-600 border border-blue-100'
                  : 'bg-green-50 text-green-600 border border-green-100'
              }`}
            >
              {activeTab === 'login' ? (
                <Lock className="w-6 h-6" strokeWidth={2} />
              ) : (
                <Sparkles className="w-6 h-6" strokeWidth={2} />
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {activeTab === 'login' ? 'Welcome Back' : 'Join the Family'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {activeTab === 'login' ? 'Sign in to continue' : 'Create your account'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 border-l-4 border-l-red-500 text-red-700 rounded-xl animate-shake">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-500" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
          )}

          {/* Login Form */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1.5">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="w-full px-4 py-3 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all duration-200 placeholder:text-gray-400"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1.5">
                  <Lock className="w-4 h-4 text-gray-500" />
                  <span>Password</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  className="w-full px-4 py-3 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all duration-200 placeholder:text-gray-400"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 px-4 rounded-xl font-semibold text-sm tracking-wide hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  <span>LOG IN</span>
                )}
              </button>

              <div className="text-center pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signup');
                    resetForm();
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-semibold hover:underline transition-colors"
                >
                  <span>Don't have an account? Sign Up</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* Signup Form */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-1.5">
                    <User className="w-4 h-4 text-gray-500" />
                    <span>First Name</span>
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-600 transition-all duration-200 placeholder:text-gray-400"
                    placeholder="John"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-600 transition-all duration-200 placeholder:text-gray-400"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1.5">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-600 transition-all duration-200 placeholder:text-gray-400"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1.5">
                  <Lock className="w-4 h-4 text-gray-500" />
                  <span>Password</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-600 transition-all duration-200 placeholder:text-gray-400"
                  placeholder="••••••••"
                />
                <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1.5">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span>Phone (Optional)</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-600 transition-all duration-200 placeholder:text-gray-400"
                  placeholder="+1 234 567 8900"
                />
              </div>

              {/* Gender Selection */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <Users className="w-4 h-4 text-gray-500" />
                  <span>Gender</span>
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <label
                    className={`flex flex-col items-center justify-center py-3 px-2 border rounded-xl cursor-pointer transition-all duration-200 ${
                      formData.gender === 'male'
                        ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                        : 'border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={handleChange}
                      required
                      className="sr-only"
                    />
                    <User className="w-5 h-5 mb-1" />
                    <span className="text-xs font-semibold">Male</span>
                  </label>

                  <label
                    className={`flex flex-col items-center justify-center py-3 px-2 border rounded-xl cursor-pointer transition-all duration-200 ${
                      formData.gender === 'female'
                        ? 'border-pink-500 bg-pink-50 text-pink-700 shadow-sm'
                        : 'border-gray-200 text-gray-700 hover:border-pink-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={handleChange}
                      required
                      className="sr-only"
                    />
                    <User className="w-5 h-5 mb-1" />
                    <span className="text-xs font-semibold">Female</span>
                  </label>

                  <label
                    className={`flex flex-col items-center justify-center py-3 px-2 border rounded-xl cursor-pointer transition-all duration-200 ${
                      formData.gender === 'other'
                        ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-sm'
                        : 'border-gray-200 text-gray-700 hover:border-purple-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value="other"
                      checked={formData.gender === 'other'}
                      onChange={handleChange}
                      required
                      className="sr-only"
                    />
                    <Users className="w-5 h-5 mb-1" />
                    <span className="text-xs font-semibold">Other</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-gradient-to-r from-green-600 to-green-700 text-white py-3.5 px-4 rounded-xl font-semibold text-sm tracking-wide hover:from-green-700 hover:to-green-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>CREATE ACCOUNT</span>
                )}
              </button>

              <div className="text-center pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    resetForm();
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-semibold hover:underline transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Already have an account? Log In</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
