import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [role, setRole] = useState('student');
  const [subRole, setSubRole] = useState('student');
  const [showDropdown, setShowDropdown] = useState(false);
  const [formData, setFormData] = useState({ email: 'admin@example.com', password: 'admin123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const effectiveRole = role === 'student' ? subRole : role;
    if (effectiveRole === 'employer') {
      setFormData({ email: 'hr@example.com', password: 'hr123' });
    } else if (effectiveRole === 'admin') {
      setFormData({ email: 'admin@example.com', password: 'admin123' });
    } else {
      setFormData({ email: 'student@example.com', password: 'student123' });
    }
  }, [role, subRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Determine which API endpoint and effective role to use
    const effectiveRole = role === 'student' ? subRole : role;
    const apiRole = effectiveRole === 'job-seeker' ? 'student' : effectiveRole; // job-seeker uses student endpoint
    const endpoint = `http://127.0.0.1:5000/api/auth/${apiRole}/login`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Login failed. Please try again.');
        setLoading(false);
        return;
      }

      // Override role for job-seeker so routing works correctly
      const userData = { ...data.user, role: effectiveRole };
      const token = 'jwt-token-' + Date.now();
      login(userData, token);
      navigate(`/${effectiveRole}/dashboard`);
    } catch (err) {
      setError('Cannot connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const studentLabel = subRole === 'job-seeker' ? 'Job Seeker' : 'Student';

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Welcome Back
          </h1>
          <p className="text-gray-600 mt-2">Sign in to continue</p>
        </div>

        {/* Role Selection */}
        <div className="flex gap-2 mb-6">
          {/* Student button with dropdown */}
          <div className="relative flex-1" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setShowDropdown((prev) => !prev);
              }}
              className={`w-full py-2 rounded-lg font-semibold transition flex items-center justify-center gap-1 ${
                role === 'student' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {studentLabel}
              <ChevronDown size={16} className={`transition-transform ${showDropdown && role === 'student' ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {showDropdown && role === 'student' && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => { setSubRole('student'); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-primary-50 transition ${subRole === 'student' ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-700'}`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => { setSubRole('job-seeker'); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-primary-50 transition ${subRole === 'job-seeker' ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-700'}`}
                >
                  Job Seeker
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => { setRole('employer'); setShowDropdown(false); }}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              role === 'employer' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            HR
          </button>
          <button
            type="button"
            onClick={() => { setRole('admin'); setShowDropdown(false); }}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              role === 'admin' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            Admin
          </button>
        </div>

        <div className="mb-5 p-4 bg-blue-50 border border-blue-200 rounded-xl text-center">
          <p className="font-semibold text-blue-900">Default login</p>
          <p className="text-sm text-blue-700">
            Student / Job Seeker: <span className="font-semibold">student@example.com</span> / <span className="font-semibold">student123</span>
          </p>
          <p className="text-sm text-blue-700">
            HR: <span className="font-semibold">hr@example.com</span> / <span className="font-semibold">hr123</span>
          </p>
          <p className="text-sm text-blue-700">
            Admin: <span className="font-semibold">admin@example.com</span> / <span className="font-semibold">admin123</span>
          </p>
          <p className="text-sm text-gray-600 mt-2">Registration is disabled. Use the default account for the selected role.</p>
        </div>

        {/* Generic Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="email"
                required
                className="input-field pl-10"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="password"
                required
                className="input-field pl-10"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" />
              <span className="text-sm text-gray-600">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700">
              Forgot Password?
            </Link>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

      </div>
    </div>
  );
};

export default Login;
