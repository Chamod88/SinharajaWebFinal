/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { availabilityService } from "../services/api";

// Alert component for displaying error messages
const AlertMessage = ({ type, message, onClose }) => {
  if (!message) return null;
  
  const bgColors = {
    error: "bg-red-500",
    warning: "bg-yellow-500",
    success: "bg-green-500"
  };
  
  return (
    <div className={`fixed top-20 left-0 right-0 mx-auto w-full max-w-md z-50 ${bgColors[type]} text-white rounded-lg shadow-lg`}>
      <div className="p-4 flex justify-between items-center">
        <div className="flex items-center">
          {type === "error" && (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {type === "warning" && (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          )}
          {type === "success" && (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          <p>{message}</p>
        </div>
        <button onClick={onClose} className="text-white hover:text-gray-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};

// Popup component to show availability results
const AvailabilityResultPopup = ({ isOpen, onClose, result, checkInDate, checkOutDate }) => {
  if (!isOpen) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Format dates for WhatsApp message
  const formattedCheckIn = formatDate(checkInDate);
  const formattedCheckOut = formatDate(checkOutDate);
  
  // Create WhatsApp message
  const createWhatsAppMessage = () => {
    const message = `Hello, I'd like to inquire about availability from ${formattedCheckIn} to ${formattedCheckOut}.`;
    return `https://wa.me/+94772266557?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg w-full max-w-xl p-8 mx-4 relative shadow-xl border-2 border-secondary">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-secondary hover:text-white text-2xl"
        >
          ✕
        </button>
     
        {/* Conditional header based on availability */}
        {result.isAvailable && (
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-secondary uppercase text-center">
            Congratulations!
          </h2>
        )}
        
        {!result.isAvailable && (
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-secondary uppercase text-center">
            Availability Results
          </h2>
        )}
        
        <div className="mb-8">
          <div className="mb-6 text-center">
            <p className="font-semibold mb-2 text-white text-lg">Your Selected Dates:</p>
            <p className="text-secondary text-lg">
              {formatDate(checkInDate)} - {formatDate(checkOutDate)}
            </p>
          </div>
          
          <div className={`text-center p-6 rounded-lg mb-8 ${result.isAvailable 
            ? "bg-secondary bg-opacity-20 border border-secondary" 
            : "bg-red-900 bg-opacity-30 border border-red-600"}`}
          >
            <p className="font-bold text-xl mb-2 text-white">
              {result.isAvailable 
                ? "Villa is Available for Your Dates!" 
                : "Villa is Not Available"}
            </p>
            <p className="text-gray-200 mt-2">
              {result.isAvailable 
                ? "You can book your dream vacation for the selected dates." 
                : result.reason || "The villa is not available for the selected dates."}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col items-center">
          {result.isAvailable && (
            <>
              <p className="text-center mb-4 text-white text-lg">
                Contact us via WhatsApp to confirm your booking:
              </p>
              <a
                href={createWhatsAppMessage()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-6 py-4 border-2 text-background border-secondary bg-secondary
                relative font-secondary uppercase text-sm sm:text-base font-bold
                select-none hover:bg-transparent hover:text-secondary
                transition-all duration-300 text-center double-border-button"
              >
                Contact via WhatsApp
              </a>
            </>
          )}
          
          {!result.isAvailable && (
            <>
              <p className="text-center mb-4 text-white text-lg">
                Contact us to inquire about alternative dates:
              </p>
              <a
                href={createWhatsAppMessage()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-6 py-4 border-2 text-secondary border-secondary
                bg-transparent relative font-secondary uppercase text-sm sm:text-base font-bold
                select-none hover:bg-secondary hover:text-background
                transition-all duration-300 text-center double-border-button"
              >
                Inquire via WhatsApp
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Main AvailabilityChecker component
const AvailabilityChecker = () => {
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState(null);
  const [error, setError] = useState("");
  const [sameDateWarning, setSameDateWarning] = useState(false);

  // Effect to check if dates are the same and show warning
  useEffect(() => {
    if (checkInDate && checkOutDate) {
      // Check if dates are the same
      const isSameDay = checkInDate === checkOutDate;
      
      if (isSameDay) {
        setSameDateWarning(true);
      } else {
        setSameDateWarning(false);
      }
    }
  }, [checkInDate, checkOutDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!checkInDate || !checkOutDate) {
      setError("Please select both check-in and check-out dates");
      return;
    }

    // Check if dates are the same
    const isSameDay = checkInDate === checkOutDate;
    
    // Prevent same-day bookings through the website
    if (isSameDay) {
      setError("Please select different dates for check-in and check-out. For same-day inquiries, please contact us directly.");
      return;
    }

    try {
      setLoading(true);
      
      // Use the availability service
      const response = await availabilityService.checkAvailability(checkInDate, checkOutDate);
      
      setAvailabilityResult(response.data);
      setShowPopup(true);
    } catch (err) {
      console.error("Error checking availability:", err);
      setError(
        err.response?.data?.message || 
        "Failed to check availability. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-auto py-20 sm:h-[650px] md:h-[750px] flex items-center justify-center bg-gray-50">
      {/* Alert Message */}
      {error && (
        <AlertMessage 
          type="error" 
          message={error} 
          onClose={() => setError("")} 
        />
      )}

      {/* Results Popup */}
      {showPopup && (
        <AvailabilityResultPopup
          isOpen={showPopup}
          onClose={() => setShowPopup(false)}
          result={availabilityResult || {}}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
        />
      )}

      {/* Centered form container */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-6 sm:py-8">
        <div className="p-4 sm:p-6 md:p-8 lg:p-12">
          {/* Section Header */}
          <div className="mb-4 sm:mb-6 md:mb-10 text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase mb-2 sm:mb-4 text-background">
              Check Availability
            </h2>
            <div className="w-16 sm:w-20 h-1 bg-background mb-3 sm:mb-6 mx-auto"></div>
            <p className="font-secondary text-xs sm:text-sm font-extralight text-background">
              Plan your perfect stay at our luxury accommodation.
            </p>
          </div>

          {/* Same-day warning */}
          {sameDateWarning && !error && (
            <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded-lg text-sm text-center">
              Note: For same-day bookings, please select a different check-out date or contact us directly.
            </div>
          )}

          {/* Availability Form */}
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            <div className="grid md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
              {/* Check-in Date */}
              <div className="relative">
                <label
                  htmlFor="checkin"
                  className="block text-sm md:text-md font-bold text-background mb-1 sm:mb-2"
                >
                  Check-in Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    id="checkin"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-background bg-opacity-90
                    focus:ring-2 focus:ring-secondary focus:border-secondary 
                    text-secondary text-sm sm:text-base [&::-webkit-calendar-picker-indicator]:opacity-0"
                  />
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary text-opacity-80 pointer-events-none w-5 h-5"
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>

              {/* Check-out Date */}
              <div className="relative">
                <label
                  htmlFor="checkout"
                  className="block text-sm md:text-md font-bold text-background mb-1 sm:mb-2"
                >
                  Check-out Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    id="checkout"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    required
                    min={checkInDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3  bg-background bg-opacity-90
                    focus:ring-2 focus:ring-secondary focus:border-secondary 
                    text-secondary text-sm sm:text-base [&::-webkit-calendar-picker-indicator]:opacity-0"
                  />
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary text-opacity-80 pointer-events-none w-5 h-5"
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 sm:pt-6 md:pt-10">
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 sm:px-6 py-2 sm:py-3 border-2 text-background border-background
                bg-primary bg-opacity-90 relative font-secondary uppercase text-xs sm:text-sm 
                select-none hover:bg-background hover:text-primary hover:bg-opacity-100 
                transition-all duration-300 "
              >
                {loading ? "Checking..." : "Check Availability"}
              </button>
            </div>
          </form>

          {/* Additional Information */}
          <div className="mt-6 sm:mt-8 md:mt-12 text-center">
            <p className="font-secondary text-xs sm:text-sm text-background">
              Need help booking? Call us at
              <span className="font-bold font-secondary uppercase ml-2">
                +94 772266557
              </span>
            </p>
          </div>
        </div>
      </div>


    </div>
  );
};

export default AvailabilityChecker;