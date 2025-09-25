import React, { useState } from 'react';
import { Clock, DollarSign, Heart, Home, ArrowRight, CheckCircle, Calendar, Users, Zap } from 'lucide-react';
import { RegisterModal } from './auth/RegisterModal';
import { LoginModal } from './auth/LoginModal';
import { PasswordResetModal } from './auth/PasswordResetModal';

export const LandingPage: React.FC = () => {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  
  const openRegisterModal = () => {
    setShowLoginModal(false);
    setShowResetModal(false);
    setShowRegisterModal(true);
  };
  
  const openLoginModal = () => {
    setShowRegisterModal(false);
    setShowResetModal(false);
    setShowLoginModal(true);
  };
  
  const openResetModal = () => {
    setShowRegisterModal(false);
    setShowLoginModal(false);
    setShowResetModal(true);
  };
  
  const closeAllModals = () => {
    setShowRegisterModal(false);
    setShowLoginModal(false);
    setShowResetModal(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Home className="w-8 h-8 text-primary mr-2" />
              <div className="font-bold text-xl text-primary">Hubhiv</div>
            </div>
            <div className="hidden md:flex space-x-8 items-center">
              <a href="#benefits" className="text-gray-600 hover:text-gray-900 transition-colors">
                Benefits
              </a>
              <a href="#process" className="text-gray-600 hover:text-gray-900 transition-colors">
                How It Works
              </a>
              <a href="#contact" className="text-gray-600 hover:text-gray-900 transition-colors">
                Contact
              </a>
              <button onClick={openLoginModal} className="text-primary hover:text-primary/80 font-medium transition-colors">
                Login
              </button>
              <button onClick={openRegisterModal} className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md font-medium transition-colors">
                Book Free Plan
              </button>
            </div>
            <div className="md:hidden">
              <button className="text-gray-600 hover:text-gray-900">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/60 to-gray-900/40 z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80" 
            alt="Beautiful staged home interior" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="container mx-auto relative z-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              One-Stop Home Coordination for Sellers, Buyers & Remodels
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-3xl mx-auto">
              Save time, save money, and reduce stress while preparing, selling, or remodeling your home.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                onClick={openRegisterModal} 
                className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center min-w-[280px]"
              >
                Book Your Free Home-Selling Plan
                <ArrowRight className="ml-2 w-5 h-5" />
              </button>
              <button 
                onClick={() => document.getElementById('process')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 flex items-center justify-center min-w-[200px]"
              >
                Learn How It Works
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Hubhiv Works for You
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Transform your home preparation process with our comprehensive coordination service
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Time Saver Card */}
            <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Time Saver</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                One trusted contact instead of chasing five contractors.
              </p>
            </div>
            
            {/* Money Saver Card */}
            <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Money Saver</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Only invest in the upgrades that boost your home's value.
              </p>
            </div>
            
            {/* Stress Relief Card */}
            <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Stress Relief</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Skip the chaos of coordination and enjoy a smooth process from prep to closing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our simple three-step process gets your home market-ready faster
            </p>
          </div>
          
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Connecting Line */}
              <div className="hidden md:block absolute top-16 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-blue-200 via-green-200 to-orange-200"></div>
              
              {/* Step 1 - Plan */}
              <div className="text-center relative">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 shadow-lg">
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Plan</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Book your free home-selling plan
                </p>
              </div>
              
              {/* Step 2 - Coordinate */}
              <div className="text-center relative">
                <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 shadow-lg">
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Coordinate</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  We manage contractors, staging, and moving
                </p>
              </div>
              
              {/* Step 3 - Sell */}
              <div className="text-center relative">
                <div className="w-20 h-20 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 shadow-lg">
                  <span className="text-2xl font-bold text-white">3</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Sell</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Get your home market-ready and close faster
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust/Closing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-gray-900 to-gray-800">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">
              In today's buyer's market, presentation matters more than ever.
            </h2>
            <p className="text-xl text-gray-300 mb-12 leading-relaxed">
              Hubhiv makes sure your home stands out with professional coordination that gets results.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
              <button 
                onClick={openRegisterModal}
                className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center min-w-[280px]"
              >
                Book Your Free Plan Today
                <ArrowRight className="ml-2 w-5 h-5" />
              </button>
            </div>
            
            {/* Brand Section */}
            <div className="border-t border-gray-700 pt-12">
              <div className="flex items-center justify-center mb-4">
                <Home className="w-12 h-12 text-orange-500 mr-4" />
                <div className="text-left">
                  <div className="text-3xl font-bold text-white">Hubhiv</div>
                  <div className="text-orange-400 font-medium text-lg">We Coordinate It All</div>
                </div>
              </div>
              <p className="text-gray-400 text-sm max-w-2xl mx-auto">
                Your trusted partner for seamless home preparation, staging, and selling coordination.
              </p>
            </div>
          </div>
        </div>
      </section>
