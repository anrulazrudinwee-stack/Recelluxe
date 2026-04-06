import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiAlertCircle, FiLoader } from 'react-icons/fi';
import { ordersAPI } from '../api';
import Navbar from '../components/Navbar';

function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const sessionId = searchParams.get('session_id');

  const [status, setStatus] = useState('loading'); // loading | success | error
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!orderId || !sessionId) {
      setStatus('error');
      setMessage('Missing order or payment information.');
      return;
    }
    confirmPayment();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const confirmPayment = async () => {
    try {
      const response = await ordersAPI.confirmPayment(orderId, sessionId);
      setOrder(response.data.data);
      setStatus('success');
    } catch (error) {
      console.error('Payment confirmation error:', error);
      setStatus('error');
      setMessage(error.response?.data?.message || 'Payment confirmation failed. Please contact support.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-16 max-w-lg text-center">

        {/* Loading */}
        {status === 'loading' && (
          <div className="bg-white rounded-2xl shadow-md p-12">
            <FiLoader className="text-5xl text-primary-600 mx-auto mb-4 animate-spin" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Confirming Payment...</h1>
            <p className="text-gray-500">Please wait while we verify your payment.</p>
          </div>
        )}

        {/* Success */}
        {status === 'success' && (
          <div className="bg-white rounded-2xl shadow-md p-10">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <FiCheckCircle className="text-green-500 text-4xl" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
            <p className="text-gray-600 mb-1">Your payment has been confirmed.</p>
            {order && (
              <p className="text-sm text-gray-500 font-mono mb-6">Order #{order.orderNumber}</p>
            )}

            {/* Summary */}
            {order && (
              <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
                <div className="flex gap-3 items-center">
                  <img
                    src={order.listing?.images?.[0] || 'https://placehold.co/80x80?text=Phone'}
                    alt={order.listing?.title}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <p className="font-bold text-gray-900">{order.listing?.title}</p>
                    <p className="text-primary-600 font-bold text-lg">${order.finalPrice}</p>
                    <p className="text-xs text-green-600 font-medium mt-0.5">💳 Paid online via Stripe</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {order && (
                <Link
                  to={`/order/${order._id}`}
                  className="block w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  View Order Details
                </Link>
              )}
              <Link
                to="/dashboard"
                className="block w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className="bg-white rounded-2xl shadow-md p-10">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <FiAlertCircle className="text-red-500 text-4xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Issue</h1>
            <p className="text-gray-600 mb-6">{message}</p>
            <div className="space-y-3">
              {orderId && (
                <Link
                  to={`/order/${orderId}`}
                  className="block w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
                >
                  Back to Order
                </Link>
              )}
              <Link
                to="/dashboard"
                className="block w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default PaymentSuccess;