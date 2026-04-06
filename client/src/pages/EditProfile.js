import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiPhone, FiMail, FiCamera, FiSave, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { uploadImage } from '../supabaseClient';
import Navbar from '../components/Navbar';

function EditProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    businessName: user?.businessName || ''
  });
  
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(user?.profileImage || null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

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
  setLoading(true);
  setError('');
  setSuccess('');

  try {
    let profileImageUrl = user?.profileImage;

    // Upload new image if selected
    if (profileImage) {
      console.log('Uploading new image...');
      profileImageUrl = await uploadImage(profileImage);
      console.log('Image uploaded:', profileImageUrl);
    }

    const updateData = {
      ...formData,
      profileImage: profileImageUrl
    };

    console.log('Update data being sent:', updateData);

    // Call backend API to update profile
    const response = await fetch('http://localhost:5000/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(updateData)
    });

    console.log('Response status:', response.status); // ADD THIS
    const data = await response.json();
    console.log('Backend response:', data); // ADD THIS

if (data.success) {
  setSuccess('Profile updated successfully!');
  setTimeout(() => {
    // Clear cache and hard reload
    window.location.href = '/dashboard?t=' + Date.now();
  }, 1000);

} else {
  setError(data.message || 'Failed to update profile');
  console.log('Failed:', data);
}
} catch (error) {
  console.error('Update profile error:', error);
  setError('Failed to update profile. Please try again.');
} finally {
  setLoading(false);
}
};

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentPage="dashboard" />

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <FiArrowLeft /> Back to Dashboard
        </button>

        <div className="bg-white rounded-xl shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Profile</h1>
          <p className="text-gray-600 mb-8">Update your profile information</p>

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
              {success}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Profile Picture */}
            <div className="mb-8 text-center">
              <label className="block text-gray-700 font-medium mb-4">Profile Picture</label>
              <div className="flex flex-col items-center gap-4">
                <img
                  src={imagePreview}
                  alt={user.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                />
                <label className="cursor-pointer bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition flex items-center gap-2">
                  <FiCamera /> Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Name */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                {user.role === 'vendor' ? 'Business Name' : 'Full Name'}
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  required
                />
              </div>
            </div>

            {/* Email (Read-only) */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="email"
                  value={user.email}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                  disabled
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            {/* Phone */}
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            </div>

            {/* Business Name (Vendors only) */}
            {user.role === 'vendor' && (
              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">
                  Registered Business Name
                </label>
                <input
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            )}

            {/* Save Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <FiSave />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProfile;