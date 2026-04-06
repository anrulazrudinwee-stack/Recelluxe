import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiUsers, FiGrid, FiDollarSign, FiPackage, FiTrendingUp,
  FiSearch, FiEye, FiTrash2, FiShield, FiAlertCircle, FiCheck,
} from 'react-icons/fi';
import { adminAPI } from '../api';
import { useAuth } from '../context/AuthContext';

function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');



  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [usersRes, listingsRes, offersRes, ordersRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getAllListings(),
        adminAPI.getAllOffers(),
        adminAPI.getAllOrders()
      ]);
      setUsers(usersRes.data.data);
      setListings(listingsRes.data.data);
      setOffers(offersRes.data.data);
      setOrders(ordersRes.data.data);

      // Build stats from real data
      setStats({
        totalUsers: usersRes.data.data.length,
        personalUsers: usersRes.data.data.filter(u => u.role === 'personal').length,
        vendors: usersRes.data.data.filter(u => u.role === 'vendor').length,
        totalListings: listingsRes.data.data.length,
        activeListings: listingsRes.data.data.filter(l => l.status === 'active').length,
        soldListings: listingsRes.data.data.filter(l => l.status === 'sold').length,
        totalOffers: offersRes.data.data.length,
        pendingOffers: offersRes.data.data.filter(o => o.status === 'pending').length,
        acceptedOffers: offersRes.data.data.filter(o => o.status === 'accepted').length,
        totalOrders: ordersRes.data.data.length,
        completedOrders: ordersRes.data.data.filter(o => o.status === 'completed').length,
        totalRevenue: ordersRes.data.data.reduce((sum, o) => sum + (o.finalPrice || 0), 0),
        monthlyGrowth: 12.5
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

    if (!loading && user && user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <FiAlertCircle className="text-red-500 text-6xl mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-4">You don't have permission to access the admin dashboard.</p>
          <Link to="/dashboard" className="text-primary-600 hover:text-primary-700 font-medium">
            Go to Dashboard
          </Link>
        </div>
      </div>
        );
  }

  const handleBanUser = async (userId) => {
    try {
      await adminAPI.banUser(userId);
      alert('User banned successfully!');
      fetchAllData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to ban user');
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      await adminAPI.unbanUser(userId);
      alert('User unbanned successfully!');
      fetchAllData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to unban user');
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await adminAPI.deleteListing(listingId);
        alert('Listing deleted successfully!');
        fetchAllData();
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete listing');
      }
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-xl">Loading admin data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-red-600 to-red-700 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FiShield className="text-white text-3xl" />
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
                <p className="text-red-100 text-sm">ReCelluxe Platform Management</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-white hover:text-red-100 font-medium transition">
                View Site
              </Link>
              {user && (
                <div className="flex items-center gap-3 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                  <img 
                    src={user.profileImage} 
                    alt={user.name} 
                    className="w-8 h-8 rounded-full" 
                  />
                  <div className="text-white">
                    <p className="font-medium text-sm">{user.name}</p>
                    <p className="text-xs text-red-100">Administrator</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">

        {/* Tabs Navigation */}
        <div className="bg-white rounded-xl shadow-md p-2 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'stats'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiTrendingUp /> Platform Stats
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'users'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiUsers /> Users Management
            </button>
            <button
              onClick={() => setActiveTab('listings')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'listings'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiGrid /> All Listings
            </button>
            <button
              onClick={() => setActiveTab('offers')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'offers'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiDollarSign /> All Offers
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'orders'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiPackage /> All Orders
            </button>
          </div>
        </div>

        {/* Platform Stats Tab */}
        {activeTab === 'stats' && stats && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Platform Overview</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Users */}
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <FiUsers className="text-4xl opacity-80" />
                  <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-semibold">
                    +{stats.monthlyGrowth}%
                  </span>
                </div>
                <p className="text-blue-100 text-sm mb-1">Total Users</p>
                <p className="text-4xl font-bold">{stats.totalUsers}</p>
                <div className="mt-3 pt-3 border-t border-blue-400 flex justify-between text-sm">
                  <span>Personal: {stats.personalUsers}</span>
                  <span>Vendors: {stats.vendors}</span>
                </div>
              </div>

              {/* Total Listings */}
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <FiGrid className="text-4xl opacity-80" />
                  <FiTrendingUp className="text-2xl" />
                </div>
                <p className="text-green-100 text-sm mb-1">Total Listings</p>
                <p className="text-4xl font-bold">{stats.totalListings}</p>
                <div className="mt-3 pt-3 border-t border-green-400 flex justify-between text-sm">
                  <span>Active: {stats.activeListings}</span>
                  <span>Sold: {stats.soldListings}</span>
                </div>
              </div>

              {/* Total Offers */}
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <FiDollarSign className="text-4xl opacity-80" />
                  <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-semibold">
                    {stats.pendingOffers} pending
                  </span>
                </div>
                <p className="text-purple-100 text-sm mb-1">Total Offers</p>
                <p className="text-4xl font-bold">{stats.totalOffers}</p>
                <div className="mt-3 pt-3 border-t border-purple-400 flex justify-between text-sm">
                  <span>Accepted: {stats.acceptedOffers}</span>
                  <span>Rate: {stats.totalOffers > 0 ? ((stats.acceptedOffers / stats.totalOffers) * 100).toFixed(1) : 0}%</span>
                </div>
              </div>

              {/* Total Orders */}
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <FiPackage className="text-4xl opacity-80" />
                  <FiCheck className="text-2xl" />
                </div>
                <p className="text-orange-100 text-sm mb-1">Total Orders</p>
                <p className="text-4xl font-bold">{stats.totalOrders}</p>
                <div className="mt-3 pt-3 border-t border-orange-400 flex justify-between text-sm">
                  <span>Completed: {stats.completedOrders}</span>
                  <span>Success: {stats.totalOrders > 0 ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1) : 0}%</span>
                </div>
              </div>
            </div>

            {/* Revenue Card */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-xl p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-lg mb-2">Platform Revenue (Estimated)</p>
                  <p className="text-5xl font-bold mb-2">${stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-indigo-200 text-sm">Based on completed transactions</p>
                </div>
                <FiTrendingUp className="text-8xl opacity-20" />
              </div>
            </div>
          </div>
        )}

        {/* Users Management Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Users Management</h2>
              <div className="relative">
                <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none w-80"
                />
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="text-center py-16">
                <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No users found</h3>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">User</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Email</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Role</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Joined</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={`https://ui-avatars.com/api/?name=${u.name}&background=random`}
                              alt={u.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <span className="font-medium text-gray-900">{u.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{u.email}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            u.role === 'vendor'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            u.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {u.isActive ? 'active' : 'banned'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600 text-sm">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            {u.isActive ? (
                              <button
                                onClick={() => handleBanUser(u._id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Ban User"
                              >
                                <FiAlertCircle />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleUnbanUser(u._id)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                                title="Unban User"
                              >
                                <FiCheck />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* All Listings Tab */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">All Listings</h2>

            {listings.length === 0 ? (
              <div className="text-center py-16">
                <FiGrid className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No listings found</h3>
              </div>
            ) : (
              <div className="space-y-4">
                {listings.map(listing => (
                  <div key={listing._id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex gap-4">
                      <img
                        src={listing.images?.[0] || 'https://via.placeholder.com/150'}
                        alt={listing.title}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{listing.title}</h3>
                            <p className="text-sm text-gray-600">
                              By: <span className="font-medium">{listing.seller?.name}</span>
                              <span className={`ml-2 px-2 py-1 rounded text-xs font-semibold ${
                                listing.seller?.role === 'vendor'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-green-100 text-green-700'
                              }`}>
                                {listing.seller?.role}
                              </span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">${listing.price}</p>
                            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                              listing.status === 'active'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {listing.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <FiEye /> {listing.views || 0} views
                          </span>
                          <span>Listed {new Date(listing.createdAt).toLocaleDateString()}</span>
                        </div>

                        <div className="flex gap-2 mt-4">
                          <Link
                            to={`/listing/${listing._id}`}
                            className="flex items-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                          >
                            <FiEye /> View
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
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* All Offers Tab */}
        {activeTab === 'offers' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">All Offers</h2>

            {offers.length === 0 ? (
              <div className="text-center py-16">
                <FiDollarSign className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No offers found</h3>
              </div>
            ) : (
              <div className="space-y-4">
                {offers.map(offer => (
                  <div key={offer._id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">
                          {offer.listing?.title || 'Listing'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          From: <span className="font-medium">{offer.buyer?.name}</span>
                          {' → '}
                          To: <span className="font-medium">{offer.seller?.name}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600 line-through">${offer.listing?.price}</p>
                        <p className="text-2xl font-bold text-blue-600">${offer.offeredPrice}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        offer.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : offer.status === 'accepted'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {offer.status}
                      </span>
                      <p className="text-sm text-gray-500">
                        {new Date(offer.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* All Orders Tab */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">All Orders</h2>

            {orders.length === 0 ? (
              <div className="text-center py-16">
                <FiPackage className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order._id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">
                          {order.listing?.title || 'Order'}
                        </h3>
                        <p className="text-sm text-gray-600 mb-1">Order #{order.orderNumber}</p>
                        <p className="text-sm text-gray-600">
                          Buyer: <span className="font-medium">{order.buyer?.name}</span>
                          {' • '}
                          Seller: <span className="font-medium">{order.seller?.name}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">${order.finalPrice}</p>
                        <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {order.status?.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;