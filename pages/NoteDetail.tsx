import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Download, Calendar, FileText, Book, ShoppingCart, Check, Lock, X, CreditCard, School, GraduationCap, Users, Target } from 'lucide-react';

// Define Razorpay on window to satisfy TypeScript
declare global {
  interface Window {
    Razorpay: any;
  }
}

const NoteDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { notes, isNotePurchased, purchaseNote, currentUser } = useApp();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  
  const note = notes.find((n) => n.id === id);
  
  if (!note) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Note not found</h2>
          <button onClick={() => navigate('/')} className="text-primary-600 hover:underline">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const isPurchased = isNotePurchased(note.id) || note.price === 0;

  const handleBuyClick = () => {
    // If admin provided an external link, open it
    if (note.buyLink) {
        window.open(note.buyLink, '_blank');
        return;
    }
    // Fallback to internal flow
    setShowPurchaseModal(true);
  };

  const confirmPurchase = () => {
    setIsProcessing(true);
    
    // REPLACE THIS WITH YOUR ACTUAL RAZORPAY KEY ID FROM DASHBOARD
    // If using a test key, it usually starts with rzp_test_...
    const RAZORPAY_KEY_ID = "rzp_test_PLACEHOLDER"; 

    // Demo Fallback: If key is still placeholder, simulate success so the app flow can be tested
    if (RAZORPAY_KEY_ID === "rzp_test_PLACEHOLDER") {
      console.warn("Using simulated payment because RAZORPAY_KEY_ID is a placeholder.");
      setTimeout(() => {
        purchaseNote(note.id);
        setIsProcessing(false);
        setShowPurchaseModal(false);
        alert("Demo Payment Successful! (Simulated)\n\nTo use real Razorpay, replace RAZORPAY_KEY_ID in NoteDetail.tsx.");
      }, 1500);
      return;
    }

    // Check if Razorpay SDK is loaded
    if (!window.Razorpay) {
      alert("Razorpay SDK failed to load. Please check your internet connection.");
      setIsProcessing(false);
      return;
    }

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: note.price * 100, // Amount is in currency subunits (paise)
      currency: "INR",
      name: "Notes Wallah",
      description: `Purchase: ${note.title}`,
      image: "https://cdn-icons-png.flaticon.com/512/2490/2490421.png", // Placeholder logo
      handler: function (response: any) {
        // Payment Successful
        console.log("Payment Success:", response);
        purchaseNote(note.id);
        setIsProcessing(false);
        setShowPurchaseModal(false);
        // Optional: Show a cleaner success message or toast here
      },
      prefill: {
        name: currentUser?.username || "Student User",
        email: "student@example.com",
        contact: "9999999999"
      },
      theme: {
        color: "#2563eb"
      },
      modal: {
        ondismiss: function() {
          setIsProcessing(false);
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response: any){
        console.error("Payment Failed:", response.error);
        alert(`Payment Failed: ${response.error.description}`);
        setIsProcessing(false);
      });
      rzp.open();
    } catch (error) {
      console.error("Razorpay initialization error:", error);
      setIsProcessing(false);
      alert("Failed to initiate payment.");
    }
  };

  const formattedDate = new Date(note.uploadedAt).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 mb-8 transition-colors"
      >
        <ArrowLeft size={20} className="mr-2" />
        Back to Notes
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Preview Image */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-2 relative">
            <img
              src={note.imageUrl}
              alt={note.title}
              className={`w-full h-auto rounded-xl object-cover aspect-[3/4] ${!isPurchased ? 'blur-[2px] opacity-90' : ''}`}
            />
            {!isPurchased && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/10">
                <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
                  <Lock className="text-gray-500" size={20} />
                  <span className="font-semibold text-gray-800 dark:text-white">Preview Locked</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                {note.subject}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                note.price === 0 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
              }`}>
                 {note.price === 0 ? 'Free' : `₹${note.price}`}
              </span>
              {note.coaching && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 flex items-center">
                  <School size={14} className="mr-1" /> {note.coaching}
                </span>
              )}
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
              {note.title}
            </h1>
            
            <div className="flex flex-wrap items-center text-gray-500 dark:text-gray-400 text-sm gap-y-4 gap-x-6 border-b border-gray-100 dark:border-gray-700 pb-8">
              <div className="flex items-center">
                <Calendar size={18} className="mr-2" />
                {formattedDate}
              </div>
              <div className="flex items-center">
                <FileText size={18} className="mr-2" />
                {note.size}
              </div>
              {note.classLevel && (
                <div className="flex items-center">
                  <GraduationCap size={18} className="mr-2" />
                  {note.classLevel}
                </div>
              )}
              {note.exam && (
                <div className="flex items-center">
                  <Target size={18} className="mr-2" />
                  {note.exam}
                </div>
              )}
              {note.batch && (
                <div className="flex items-center">
                  <Users size={18} className="mr-2" />
                  Batch {note.batch}
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Description</h3>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              {note.description}
            </p>
          </div>

          {/* Action Buttons Area */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            {isPurchased ? (
              <a
                href={note.pdfUrl}
                download
                className="flex-1 inline-flex justify-center items-center px-6 py-4 border border-transparent text-base font-medium rounded-xl text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 shadow-lg shadow-green-600/30 transition-all"
                onClick={(e) => {
                  if (note.pdfUrl === '#') {
                      e.preventDefault();
                      alert("This is a demo download. In a real app, the PDF would download now.");
                  }
                }}
              >
                <Download size={20} className="mr-2" />
                Download Notes (PDF)
              </a>
            ) : (
              <button
                onClick={handleBuyClick}
                className="flex-1 inline-flex justify-center items-center px-6 py-4 border border-transparent text-base font-medium rounded-xl text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-lg shadow-primary-600/30 transition-all"
              >
                <ShoppingCart size={20} className="mr-2" />
                Buy for ₹{note.price}
              </button>
            )}
          </div>
          
          {isPurchased ? (
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-100 dark:border-green-800 flex items-start">
              <Check className="text-green-600 dark:text-green-400 mt-1 mr-3 flex-shrink-0" />
              <div>
                 <h4 className="font-semibold text-green-900 dark:text-green-200 text-sm mb-1">Access Granted</h4>
                 <p className="text-green-700 dark:text-green-300 text-sm">You have purchased this note. You can download it anytime.</p>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-100 dark:border-blue-800">
               <div className="flex items-start">
                  <Book className="text-blue-600 dark:text-blue-400 mt-1 mr-3 flex-shrink-0" />
                  <div>
                     <h4 className="font-semibold text-blue-900 dark:text-blue-200 text-sm mb-1">Study Tip</h4>
                     <p className="text-blue-700 dark:text-blue-300 text-sm">Always review the summary page before diving into the details. Good luck with your studies!</p>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Confirm Purchase</h3>
                <button 
                  onClick={() => setShowPurchaseModal(false)} 
                  disabled={isProcessing}
                  className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl mb-6 flex items-start border border-primary-100 dark:border-primary-800">
                  <div className="bg-primary-100 dark:bg-primary-800 p-2 rounded-lg mr-4 text-primary-600 dark:text-primary-300">
                      <CreditCard size={24} />
                  </div>
                  <div>
                      <p className="text-xs text-primary-600 dark:text-primary-300 font-semibold uppercase tracking-wide mb-1">Total Amount</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">₹{note.price}</p>
                  </div>
              </div>

              <p className="text-gray-600 dark:text-gray-300 mb-2">
                You are about to purchase <strong>{note.title}</strong>.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                By confirming, you will be redirected to the payment gateway to complete the transaction of <strong>₹{note.price}</strong>.
              </p>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700/30 px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={() => setShowPurchaseModal(false)}
                disabled={isProcessing}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmPurchase}
                disabled={isProcessing}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-md shadow-primary-600/20 transition-colors flex items-center disabled:opacity-70 disabled:cursor-wait"
              >
                {isProcessing ? 'Processing...' : 'Pay Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteDetail;