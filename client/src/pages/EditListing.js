import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiUpload, FiX, FiCheck } from 'react-icons/fi';
import { listingsAPI } from '../api';
import { uploadImage } from '../supabaseClient';

function EditListing() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get listing ID from URL
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    storage: '',
    color: '',
    condition: '',
    batteryHealth: '',
    price: '',
    title: '',
    description: '',
    hasWarranty: false,
    warrantyDuration: '',
    hasBox: false,
    hasCharger: false,
    hasEarphones: false,
    otherAccessories: ''
  });

  const [images, setImages] = useState([]); // For preview (URLs)
  const [selectedFiles, setSelectedFiles] = useState([]); // New files to upload
  const [existingImages, setExistingImages] = useState([]); // Already uploaded images
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');

  // =====================
  // Load existing listing data when page opens
  // =====================
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setFetchLoading(true);
        const response = await listingsAPI.getById(id);
        const listing = response.data.data;

        // Fill in the form with existing data
        setFormData({
          brand: listing.brand || '',
          model: listing.model || '',
          storage: listing.storage || '',
          color: listing.color || '',
          condition: listing.condition || '',
          batteryHealth: listing.batteryHealth || '',
          price: listing.price || '',
          title: listing.title || '',
          description: listing.description || '',
          hasWarranty: listing.warranty?.hasWarranty || false,
          warrantyDuration: listing.warranty?.duration || '',
          hasBox: listing.accessories?.hasBox || false,
          hasCharger: listing.accessories?.hasCharger || false,
          hasEarphones: listing.accessories?.hasEarphones || false,
          otherAccessories: listing.accessories?.other?.join(', ') || ''
        });

        // Load existing images
        setExistingImages(listing.images || []);
        setImages(listing.images || []);

      } catch (error) {
        console.error('Error fetching listing:', error);
        setError('Failed to load listing. Please try again.');
      } finally {
        setFetchLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const imageUrls = files.map(file => URL.createObjectURL(file));
    setImages([...images, ...imageUrls]);
    setSelectedFiles([...selectedFiles, ...files]);
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);

    // If it was an existing image, remove from existingImages too
    if (index < existingImages.length) {
      setExistingImages(existingImages.filter((_, i) => i !== index));
    } else {
      // It was a new file, remove from selectedFiles
      const newFileIndex = index - existingImages.length;
      setSelectedFiles(selectedFiles.filter((_, i) => i !== newFileIndex));
    }
  };

  const validateStep = (step) => {
    setError('');
    switch (step) {
      case 1:
        if (!formData.brand || !formData.model || !formData.storage || !formData.color) {
          setError('Please fill in all required fields');
          return false;
        }
        break;
      case 2:
        if (!formData.condition || !formData.batteryHealth || !formData.price) {
          setError('Please fill in all required fields');
          return false;
        }
        if (formData.batteryHealth < 1 || formData.batteryHealth > 100) {
          setError('Battery health must be between 1-100%');
          return false;
        }
        break;
      case 3:
        if (!formData.title || !formData.description) {
          setError('Please fill in all required fields');
          return false;
        }
        break;
      case 4:
        if (images.length === 0) {
          setError('Please upload at least one image');
          return false;
        }
        break;
      case 5:
        if (formData.hasWarranty && !formData.warrantyDuration) {
          setError('Please select warranty duration');
          return false;
        }
        break;
      default:
        return true;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setError('');
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Upload any NEW images to Supabase
      const newlyUploadedUrls = [];
      for (const file of selectedFiles) {
        const imageUrl = await uploadImage(file);
        newlyUploadedUrls.push(imageUrl);
      }

      // Combine kept existing images + newly uploaded images
      const allImageUrls = [...existingImages, ...newlyUploadedUrls];

      // Prepare updated listing data
      const listingData = {
        title: formData.title,
        description: formData.description,
        brand: formData.brand,
        model: formData.model,
        storage: formData.storage,
        color: formData.color,
        condition: formData.condition,
        price: parseInt(formData.price),
        batteryHealth: parseInt(formData.batteryHealth),
        images: allImageUrls,
        warranty: formData.hasWarranty
          ? { hasWarranty: true, duration: formData.warrantyDuration }
          : { hasWarranty: false },
        accessories: {
          hasBox: formData.hasBox,
          hasCharger: formData.hasCharger,
          hasEarphones: formData.hasEarphones,
          other: formData.otherAccessories
            ? formData.otherAccessories.split(',').map(item => item.trim())
            : []
        }
      };

      await listingsAPI.update(id, listingData);

      alert('Listing updated successfully!');
      navigate('/dashboard');

    } catch (error) {
      console.error('Error updating listing:', error);
      setError(error.message || 'Failed to update listing');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, title: 'Basic Info', description: 'Phone details' },
    { number: 2, title: 'Condition', description: 'Quality & price' },
    { number: 3, title: 'Description', description: 'Title & details' },
    { number: 4, title: 'Photos', description: 'Upload images' },
    { number: 5, title: 'Extras', description: 'Warranty & accessories' }
  ];

  // Show loading spinner while fetching listing
  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading listing...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/">
              <h1 className="text-2xl font-bold text-gray-900">ReCelluxe</h1>
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-700 hover:text-primary-600 font-medium transition"
            >
              Exit
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Edit Listing</h1>
          <p className="text-gray-600 mt-1">Update your listing details below</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition ${
                    currentStep > step.number
                      ? 'bg-green-500 text-white'
                      : currentStep === step.number
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {currentStep > step.number ? <FiCheck className="text-xl" /> : step.number}
                  </div>
                  <div className="text-center mt-2 hidden md:block">
                    <p className={`text-sm font-semibold ${
                      currentStep >= step.number ? 'text-gray-900' : 'text-gray-400'
                    }`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`h-1 flex-1 mx-2 transition ${
                    currentStep > step.number ? 'bg-green-500' : 'bg-gray-200'
                  }`} style={{ maxWidth: '80px' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Basic Information</h2>
                  <p className="text-gray-600">Update the basics about your phone</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Brand <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      required
                    >
                      <option value="">Select Brand</option>
                      <option value="Apple">Apple</option>
                      <option value="Samsung">Samsung</option>
                      <option value="Google">Google</option>
                      <option value="OnePlus">OnePlus</option>
                      <option value="Xiaomi">Xiaomi</option>
                      <option value="Oppo">Oppo</option>
                      <option value="Vivo">Vivo</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Model <span className="text-red-500">*</span>
                    </label>
                    {formData.brand ? (
                      <select
                        name="model"
                        value={formData.model}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                        required
                      >
                        <option value="">Select Model</option>
                        {formData.brand === 'Apple' && (
                          <>
                            <option value="iPhone 15 Pro Max">iPhone 15 Pro Max</option>
                            <option value="iPhone 15 Pro">iPhone 15 Pro</option>
                            <option value="iPhone 15 Plus">iPhone 15 Plus</option>
                            <option value="iPhone 15">iPhone 15</option>
                            <option value="iPhone 14 Pro Max">iPhone 14 Pro Max</option>
                            <option value="iPhone 14 Pro">iPhone 14 Pro</option>
                            <option value="iPhone 14 Plus">iPhone 14 Plus</option>
                            <option value="iPhone 14">iPhone 14</option>
                            <option value="iPhone 13 Pro Max">iPhone 13 Pro Max</option>
                            <option value="iPhone 13 Pro">iPhone 13 Pro</option>
                            <option value="iPhone 13">iPhone 13</option>
                            <option value="iPhone 12 Pro Max">iPhone 12 Pro Max</option>
                            <option value="iPhone 12 Pro">iPhone 12 Pro</option>
                            <option value="iPhone 12">iPhone 12</option>
                            <option value="iPhone SE (3rd gen)">iPhone SE (3rd gen)</option>
                          </>
                        )}
                        {formData.brand === 'Samsung' && (
                          <>
                            <option value="Galaxy S24 Ultra">Galaxy S24 Ultra</option>
                            <option value="Galaxy S24+">Galaxy S24+</option>
                            <option value="Galaxy S24">Galaxy S24</option>
                            <option value="Galaxy S23 Ultra">Galaxy S23 Ultra</option>
                            <option value="Galaxy S23+">Galaxy S23+</option>
                            <option value="Galaxy S23">Galaxy S23</option>
                            <option value="Galaxy S22 Ultra">Galaxy S22 Ultra</option>
                            <option value="Galaxy S22+">Galaxy S22+</option>
                            <option value="Galaxy S22">Galaxy S22</option>
                            <option value="Galaxy Z Fold 5">Galaxy Z Fold 5</option>
                            <option value="Galaxy Z Flip 5">Galaxy Z Flip 5</option>
                            <option value="Galaxy A54">Galaxy A54</option>
                            <option value="Galaxy A34">Galaxy A34</option>
                          </>
                        )}
                        {formData.brand === 'Google' && (
                          <>
                            <option value="Pixel 8 Pro">Pixel 8 Pro</option>
                            <option value="Pixel 8">Pixel 8</option>
                            <option value="Pixel 7 Pro">Pixel 7 Pro</option>
                            <option value="Pixel 7">Pixel 7</option>
                            <option value="Pixel 7a">Pixel 7a</option>
                            <option value="Pixel 6 Pro">Pixel 6 Pro</option>
                            <option value="Pixel 6">Pixel 6</option>
                            <option value="Pixel 6a">Pixel 6a</option>
                          </>
                        )}
                        {formData.brand === 'OnePlus' && (
                          <>
                            <option value="OnePlus 12">OnePlus 12</option>
                            <option value="OnePlus 11">OnePlus 11</option>
                            <option value="OnePlus 10 Pro">OnePlus 10 Pro</option>
                            <option value="OnePlus 10T">OnePlus 10T</option>
                            <option value="OnePlus Nord 3">OnePlus Nord 3</option>
                            <option value="OnePlus Nord CE 3">OnePlus Nord CE 3</option>
                          </>
                        )}
                        {formData.brand === 'Xiaomi' && (
                          <>
                            <option value="Xiaomi 14 Pro">Xiaomi 14 Pro</option>
                            <option value="Xiaomi 14">Xiaomi 14</option>
                            <option value="Xiaomi 13 Pro">Xiaomi 13 Pro</option>
                            <option value="Xiaomi 13">Xiaomi 13</option>
                            <option value="Redmi Note 13 Pro">Redmi Note 13 Pro</option>
                            <option value="Redmi Note 13">Redmi Note 13</option>
                          </>
                        )}
                        {formData.brand === 'Oppo' && (
                          <>
                            <option value="Find X6 Pro">Find X6 Pro</option>
                            <option value="Find X6">Find X6</option>
                            <option value="Reno 11 Pro">Reno 11 Pro</option>
                            <option value="Reno 11">Reno 11</option>
                            <option value="A98">A98</option>
                          </>
                        )}
                        {formData.brand === 'Vivo' && (
                          <>
                            <option value="X100 Pro">X100 Pro</option>
                            <option value="X100">X100</option>
                            <option value="V29 Pro">V29 Pro</option>
                            <option value="V29">V29</option>
                            <option value="Y100">Y100</option>
                          </>
                        )}
                        {formData.brand === 'Other' && (
                          <option value="Other">Other (Specify in description)</option>
                        )}
                      </select>
                    ) : (
                      <div className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500">
                        Please select a brand first
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Storage <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="storage"
                      value={formData.storage}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      required
                    >
                      <option value="">Select Storage</option>
                      <option value="64GB">64GB</option>
                      <option value="128GB">128GB</option>
                      <option value="256GB">256GB</option>
                      <option value="512GB">512GB</option>
                      <option value="1TB">1TB</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Color <span className="text-red-500">*</span>
                    </label>
                    {formData.brand ? (
                      <select
                        name="color"
                        value={formData.color}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                        required
                      >
                        <option value="">Select Color</option>
                        {formData.brand === 'Apple' && (
                          <>
                            <option value="Natural Titanium">Natural Titanium</option>
                            <option value="Blue Titanium">Blue Titanium</option>
                            <option value="White Titanium">White Titanium</option>
                            <option value="Black Titanium">Black Titanium</option>
                            <option value="Deep Purple">Deep Purple</option>
                            <option value="Gold">Gold</option>
                            <option value="Silver">Silver</option>
                            <option value="Space Black">Space Black</option>
                            <option value="Midnight">Midnight</option>
                            <option value="Starlight">Starlight</option>
                            <option value="Blue">Blue</option>
                            <option value="Pink">Pink</option>
                            <option value="Green">Green</option>
                            <option value="Yellow">Yellow</option>
                            <option value="Red">Red (PRODUCT RED)</option>
                          </>
                        )}
                        {formData.brand === 'Samsung' && (
                          <>
                            <option value="Phantom Black">Phantom Black</option>
                            <option value="Phantom Silver">Phantom Silver</option>
                            <option value="Phantom Violet">Phantom Violet</option>
                            <option value="Phantom Pink">Phantom Pink</option>
                            <option value="Green">Green</option>
                            <option value="Lavender">Lavender</option>
                            <option value="Cream">Cream</option>
                            <option value="Graphite">Graphite</option>
                            <option value="Sky Blue">Sky Blue</option>
                            <option value="Lime">Lime</option>
                          </>
                        )}
                        {formData.brand === 'Google' && (
                          <>
                            <option value="Obsidian">Obsidian</option>
                            <option value="Porcelain">Porcelain</option>
                            <option value="Bay">Bay</option>
                            <option value="Hazel">Hazel</option>
                            <option value="Snow">Snow</option>
                            <option value="Lemongrass">Lemongrass</option>
                            <option value="Coral">Coral</option>
                            <option value="Stormy Black">Stormy Black</option>
                          </>
                        )}
                        {(formData.brand === 'OnePlus' || formData.brand === 'Xiaomi' ||
                          formData.brand === 'Oppo' || formData.brand === 'Vivo' ||
                          formData.brand === 'Other') && (
                          <>
                            <option value="Black">Black</option>
                            <option value="White">White</option>
                            <option value="Green">Green</option>
                            <option value="Blue">Blue</option>
                            <option value="Silver">Silver</option>
                            <option value="Gold">Gold</option>
                            <option value="Purple">Purple</option>
                            <option value="Red">Red</option>
                            <option value="Gray">Gray</option>
                          </>
                        )}
                      </select>
                    ) : (
                      <div className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500">
                        Please select a brand first
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Condition & Price */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Condition & Price</h2>
                  <p className="text-gray-600">Update the phone's condition and price</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Condition <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="condition"
                      value={formData.condition}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      required
                    >
                      <option value="">Select Condition</option>
                      <option value="Flawless">Flawless - Perfect condition</option>
                      <option value="Good">Good - Minor wear</option>
                      <option value="Fair">Fair - Visible wear</option>
                      <option value="Poor">Poor - Heavy wear</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Battery Health (%) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="batteryHealth"
                      value={formData.batteryHealth}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      placeholder="e.g., 95"
                      min="1"
                      max="100"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">Check in Settings → Battery</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-medium mb-2">
                      Asking Price ($) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-2xl font-bold"
                      placeholder="850"
                      min="1"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">This is your starting price. Buyers can make offers.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Title & Description */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Title & Description</h2>
                  <p className="text-gray-600">Update your listing description</p>
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Listing Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder="e.g., iPhone 14 Pro Max 256GB - Like New Condition"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">{formData.title.length}/100 characters</p>
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    placeholder="Describe your phone's condition, usage history, any scratches or issues, etc."
                    rows="6"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">{formData.description.length} characters</p>
                </div>
              </div>
            )}

            {/* Step 4: Photos */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Photos</h2>
                  <p className="text-gray-600">Keep existing photos or upload new ones (1-5 images)</p>
                </div>

                {/* Upload Area */}
                <label className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl cursor-pointer transition ${
                  images.length >= 5
                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
                    : 'border-primary-300 bg-primary-50 hover:bg-primary-100'
                }`}>
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <FiUpload className="text-5xl text-primary-600 mb-3" />
                    <p className="text-lg font-medium text-gray-700 mb-1">
                      {images.length === 0 ? 'Click to upload photos' : `${images.length}/5 photos`}
                    </p>
                    <p className="text-sm text-gray-500">PNG, JPG up to 10MB each</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={images.length >= 5}
                  />
                </label>

                {/* Image Previews */}
                {images.length > 0 && (
                  <div>
                    <p className="font-medium text-gray-700 mb-3">Current Photos:</p>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      {images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={image}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                          >
                            <FiX className="text-sm" />
                          </button>
                          {index === 0 && (
                            <span className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                              Main
                            </span>
                          )}
                          {index < existingImages.length && (
                            <span className="absolute bottom-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                              Saved
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Warranty & Accessories */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Final Details</h2>
                  <p className="text-gray-600">Warranty and included accessories</p>
                </div>

                {/* Warranty */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Warranty</h3>

                  <div className="flex items-center mb-4">
                    <input
                      type="checkbox"
                      name="hasWarranty"
                      checked={formData.hasWarranty}
                      onChange={handleChange}
                      className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <label className="ml-3 text-gray-700 font-medium">
                      I'm offering a warranty with this phone
                    </label>
                  </div>

                  {formData.hasWarranty && (
                    <div className="ml-8">
                      <label className="block text-gray-700 font-medium mb-2">
                        Warranty Duration <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="warrantyDuration"
                        value={formData.warrantyDuration}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                        required={formData.hasWarranty}
                      >
                        <option value="">Select Duration</option>
                        <option value="7 days">7 days</option>
                        <option value="30 days">30 days</option>
                        <option value="90 days">90 days</option>
                        <option value="1 year">1 year</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Accessories */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Included Accessories</h3>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasBox"
                        checked={formData.hasBox}
                        onChange={handleChange}
                        className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <label className="ml-3 text-gray-700">Original Box</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasCharger"
                        checked={formData.hasCharger}
                        onChange={handleChange}
                        className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <label className="ml-3 text-gray-700">Charger</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasEarphones"
                        checked={formData.hasEarphones}
                        onChange={handleChange}
                        className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <label className="ml-3 text-gray-700">Earphones</label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-medium mb-2">
                      Other Accessories (Optional)
                    </label>
                    <input
                      type="text"
                      name="otherAccessories"
                      value={formData.otherAccessories}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      placeholder="e.g., Screen protector, Phone case"
                    />
                    <p className="text-sm text-gray-500 mt-1">Separate multiple items with commas</p>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <h3 className="font-bold text-green-900 mb-3">📋 Updated Listing Summary</h3>
                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-green-700">Phone:</span>
                      <span className="ml-2 font-medium text-green-900">{formData.brand} {formData.model}</span>
                    </div>
                    <div>
                      <span className="text-green-700">Storage:</span>
                      <span className="ml-2 font-medium text-green-900">{formData.storage}</span>
                    </div>
                    <div>
                      <span className="text-green-700">Condition:</span>
                      <span className="ml-2 font-medium text-green-900">{formData.condition}</span>
                    </div>
                    <div>
                      <span className="text-green-700">Price:</span>
                      <span className="ml-2 font-medium text-green-900">${formData.price}</span>
                    </div>
                    <div>
                      <span className="text-green-700">Photos:</span>
                      <span className="ml-2 font-medium text-green-900">{images.length} photos</span>
                    </div>
                    <div>
                      <span className="text-green-700">Warranty:</span>
                      <span className="ml-2 font-medium text-green-900">
                        {formData.hasWarranty ? formData.warrantyDuration : 'No'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8 pt-6 border-t">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  <FiArrowLeft /> Previous
                </button>
              )}

              {currentStep < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-1 flex items-center justify-center gap-2 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  Next <FiArrowRight />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : (
                    <>
                      <FiCheck /> Save Changes
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Help Text */}
        <div className="text-center mt-6 text-sm text-gray-500">
          Step {currentStep} of {totalSteps} • All fields marked with <span className="text-red-500">*</span> are required
        </div>
      </div>
    </div>
  );
}

export default EditListing;