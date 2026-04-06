import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiGrid, FiShoppingBag, FiDollarSign, FiPackage, 
  FiPlus, FiEye, FiEdit, FiTrash2, FiCheck, FiX 
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { listingsAPI, offersAPI } from '../api';
import Navbar from '../components/Navbar';

function Dashboard() {
  const [activeTab, setActiveTab] = useState('listings');
  const { user } = useAuth();
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offersReceived, setOffersReceived] = useState([]);
  const [offersMade, setOffersMade] = useState([]);
  const [orders] = useState([]);
  const [offersLoading, setOffersLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchMyListings();
      fetchOffersReceived();
      fetchOffersMade();
    }
  }, [user]);

  // Redirect admins to admin dashboard
  useEffect(() => {
    if (user && user.role === 'admin') {
      window.location.href = '/admin/dashboard';
    }
  }, [user]);

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      const response = await listingsAPI.getMyListings();
      setMyListings(response.data.data);
    } catch (error) {
      console.error('Error fetching my listings:', error);
      setMyListings([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOffersReceived = async () => {
    try {
      setOffersLoading(true);
      const response = await offersAPI.getReceived();
      setOffersReceived(response.data.data);
    } catch (error) {
      console.error('Error fetching offers received:', error);
      setOffersReceived([]);
    } finally {
      setOffersLoading(false);
    }
  };

  const fetchOffersMade = async () => {
    try {
      setOffersLoading(true);
      const response = await offersAPI.getMade();
      setOffersMade(response.data.data);
    } catch (error) {
      console.error('Error fetching offers made:', error);
      setOffersMade([]);
    } finally {
      setOffersLoading(false);
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  const handleAcceptOffer = async (offerId) => {
    try {
      await offersAPI.accept(offerId);
      alert('Offer accepted!');
      fetchOffersReceived();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to accept offer');
    }
  };

  const handleRejectOffer = async (offerId) => {
    try {
      await offersAPI.reject(offerId);
      alert('Offer rejected!');
      fetchOffersReceived();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to reject offer');
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await listingsAPI.delete(listingId);
        alert('Listing deleted successfully!');
        fetchMyListings();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete listing');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar currentPage="dashboard" />

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="text-center mb-6">
                <img 
                  src={user.profileImage} 
                  alt={user.name} 
                  className="w-24 h-24 rounded-full mx-auto mb-3"
                />
                <h2 className="font-bold text-xl text-gray-900">{user.name}</h2>
                <p className="text-gray-600 text-sm">{user.email}</p>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  user.role === 'vendor' 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'bg-green-100 text-green-700'
                }`}>
                  {user.role === 'vendor' ? 'Vendor Account' : 'Personal Account'}
                </span>
              </div>
              
              <Link
                to="/profile/edit"
                className="block w-full text-center bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition mb-6"
              >
                Edit Profile
              </Link>

              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('listings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                    activeTab === 'listings'
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FiGrid /> My Listings
                </button>
                <button
                  onClick={() => setActiveTab('offers-received')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                    activeTab === 'offers-received'
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FiDollarSign /> Offers Received
                  {offersReceived.length > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      {offersReceived.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('offers-made')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                    activeTab === 'offers-made'
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FiShoppingBag /> Offers Made
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                    activeTab === 'orders'
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FiPackage /> Orders
                </button>
              </nav>

              <Link
                to="/create-listing"
                className="mt-6 w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                <FiPlus /> Create Listing
              </Link>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">

            {/* My Listings Tab */}
            {activeTab === 'listings' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">My Listings</h2>
                  <Link
                    to="/create-listing"
                    className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition"
                  >
                    <FiPlus /> New Listing
                  </Link>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading your listings...</p>
                  </div>
                ) : myListings.length === 0 ? (
                  <div className="text-center py-16">
                    <FiGrid className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No listings yet</h3>
                    <p className="text-gray-600 mb-6">Create your first listing to start selling!</p>
                    <Link
                      to="/create-listing"
                      className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                    >
                      <FiPlus /> Create Listing
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myListings.map(listing => (
                      <div key={listing._id} className="border rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex gap-4">
                          <img
                            src={listing.images?.[0] || 'https://placehold.co/150x150?text=No+Image'}
                            alt={listing.title}
                            className="w-32 h-32 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-900">{listing.title}</h3>
                            <p className="text-2xl font-bold text-primary-600 mt-2">${listing.price}</p>
                            <div className="flex gap-2 mt-2">
                              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                {listing.condition}
                              </span>
                              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                                {listing.status || 'active'}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <FiEye /> {listing.views || 0} views
                              </span>
                              <span>Listed {new Date(listing.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Link
                              to={`/listing/${listing._id}`}
                              className="flex items-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                            >
                              <FiEye /> View
                            </Link>
                            <Link
  to={`/listing/edit/${listing._id}`}
  className="flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition"
>
  <FiEdit /> Edit
</Link>
                            <button 
                              onClick={() => handleDeleteListing(listing._id)}
                              className="flex items-center gap-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition"
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Offers Received Tab */}
            {activeTab === 'offers-received' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Offers Received</h2>

                {offersLoading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading offers...</p>
                  </div>
                ) : offersReceived.length === 0 ? (
                  <div className="text-center py-16">
                    <FiDollarSign className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No offers yet</h3>
                    <p className="text-gray-600">When buyers make offers, they'll appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {offersReceived.map(offer => (
                      <div key={offer._id} className="border rounded-lg p-4">
                        <div className="flex gap-4">
                          <Link to={`/listing/${offer.listing?._id}`} className="flex-shrink-0">
                            <img
                              src={offer.listing?.images?.[0] || 'https://placehold.co/80x80?text=No+Image'}
                              alt={offer.listing?.title}
                              className="w-20 h-20 object-cover rounded-lg hover:opacity-90 transition"
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <Link to={`/listing/${offer.listing?._id}`} className="hover:text-primary-600 transition">
                                  <h3 className="font-bold text-gray-900">{offer.listing?.title || 'Listing'}</h3>
                                </Link>
                                <p className="text-sm text-gray-600 mt-0.5">
                                  From: <span className="font-medium">{offer.buyer?.name}</span>
                                  <span className={`ml-2 px-2 py-0.5 rounded text-xs font-semibold ${
                                    offer.buyer?.role === 'vendor'
                                      ? 'bg-primary-100 text-primary-700'
                                      : 'bg-green-100 text-green-700'
                                  }`}>
                                    {offer.buyer?.role === 'vendor' ? 'Vendor' : 'Personal'}
                                  </span>
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0 ml-2">
                                <p className="text-sm text-gray-400 line-through">${offer.listing?.price}</p>
                                <p className="text-xl font-bold text-primary-600">${offer.offeredPrice}</p>
                              </div>
                            </div>
                            {offer.message && (
                              <div className="bg-gray-50 rounded-lg p-2 mb-2">
                                <p className="text-sm text-gray-700 italic">"{offer.message}"</p>
                              </div>
                            )}
                            {offer.status === 'pending' ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleAcceptOffer(offer._id)}
                                  className="flex-1 flex items-center justify-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 transition"
                                >
                                  <FiCheck /> Accept
                                </button>
                                <button
                                  onClick={() => handleRejectOffer(offer._id)}
                                  className="flex-1 flex items-center justify-center gap-1 bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700 transition"
                                >
                                  <FiX /> Reject
                                </button>
                              </div>
                            ) : (
                              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                offer.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {offer.status === 'accepted' ? '✓ Accepted' : '✗ Rejected'}
                              </span>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              Received {new Date(offer.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Offers Made Tab */}
            {activeTab === 'offers-made' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Offers Made</h2>

                {offersLoading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading offers...</p>
                  </div>
                ) : offersMade.length === 0 ? (
                  <div className="text-center py-16">
                    <FiShoppingBag className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No offers made</h3>
                    <p className="text-gray-600 mb-6">Browse the marketplace and make offers on listings.</p>
                    <Link
                      to="/marketplace"
                      className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                    >
                      Browse Marketplace
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {offersMade.map(offer => (
                      <div key={offer._id} className="border rounded-lg p-4">
                        <div className="flex gap-4">
                          <Link to={`/listing/${offer.listing?._id}`} className="flex-shrink-0">
                            <img
                              src={offer.listing?.images?.[0] || 'https://placehold.co/80x80?text=No+Image'}
                              alt={offer.listing?.title}
                              className="w-20 h-20 object-cover rounded-lg hover:opacity-90 transition"
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <Link to={`/listing/${offer.listing?._id}`} className="hover:text-primary-600 transition">
                                  <h3 className="font-bold text-gray-900">{offer.listing?.title || 'Listing'}</h3>
                                </Link>
                                <p className="text-sm text-gray-600 mt-0.5">
                                  Seller: <span className="font-medium">{offer.seller?.name}</span>
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0 ml-2">
                                <p className="text-sm text-gray-400 line-through">${offer.listing?.price}</p>
                                <p className="text-xl font-bold text-primary-600">${offer.offeredPrice}</p>
                              </div>
                            </div>
                            {offer.message && (
                              <div className="bg-gray-50 rounded-lg p-2 mb-2">
                                <p className="text-sm text-gray-700 italic">Your message: "{offer.message}"</p>
                              </div>
                            )}
                            <div className="flex items-center justify-between">
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                offer.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : offer.status === 'accepted'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {offer.status === 'pending' ? '⏳ Pending'
                                  : offer.status === 'accepted' ? '✓ Accepted'
                                  : '✗ Rejected'}
                              </span>
                              <p className="text-xs text-gray-500">
                                Sent {new Date(offer.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Orders</h2>

                {orders.length === 0 ? (
                  <div className="text-center py-16">
                    <FiPackage className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
                    <p className="text-gray-600">Your purchase history will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order._id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{order.listing}</h3>
                            <p className="text-sm text-gray-600">Order #{order.orderNumber}</p>
                            <p className="text-sm text-gray-600">
                              Seller: <span className="font-medium">{order.seller?.name}</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary-600">${order.finalPrice}</p>
                            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                              order.status === 'pending_payment' 
                                ? 'bg-yellow-100 text-yellow-700'
                                : order.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {order.status?.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500">
                          Ordered {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;