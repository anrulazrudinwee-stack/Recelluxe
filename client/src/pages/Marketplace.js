import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiPhone, FiHeart, FiEye, FiShoppingBag } from 'react-icons/fi';
import { listingsAPI } from '../api';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

function Marketplace() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBrand, setFilterBrand] = useState('all');
  const [filterCondition, setFilterCondition] = useState('all');
  const { user } = useAuth();

  // Fetch real listing api calls
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, [user]);

const fetchListings = async () => {
  try {
    setLoading(true);
    // Send user role as query parameter for backend filtering
    const params = user ? { userRole: user.role } : {};
    
    console.log('User role:', user?.role);
    console.log('Params:', params);
    
    const response = await listingsAPI.getAll(params);
    
    console.log('Listings received:', response.data.data.length);
    setListings(response.data.data);
  } catch (error) {
    console.error('Error fetching listings:', error);
    setListings([]);
  } finally {
    setLoading(false);
  }
};

  // Filter listings (backend already filters by role)
  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = filterBrand === 'all' || listing.brand === filterBrand;
    const matchesCondition = filterCondition === 'all' || listing.condition === filterCondition;
    
    return matchesSearch && matchesBrand && matchesCondition;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar currentPage="marketplace" />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">Browse Phones</h1>
          <p className="text-primary-100 text-lg">Find your perfect phone from trusted sellers</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white shadow-sm border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="grid md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by brand, model, or title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            {/* Brand Filter */}
            <div>
              <select
                value={filterBrand}
                onChange={(e) => setFilterBrand(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="all">All Brands</option>
                <option value="Apple">Apple</option>
                <option value="Samsung">Samsung</option>
                <option value="Google">Google</option>
                <option value="OnePlus">OnePlus</option>
              </select>
            </div>

            {/* Condition Filter */}
            <div>
              <select
                value={filterCondition}
                onChange={(e) => setFilterCondition(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="all">All Conditions</option>
                <option value="Flawless">Flawless</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            <span className="font-semibold text-gray-900">{filteredListings.length}</span> phones found
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <p className="text-gray-500">Loading listings...</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="text-center py-16">
            <FiPhone className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No phones found</h3>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(listing => (
              <Link
                key={listing._id}
                to={`/listing/${listing._id}`}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden group"
              >
                {/* Image */}
                <div className="relative h-64 bg-gray-100 overflow-hidden">
                  <img
                    src={listing.images?.[0] || 'https://placehold.co/400x300?text=No+Image'}
                    alt={listing.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                  {/* Seller Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      listing.sellerRole === 'vendor' 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {listing.sellerRole === 'vendor' ? <><FiShoppingBag className="inline mr-1" />Vendor</> : 'Personal'}
                    </span>
                  </div>
                  {/* Stats */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-sm">
                    <span className="bg-black bg-opacity-50 px-2 py-1 rounded flex items-center">
                      <FiEye className="mr-1" /> {listing.views || 0}
                    </span>
                    <span className="bg-black bg-opacity-50 px-2 py-1 rounded flex items-center">
                      <FiHeart className="mr-1" /> {listing.favoriteCount || 0}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                    {listing.title}
                  </h3>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                      {listing.storage}
                    </span>
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                      {listing.color}
                    </span>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                      {listing.condition}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-600">Battery: {listing.batteryHealth}%</span>
                    <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          listing.batteryHealth >= 90 ? 'bg-green-500' : 
                          listing.batteryHealth >= 80 ? 'bg-yellow-500' : 
                          'bg-red-500'
                        }`}
                        style={{ width: `${listing.batteryHealth}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-2xl font-bold text-primary-600">
                      ${listing.price}
                    </span>
                    <span className="text-sm text-gray-500">
                      by {listing.seller?.name || 'Seller'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Marketplace;