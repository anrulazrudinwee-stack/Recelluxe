import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate, Navigate } from 'react-router-dom';
import { FiPhone, FiMail, FiLock, FiUser, FiAlertCircle, FiShoppingBag } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { uploadImage } from '../supabaseClient';
import { GoogleLogin } from '@react-oauth/google';

function Signup() {
  const navigate = useNavigate();
  const { register, user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'personal';
  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    businessName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // If already logged in, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('1. Profile image file:', profileImage);
      
      // Upload profile image if selected
      let profileImageUrl = 'https://ui-avatars.com/api/?name=' + formData.name + '&background=random';
      
      if (profileImage) {
        console.log('2. Uploading image to Supabase...');
        profileImageUrl = await uploadImage(profileImage);
        console.log('3. Uploaded image URL:', profileImageUrl);
      }

      const signupData = {
        ...formData,
        role,
        profileImage: profileImageUrl
      };

      console.log('4. Final signup data:', signupData);

      const result = await register(signupData);
      
      console.log('5. Register result:', result);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error('Signup error:', error);
      setError('Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <FiPhone className="text-primary-600 text-3xl" />
            <h1 className="text-3xl font-bold text-gray-900">ReCelluxe</h1>
          </div>
          <p className="text-gray-600">Create your account and start trading!</p>
        </div>

        {/* Role Selection */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Personal User */}
          <button
            type="button"
            onClick={() => setRole('personal')}
            className={`p-6 rounded-xl border-2 transition ${
              role === 'personal'
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                role === 'personal' ? 'bg-primary-100' : 'bg-gray-100'
              }`}>
                <FiPhone className={`text-2xl ${role === 'personal' ? 'text-primary-600' : 'text-gray-600'}`} />
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                role === 'personal' ? 'border-primary-600 bg-primary-600' : 'border-gray-300'
              }`}>
                {role === 'personal' && <span className="text-white text-xs">✓</span>}
              </div>
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Personal Seller</h3>
            <p className="text-sm text-gray-600">Sell your used phone to vendors</p>
          </button>

          {/* Vendor */}
          <button
            type="button"
            onClick={() => setRole('vendor')}
            className={`p-6 rounded-xl border-2 transition ${
              role === 'vendor'
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                role === 'vendor' ? 'bg-primary-100' : 'bg-gray-100'
              }`}>
                <FiShoppingBag className={`text-2xl ${role === 'vendor' ? 'text-primary-600' : 'text-gray-600'}`} />
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                role === 'vendor' ? 'border-primary-600 bg-primary-600' : 'border-gray-300'
              }`}>
                {role === 'vendor' && <span className="text-white text-xs">✓</span>}
              </div>
            </div>
            <h3 className="font-bold text-gray-900 mb-1">Business Vendor</h3>
            <p className="text-sm text-gray-600">Buy phones for your business</p>
          </button>
        </div>

        {/* Signup Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Sign Up as {role === 'personal' ? 'Personal Seller' : 'Vendor'}
          </h2>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
              <FiAlertCircle className="mr-2" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Profile Picture Upload */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                Profile Picture (Optional)
              </label>
              <div className="flex items-center gap-4">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-20 h-20 rounded-full object-cover border-2 border-gray-300" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                    <FiUser className="text-3xl" />
                  </div>
                )}
                <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition">
                  <span className="text-gray-700 font-medium">Choose Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-sm text-gray-500 mt-2">Upload a profile picture or we'll generate one for you</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Name Field */}
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  {role === 'vendor' ? 'Business Name' : 'Full Name'}
                </label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder={role === 'vendor' ? 'Your Business Name' : 'John Doe'}
                    required
                  />
                </div>
              </div>

              {/* Email Field */}
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder="Min. 6 characters"
                    required
                    minLength="6"
                  />
                </div>
              </div>

              {/* Phone Field */}
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder="91234567"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Business Name (Only for Vendors) */}
            {role === 'vendor' && (
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Registered Business Name (Optional)
                </label>
                <div className="relative">
                  <FiShoppingBag className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder="ABC Tech Pte Ltd"
                  />
                </div>
              </div>
            )}

            {/* Sign Up Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          {/* Divider */}
<div className="flex items-center my-6">
  <div className="flex-1 border-t border-gray-300"></div>
  <span className="px-4 text-gray-500 text-sm">OR</span>
  <div className="flex-1 border-t border-gray-300"></div>
</div>

{/* Google Sign-In */}
<div className="mb-6">
  <GoogleLogin
    onSuccess={async (credentialResponse) => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/api/auth/google', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    credential: credentialResponse.credential,
    isSignup: true 
  })
});
        
        const data = await response.json();
        
if (data.success) {
  localStorage.setItem('token', data.data.token);
  if (data.data.user.role === 'admin') {
    window.location.href = '/admin/dashboard';
  } else {
    window.location.href = '/dashboard';
  }
} else {
          setError(data.message || 'Google sign-in failed');
        }
      } catch (error) {
        setError('Google sign-in failed. Please try again.');
      } finally {
        setLoading(false);
      }
    }}
    onError={() => {
      setError('Google sign-in failed. Please try again.');
    }}
    theme="outline"
    size="large"
    text="signup_with"
  />
</div>
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">
                Login here
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link to="/" className="text-gray-600 hover:text-gray-900">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;