import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPhone, FiShoppingBag, FiShield, FiStar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Navbar from '../components/Navbar';

function Home() {
  const [currentReview, setCurrentReview] = useState(0);

  const reviews = [
    {
      name: "Sarah Chen",
      rating: 5,
      text: "Sold my old iPhone in just 2 days! The negotiation process was smooth and the vendor was professional.",
      role: "Personal Seller"
    },
    {
      name: "Tech Haven Store",
      rating: 5,
      text: "Great platform to source quality phones. The buyers are genuine and the interface is easy to use.",
      role: "Vendor"
    },
    {
      name: "Marcus Wong",
      rating: 5,
      text: "Found an amazing deal on a Samsung S23. The seller was honest about the condition. Highly recommend!",
      role: "Personal Buyer"
    },
    {
      name: "Mobile Pro SG",
      rating: 5,
      text: "Been using ReCelluxe for our inventory. Reliable platform with serious buyers. Best marketplace for phones!",
      role: "Vendor"
    }
  ];

  const nextReview = () => {
    setCurrentReview((prev) => (prev + 1) % reviews.length);
  };

  const prevReview = () => {
    setCurrentReview((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  return (
    <div className="min-h-screen bg-white">
{/* Navigation */}
<Navbar currentPage="home" />

{/* Hero Section - Split */}
<section id="home" className="relative py-16 overflow-hidden">
  {/* Background Image Overlay - Real phone/business photo */}
  <div 
    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
    style={{
      backgroundImage: `url('https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=2400&q=80')`,
    }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/85 via-white/80 to-blue-50/85 backdrop-blur-[2px]"></div>
  </div>

  <div className="container mx-auto px-4 relative z-10">
    <div className="max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 gap-12 items-stretch">
        
        {/* Left Side - Personal Users */}
        <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-xl p-6 transform hover:scale-105 transition duration-300 border border-white/20">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <FiPhone className="text-primary-600 text-2xl" />
            </div>
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
              For Personal Sellers
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Turn Your Old Phone Into Cash
          </h2>
          <p className="text-gray-600 mb-5 text-base leading-relaxed">
            Got an old phone collecting dust? Connect directly with trusted vendors who'll give you the best price.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-center text-gray-700 text-sm">
              <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-green-600 text-xs">✓</span>
              </span>
              List for free in under 2 minutes
            </li>
            <li className="flex items-center text-gray-700 text-sm">
              <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-green-600 text-xs">✓</span>
              </span>
              Negotiate your own price
            </li>
            <li className="flex items-center text-gray-700 text-sm">
              <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-green-600 text-xs">✓</span>
              </span>
              Get paid quickly and securely
            </li>
          </ul>
          <Link to="/signup" className="block w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition shadow-lg hover:shadow-xl text-center">
  Sign Up as Personal Seller
</Link>
          <p className="text-center text-xs text-gray-500 mt-2">No registration fees • 100% free to list</p>
        </div>

        {/* Right Side - Vendors */}
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 backdrop-blur-md rounded-xl shadow-xl p-6 text-white transform hover:scale-105 transition duration-300 border border-primary-400/20">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <FiShoppingBag className="text-white text-2xl" />
            </div>
            <span className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-xs font-semibold">
              For Business Vendors
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-3">
            Source Quality Phones for Your Business
          </h2>
          <p className="text-primary-100 mb-5 text-base leading-relaxed">
            Access a steady stream of authentic used phones from real people. Build your inventory smarter.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-center text-sm">
              <span className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-white text-xs">✓</span>
              </span>
              Browse verified seller listings daily
            </li>
            <li className="flex items-center text-sm">
              <span className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-white text-xs">✓</span>
              </span>
              Make offers on multiple devices
            </li>
            <li className="flex items-center text-sm">
              <span className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-white text-xs">✓</span>
              </span>
              Track inventory from your dashboard
            </li>
          </ul>
<Link to="/signup?role=vendor" className="block w-full bg-white text-primary-600 py-3 rounded-lg font-semibold hover:bg-gray-50 transition shadow-lg hover:shadow-xl text-center">
  Register as Vendor
</Link>
          <p className="text-center text-xs text-primary-100 mt-2">Trusted by 500+ vendors • Free business account</p>
        </div>
      </div>
    </div>
  </div>
</section>

 {/* Features Section */}
<section className="relative py-20 overflow-hidden">
  {/* Subtle tech pattern background */}
  <div 
    className="absolute inset-0 opacity-5"
    style={{
      backgroundImage: `url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2000&q=80')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }}
  ></div>
  
  <div className="container mx-auto px-4 relative z-10">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose ReCelluxe?</h2>
      <p className="text-xl text-gray-600">The trusted marketplace for mobile phones</p>
    </div>

    <div className="grid md:grid-cols-3 gap-8">
      <div className="bg-white text-center p-8 rounded-xl shadow-lg hover:shadow-2xl transition">
        <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiShield className="text-primary-600 text-4xl" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Verified Users</h3>
        <p className="text-gray-600 leading-relaxed">
          All vendors and sellers are verified to ensure safe and trustworthy transactions
        </p>
      </div>

      <div className="bg-white text-center p-8 rounded-xl shadow-lg hover:shadow-2xl transition">
        <div className="w-20 h-20 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-secondary-600 text-4xl">💰</span>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Best Value</h3>
        <p className="text-gray-600 leading-relaxed">
          Direct negotiation between buyers and sellers ensures fair market prices
        </p>
      </div>

      <div className="bg-white text-center p-8 rounded-xl shadow-lg hover:shadow-2xl transition">
        <div className="w-20 h-20 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-accent-600 text-4xl">⚡</span>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Fast & Easy</h3>
        <p className="text-gray-600 leading-relaxed">
          List your phone or make an offer in minutes with our streamlined process
        </p>
      </div>
    </div>
  </div>
</section>

      {/* Google Reviews Section */}
      <section id="reviews" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <FiStar className="text-yellow-400 text-3xl fill-current" />
              <FiStar className="text-yellow-400 text-3xl fill-current" />
              <FiStar className="text-yellow-400 text-3xl fill-current" />
              <FiStar className="text-yellow-400 text-3xl fill-current" />
              <FiStar className="text-yellow-400 text-3xl fill-current" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-2">Trusted by Our Community</h2>
            <p className="text-xl text-gray-600">See what our users have to say</p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 relative">
              {/* Review Content */}
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  {[...Array(reviews[currentReview].rating)].map((_, i) => (
                    <FiStar key={i} className="text-yellow-400 text-2xl fill-current" />
                  ))}
                </div>
                <p className="text-xl text-gray-700 mb-6 italic leading-relaxed">
                  "{reviews[currentReview].text}"
                </p>
                <div className="border-t pt-6">
                  <p className="font-bold text-gray-900 text-lg">{reviews[currentReview].name}</p>
                  <p className="text-gray-500">{reviews[currentReview].role}</p>
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={prevReview}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition"
              >
                <FiChevronLeft className="text-2xl text-gray-700" />
              </button>
              <button
                onClick={nextReview}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition"
              >
                <FiChevronRight className="text-2xl text-gray-700" />
              </button>

              {/* Dots Indicator */}
              <div className="flex justify-center mt-8 space-x-2">
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentReview(index)}
                    className={`w-3 h-3 rounded-full transition ${
                      index === currentReview ? 'bg-primary-600 w-8' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Get in Touch</h2>
            <p className="text-xl text-gray-600 mb-8">Have questions? We're here to help!</p>
            
            <div className="bg-gray-50 rounded-2xl p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="text-left">
                  <p className="font-semibold text-gray-900 mb-2">Email</p>
                  <p className="text-primary-600">support@recelluxe.com</p>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900 mb-2">Phone</p>
                  <p className="text-primary-600">+65 1234 5678</p>
                </div>
              </div>
              <button className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition shadow-lg">
                Send Us a Message
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <FiPhone className="text-primary-400 text-2xl" />
              <h3 className="text-2xl font-bold text-white">ReCelluxe</h3>
            </div>
            <p className="mb-6">Your trusted mobile phone marketplace</p>
            <div className="border-t border-gray-800 pt-6">
              <p className="text-sm">&copy; 2026 ReCelluxe. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;