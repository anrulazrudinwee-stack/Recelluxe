import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { 
  FiCheckCircle, FiPackage, FiUser, FiPhone, 
  FiMail, FiArrowLeft, FiAlertCircle, FiCreditCard, FiUsers
} from 'react-icons/fi';
import { ordersAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

function OrderConfirmation() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getById(orderId);
      setOrder(response.data.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchOrder(); }, [orderId]);

  const handlePayOnline = async () => {
    try {
      setCheckingOut(true);
      const response = await ordersAPI.createCheckout(orderId);
      // Redirect to Stripe checkout page
      window.location.href = response.data.url;
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to start payment. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  const handleComplete = async () => {
    if (!window.confirm('Confirm that the deal is done and payment received?')) return;
    try {
      setCompleting(true);
      await ordersAPI.complete(orderId);
      await fetchOrder();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to complete order');
    } finally {
      setCompleting(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order? The listing will be re-activated.')) return;
    try {
      setCancelling(true);
      await ordersAPI.cancel(orderId);
      navigate('/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <FiAlertCircle className="text-5xl text-red-400" />
        <p className="text-gray-600 text-lg">Order not found.</p>
        <Link to="/dashboard" className="text-primary-600 hover:underline">Back to Dashboard</Link>
      </div>
    );
  }

  const userId = user?._id || user?.id;
  const isBuyer = order.buyer._id?.toString() === userId?.toString();
  const isSeller = order.seller._id?.toString() === userId?.toString();
  const counterpart = isBuyer ? order.seller : order.buyer;
  const counterpartLabel = isBuyer ? 'Seller' : 'Buyer';

  const statusConfig = {
    pending_meetup: {
      bg: 'bg-blue-50 border-blue-200',
      text: 'text-blue-800',
      sub: 'text-blue-700',
      icon: '📅',
      label: 'Pending Meetup',
      message: 'Offer accepted! Choose how you\'d like to complete this transaction.'
    },
    completed: {
      bg: 'bg-green-50 border-green-200',
      text: 'text-green-800',
      sub: 'text-green-700',
      icon: '✅',
      label: 'Completed',
      message: `Deal completed ${order.paymentMethod === 'online' ? 'via online payment' : 'in person'}.`
    },
    cancelled: {
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-800',
      sub: 'text-red-700',
      icon: '❌',
      label: 'Cancelled',
      message: 'This order has been cancelled. The listing is back on the marketplace.'
    }
  };

  const status = statusConfig[order.status];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentPage="dashboard" />

      <div className="container mx-auto px-4 py-8 max-w-3xl">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium mb-6"
        >
          <FiArrowLeft /> Back to Dashboard
        </Link>

        {/* Status banner */}
        <div className={`rounded-xl p-6 mb-6 text-center border ${status.bg}`}>
          <div className="text-5xl mb-2">{status.icon}</div>
          <h1 className={`text-2xl font-bold mb-1 ${status.text}`}>{status.label}</h1>
          <p className={`text-sm ${status.sub}`}>{status.message}</p>
          <p className="text-xs text-gray-500 mt-2 font-mono">Order #{order.orderNumber}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">

          {/* Listing details */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
              <FiPackage className="text-primary-600" /> Item Details
            </h2>
            <div className="flex gap-4">
              <img
                src={order.listing?.images?.[0] || 'https://placehold.co/100x100?text=No+Image'}
                alt={order.listing?.title}
                className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{order.listing?.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {order.listing?.brand} · {order.listing?.storage} · {order.listing?.condition}
                </p>
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Asking price</span>
                    <span className="line-through text-gray-400">${order.originalPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium">Agreed price</span>
                    <span className="text-2xl font-bold text-primary-600">${order.finalPrice}</span>
                  </div>
                  {order.originalPrice > order.finalPrice && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-600">You saved</span>
                      <span className="text-green-600 font-semibold">
                        ${order.originalPrice - order.finalPrice}
                      </span>
                    </div>
                  )}
                  {order.paymentMethod && (
                    <div className="flex items-center justify-between text-sm mt-2 pt-2 border-t">
                      <span className="text-gray-500">Paid via</span>
                      <span className={`font-medium ${order.paymentMethod === 'online' ? 'text-blue-600' : 'text-green-600'}`}>
                        {order.paymentMethod === 'online' ? '💳 Online' : '🤝 In Person'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Counterpart contact */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
              <FiUser className="text-primary-600" /> {counterpartLabel} Contact
            </h2>
            <div className="flex items-center gap-3 mb-4">
              <img
                src={counterpart?.profileImage}
                alt={counterpart?.name}
                className="w-14 h-14 rounded-full object-cover"
              />
              <div>
                <p className="font-bold text-gray-900">{counterpart?.name}</p>
                {counterpart?.businessName && (
                  <p className="text-sm text-gray-500">{counterpart.businessName}</p>
                )}
              </div>
            </div>
            <div className="space-y-3">
              {counterpart?.email && (
                <a
                  href={`mailto:${counterpart.email}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <FiMail className="text-primary-600 flex-shrink-0" />
                  <span className="text-sm text-gray-700 truncate">{counterpart.email}</span>
                </a>
              )}
              {counterpart?.phone && (
                <a
                  href={`tel:${counterpart.phone}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <FiPhone className="text-primary-600 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{counterpart.phone}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Payment options — only shown to buyer when order is pending */}
        {order.status === 'pending_meetup' && isBuyer && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 className="font-bold text-gray-900 text-lg mb-2">Choose Payment Method</h2>
            <p className="text-sm text-gray-500 mb-5">
              How would you like to complete this purchase?
            </p>
            <div className="grid md:grid-cols-2 gap-4">

              {/* Pay Online */}
              <button
                onClick={handlePayOnline}
                disabled={checkingOut}
                className="flex flex-col items-center gap-3 p-6 border-2 border-primary-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition group disabled:opacity-50"
              >
                <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center group-hover:bg-primary-200 transition">
                  <FiCreditCard className="text-primary-600 text-2xl" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900">
                    {checkingOut ? 'Redirecting...' : 'Pay Online'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Secure payment via Stripe
                  </p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-medium">VISA</span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-medium">Mastercard</span>
                  </div>
                </div>
              </button>

              {/* Pay in Person */}
              <div className="flex flex-col items-center gap-3 p-6 border-2 border-gray-200 rounded-xl bg-gray-50">
                <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center">
                  <FiUsers className="text-gray-500 text-2xl" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900">Pay in Person</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Meet up and pay cash or transfer
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Seller will mark complete after meetup
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Safe trading tips — shown when pending */}
        {order.status === 'pending_meetup' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
            <h3 className="font-bold text-amber-800 mb-2">📋 Safe Trading Checklist</h3>
            <ul className="space-y-1 text-sm text-amber-700">
              <li>✓ Meet in a safe, public location (mall, coffee shop)</li>
              <li>✓ Inspect the phone thoroughly before paying</li>
              <li>✓ Test all functions — calls, camera, Face ID / fingerprint</li>
              <li>✓ Check battery health in Settings</li>
              <li>✓ Verify IMEI is not blacklisted</li>
              <li>✓ Get a receipt or confirmation message after payment</li>
            </ul>
          </div>
        )}

        {/* Seller action — mark complete for in-person deals */}
        {order.status === 'pending_meetup' && isSeller && (
          <div className="bg-white rounded-xl shadow-md p-5 mb-6">
            <p className="text-sm text-gray-600 mb-3">
              Once you've met the buyer and received payment, mark this order as complete.
            </p>
            <button
              onClick={handleComplete}
              disabled={completing}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
            >
              {completing ? 'Completing...' : '✅ Mark as Completed (In Person)'}
            </button>
          </div>
        )}

        {/* Cancel button — both parties can cancel */}
        {order.status === 'pending_meetup' && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="w-full bg-red-100 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-200 transition disabled:opacity-50"
          >
            {cancelling ? 'Cancelling...' : '❌ Cancel Order'}
          </button>
        )}

        {/* Completed state CTA */}
        {order.status === 'completed' && (
          <div className="text-center mt-2">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
            >
              Browse More Listings
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default OrderConfirmation;