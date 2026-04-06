import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { 
  FiArrowLeft, FiHeart, FiShare2, FiPackage, FiBatteryCharging, 
  FiShield, FiBox, FiClock, FiEye, FiBarChart2, FiMessageSquare
} from 'react-icons/fi';
import { listingsAPI, offersAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Save state
  const [isSaved, setIsSaved] = useState(false);
  const [saveCount, setSaveCount] = useState(0);
  const [savingToggle, setSavingToggle] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const response = await listingsAPI.getById(id);
        const data = response.data.data;
        setListing(data);
        setSaveCount(data.favoriteCount || 0);

        // Check if current user already saved this listing
        if (user) {
          const userId = user._id || user.id;
          const alreadySaved = data.savedBy?.some(
            savedId => savedId.toString() === userId?.toString()
          );
          setIsSaved(!!alreadySaved);
        }
      } catch (error) {
        console.error('Error fetching listing:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id, user]);

  // Track view — fires once after listing loads, only if viewer is not the owner
  useEffect(() => {
    if (!listing) return;
    const userId = user?._id || user?.id;
    const isOwner = userId && listing.seller?._id?.toString() === userId?.toString();
    if (!isOwner) {
      listingsAPI.incrementView(id).catch(() => {}); // silent fail — not critical
    }
  }, [listing]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Listing not found</div>
      </div>
    );
  }

  // Ownership check — MongoDB _id vs auth context id
  const userId = user?._id || user?.id;
  const isOwner = !!(userId && listing.seller?._id?.toString() === userId?.toString());

  const handleSubmitOffer = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to make an offer');
      return;
    }
    try {
      setSubmitting(true);
      await offersAPI.create({
        listingId: id,
        offeredPrice: parseInt(offerAmount),
        message: offerMessage
      });
      alert('Offer submitted successfully!');
      setShowOfferForm(false);
      setOfferAmount('');
      setOfferMessage('');
    } catch (error) {
      console.error('Error submitting offer:', error);
      alert(error.response?.data?.message || 'Failed to submit offer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSave = async () => {
    if (!user) {
      alert('Please login to save listings');
      return;
    }
    try {
      setSavingToggle(true);
      const response = await listingsAPI.toggleSave(id);
      setIsSaved(response.data.isSaved);
      setSaveCount(response.data.favoriteCount);
    } catch (error) {
      console.error('Error toggling save:', error);
      alert(error.response?.data?.message || 'Failed to save listing. Make sure you are logged in.');
    } finally {
      setSavingToggle(false);
    }
  };

  const timeAgo = (date) => {
    const days = Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentPage="marketplace" />

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center space-x-2 text-sm">
            <Link to="/" className="text-gray-600 hover:text-primary-600">Home</Link>
            <span className="text-gray-400">/</span>
            <Link to="/marketplace" className="text-gray-600 hover:text-primary-600">Marketplace</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 font-medium">{listing.brand} {listing.model}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            <Link 
              to="/marketplace" 
              className="inline-flex items-center text-gray-600 hover:text-gray-900 font-medium"
            >
              <FiArrowLeft className="mr-2" /> Back to Marketplace
            </Link>

            {/* Image Gallery */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="aspect-w-16 aspect-h-12 bg-gray-100">
                <img
                  src={listing.images[selectedImage]}
                  alt={listing.title}
                  className="w-full h-96 object-cover"
                />
              </div>
              <div className="p-4 flex gap-3">
                {listing.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      selectedImage === index ? 'border-primary-600' : 'border-gray-200'
                    }`}
                  >
                    <img src={image} alt={`View ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {listing.brand}
                    </span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                      {listing.storage}
                    </span>
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                      {listing.color}
                    </span>
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                      {listing.condition}
                    </span>
                  </div>
                </div>

                {/* Save button — only shown to non-owners */}
                <div className="flex gap-2">
                  {!isOwner && (
                    <button
                      onClick={handleToggleSave}
                      disabled={savingToggle}
                      title={isSaved ? 'Remove from saved' : 'Save this listing'}
                      className={`p-3 rounded-lg border transition flex items-center gap-1 ${
                        isSaved
                          ? 'border-red-300 bg-red-50 text-red-500 hover:bg-red-100'
                          : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <FiHeart className={`text-xl ${isSaved ? 'text-red-500' : 'text-gray-600'}`} />
                      {saveCount > 0 && (
                        <span className="text-sm font-medium">{saveCount}</span>
                      )}
                    </button>
                  )}
                  <button className="p-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition">
                    <FiShare2 className="text-xl text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <FiBatteryCharging className="text-green-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Battery Health</p>
                    <p className="font-bold text-gray-900">{listing.batteryHealth}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <FiPackage className="text-blue-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Storage</p>
                    <p className="font-bold text-gray-900">{listing.storage}</p>
                  </div>
                </div>
              </div>

              {listing.description && (
                <div className="mb-6">
                  <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{listing.description}</p>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                    <FiShield className="mr-2 text-primary-600" /> Warranty
                  </h3>
                  {listing.warranty.hasWarranty ? (
                    <p className="text-green-700 font-medium">{listing.warranty.duration} seller warranty</p>
                  ) : (
                    <p className="text-gray-600">No warranty</p>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                    <FiBox className="mr-2 text-primary-600" /> Included Accessories
                  </h3>
                  <ul className="space-y-1">
                    {listing.accessories.hasBox && <li className="text-sm text-gray-700">✓ Original Box</li>}
                    {listing.accessories.hasCharger && <li className="text-sm text-gray-700">✓ Charger</li>}
                    {listing.accessories.hasEarphones && <li className="text-sm text-gray-700">✓ Earphones</li>}
                    {listing.accessories.other.map((item, index) => (
                      <li key={index} className="text-sm text-gray-700">✓ {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">

              {/* Price Card */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-1">Asking Price</p>
                  <p className="text-4xl font-bold text-primary-600">${listing.price}</p>
                </div>

                {/*
                  3 states:
                  1. isOwner       → Option C insights panel
                  2. logged in, not owner → Make Offer + Contact Seller
                  3. not logged in → prompt to login
                */}
                {isOwner ? (
                  /* ── OPTION C: Owner Listing Insights ── */
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <FiBarChart2 className="text-blue-600 text-lg" />
                      <p className="text-blue-800 font-bold text-base">Listing Insights</p>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                      {/* Views */}
                      <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                        <FiEye className="text-blue-500 text-lg mx-auto mb-1" />
                        <p className="text-2xl font-bold text-gray-900">{listing.views || 0}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Views</p>
                      </div>

                      {/* Saves */}
                      <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                        <FiHeart className="text-red-400 text-lg mx-auto mb-1" />
                        <p className="text-2xl font-bold text-gray-900">{saveCount}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Saves</p>
                      </div>

                      {/* Offers — uses the virtual offerCount if populated, fallback 0 */}
                      <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                        <FiMessageSquare className="text-green-500 text-lg mx-auto mb-1" />
                        <p className="text-2xl font-bold text-gray-900">{listing.offerCount || 0}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Offers</p>
                      </div>
                    </div>

                    {/* Dashboard CTA */}
                    <Link
                      to="/dashboard"
                      className="block w-full text-center bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
                    >
                      Manage in Dashboard →
                    </Link>
                  </div>

                ) : user ? (
                  /* ── Logged in, not owner ── */
                  <>
                    {!showOfferForm ? (
                      <button
                        onClick={() => setShowOfferForm(true)}
                        className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition mb-3"
                      >
                        Make an Offer
                      </button>
                    ) : (
                      <form onSubmit={handleSubmitOffer} className="mb-4">
                        <div className="mb-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Your Offer ($)
                          </label>
                          <input
                            type="number"
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            placeholder="Enter amount"
                            required
                            min="1"
                          />
                        </div>
                        <div className="mb-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Message (Optional)
                          </label>
                          <textarea
                            value={offerMessage}
                            onChange={(e) => setOfferMessage(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            placeholder="Add a message..."
                            rows="3"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 bg-primary-600 text-white py-2 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {submitting ? 'Submitting...' : 'Submit Offer'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowOfferForm(false)}
                            className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    <button className="block w-full text-center border-2 border-primary-600 text-primary-600 py-3 rounded-lg font-semibold hover:bg-primary-50 transition">
                      Contact Seller
                    </button>
                  </>

                ) : (
                  /* ── Not logged in ── */
                  <Link
                    to="/login"
                    className="block w-full text-center bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                  >
                    Login to Make an Offer
                  </Link>
                )}

                <div className="flex items-center gap-4 mt-6 pt-6 border-t text-sm text-gray-600">
                  <span className="flex items-center"><FiClock className="mr-1" /> {timeAgo(listing.createdAt)}</span>
                  <span className="flex items-center"><FiEye className="mr-1" /> {listing.views || 0} views</span>
                </div>
              </div>

              {/* Seller Info Card — hidden when viewing your own listing */}
              {!isOwner && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Seller Information</h3>
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={listing.seller.profileImage}
                      alt={listing.seller.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-bold text-gray-900">{listing.seller.name}</p>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          listing.seller.role === 'vendor' 
                            ? 'bg-primary-100 text-primary-700' 
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {listing.seller.role === 'vendor' ? 'Vendor' : 'Personal Seller'}
                        </span>
                        <span className="text-sm text-gray-600">⭐ {listing.seller.rating}</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/login"
                    className="block w-full text-center bg-gray-100 text-gray-900 py-2 rounded-lg font-medium hover:bg-gray-200 transition"
                  >
                    View Profile
                  </Link>
                </div>
              )}

              {/* Trust & Safety */}
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                  <FiShield className="mr-2 text-blue-600" /> Safe Trading Tips
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>✓ Inspect the phone before payment</li>
                  <li>✓ Meet in safe, public locations</li>
                  <li>✓ Verify battery health & functionality</li>
                  <li>✓ Get a receipt for your purchase</li>
                </ul>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;