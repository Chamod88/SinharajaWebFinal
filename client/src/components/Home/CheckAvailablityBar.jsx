import { useState } from 'react';
import { FaCalendarAlt, FaUsers, FaSpinner, FaCheck, FaTimes } from 'react-icons/fa';
import { format, addDays, differenceInDays } from 'date-fns';
import axios from 'axios'; // Make sure axios is installed in your client project

const CheckAvailabilityBar = () => {
    const [checkInDate, setCheckInDate] = useState('');
    const [checkOutDate, setCheckOutDate] = useState('');
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [availabilityResult, setAvailabilityResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    
    // API base URL - replace with your actual API URL
    const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';


    // Calculate total guests
    const totalGuests = adults + children;

    // Handle check-in date change
    const handleCheckInChange = (e) => {
        const newCheckInDate = e.target.value;
        setCheckInDate(newCheckInDate);
        
        // If check-out date is not set or is before check-in, set it to the day after check-in
        if (!checkOutDate || new Date(checkOutDate) <= new Date(newCheckInDate)) {
            const nextDay = addDays(new Date(newCheckInDate), 1);
            setCheckOutDate(format(nextDay, 'yyyy-MM-dd'));
        }
        
        // Clear previous results when dates change
        setAvailabilityResult(null);
    };

    // Handle check-out date change
    const handleCheckOutChange = (e) => {
        setCheckOutDate(e.target.value);
        // Clear previous results when dates change
        setAvailabilityResult(null);
    };

    // Handle form submission
    const handleAvailabilityCheck = async (e) => {
        e.preventDefault();
        
        try {
            setIsLoading(true);
            
            // Call API to check availability
            const response = await axios.post(`${API_URL}/availability/check`, {
                checkInDate,
                checkOutDate,
                adults,
                children
            });
            
            // Set the result
            setAvailabilityResult(response.data);
            
        } catch (error) {
            console.error('Failed to check availability:', error);
            
            // Handle different error scenarios
            if (error.response) {
                // Server responded with an error
                setAvailabilityResult({
                    success: false,
                    isAvailable: false,
                    message: error.response.data?.message || 'Failed to check availability. Please try again.'
                });
            } else if (error.request) {
                // Request was made but no response received
                setAvailabilityResult({
                    success: false,
                    isAvailable: false,
                    message: 'No response from server. Please check your internet connection.'
                });
            } else {
                // Something else caused the error
                setAvailabilityResult({
                    success: false,
                    isAvailable: false,
                    message: 'Failed to check availability. Please try again.'
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Calculate number of nights if both dates are selected
    const nights = checkInDate && checkOutDate ? 
        differenceInDays(new Date(checkOutDate), new Date(checkInDate)) : 0;

    return (
        <div className="w-full md:w-4/5 bg-secondary bg-opacity-90 py-6 px-4 shadow-lg z-10 rounded-lg">
            <form 
                onSubmit={handleAvailabilityCheck}
                className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-4"
            >
                {/* Check-in Date */}
                <div className="relative w-full md:w-1/5">
                    <label 
                        htmlFor="checkin" 
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Check-in Date
                    </label>
                    <div className="relative">
                        <input
                            type="date"
                            id="checkin"
                            value={checkInDate}
                            onChange={handleCheckInChange}
                            min={format(new Date(), 'yyyy-MM-dd')}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md 
                            focus:ring-2 focus:ring-secondary focus:border-secondary 
                            text-gray-700 placeholder-gray-400"
                        />
                        <FaCalendarAlt 
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 
                            text-gray-400 pointer-events-none"
                        />
                    </div>
                </div>

                {/* Check-out Date */}
                <div className="relative w-full md:w-1/5">
                    <label 
                        htmlFor="checkout" 
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Check-out Date
                    </label>
                    <div className="relative">
                        <input
                            type="date"
                            id="checkout"
                            value={checkOutDate}
                            onChange={handleCheckOutChange}
                            min={checkInDate ? format(addDays(new Date(checkInDate), 1), 'yyyy-MM-dd') : ''}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md 
                            focus:ring-2 focus:ring-secondary focus:border-secondary 
                            text-gray-700 placeholder-gray-400"
                        />
                        <FaCalendarAlt 
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 
                            text-gray-400 pointer-events-none"
                        />
                    </div>
                </div>

                {/* Adults */}
                <div className="relative w-full md:w-1/6">
                    <label 
                        htmlFor="adults" 
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Adults
                    </label>
                    <div className="relative">
                        <select
                            id="adults"
                            value={adults}
                            onChange={(e) => setAdults(parseInt(e.target.value))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md 
                            focus:ring-2 focus:ring-secondary focus:border-secondary 
                            text-gray-700"
                        >
                            {[1, 2, 3, 4, 5, 6].map((num) => (
                                <option key={num} value={num}>
                                    {num} Adult{num !== 1 ? 's' : ''}
                                </option>
                            ))}
                        </select>
                        <FaUsers 
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 
                            text-gray-400 pointer-events-none"
                        />
                    </div>
                </div>

                {/* Children */}
                <div className="relative w-full md:w-1/6">
                    <label 
                        htmlFor="children" 
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Children
                    </label>
                    <div className="relative">
                        <select
                            id="children"
                            value={children}
                            onChange={(e) => setChildren(parseInt(e.target.value))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md 
                            focus:ring-2 focus:ring-secondary focus:border-secondary 
                            text-gray-700"
                        >
                            {[0, 1, 2, 3, 4].map((num) => (
                                <option key={num} value={num}>
                                    {num} Child{num !== 1 ? 'ren' : ''}
                                </option>
                            ))}
                        </select>
                        <FaUsers 
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 
                            text-gray-400 pointer-events-none"
                        />
                    </div>
                </div>

                {/* Submit Button */}
                <div className="w-full md:w-1/4 flex items-end h-full">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full px-6 py-2 bg-background text-white 
                        rounded-md hover:bg-opacity-90 transition duration-300
                        flex items-center justify-center"
                    >
                        {isLoading ? (
                            <>
                                <FaSpinner className="animate-spin mr-2" />
                                Checking...
                            </>
                        ) : (
                            'Check Availability'
                        )}
                    </button>
                </div>
            </form>

            {/* Display Availability Result */}
            {availabilityResult && (
                <div className={`mt-6 p-4 rounded-md ${
                    availabilityResult.isAvailable 
                        ? 'bg-green-100 border border-green-300' 
                        : 'bg-red-100 border border-red-300'
                }`}>
                    <div className="flex items-center">
                        {availabilityResult.isAvailable ? (
                            <FaCheck className="text-green-600 mr-2" size={20} />
                        ) : (
                            <FaTimes className="text-red-600 mr-2" size={20} />
                        )}
                        <p className={`font-medium ${
                            availabilityResult.isAvailable 
                                ? 'text-green-700' 
                                : 'text-red-700'
                        }`}>
                            {availabilityResult.message}
                        </p>
                    </div>
                    
                    {availabilityResult.isAvailable && (
                        <div className="mt-3 text-sm text-gray-700">
                            <p>
                                {nights} night{nights !== 1 ? 's' : ''} · {totalGuests} guest{totalGuests !== 1 ? 's' : ''}
                            </p>
                            <div className="mt-3">
                                <a 
                                    href={`/book?checkIn=${checkInDate}&checkOut=${checkOutDate}&adults=${adults}&children=${children}`}
                                    className="inline-block px-4 py-2 bg-background text-white rounded-md hover:bg-opacity-90 transition"
                                >
                                    Book Now
                                </a>
                            </div>
                        </div>
                    )}
                    
                    {!availabilityResult.isAvailable && availabilityResult.reason && (
                        <div className="mt-2 text-sm text-red-600">
                            <p>{availabilityResult.reason}</p>
                            {availabilityResult.blockedDates && availabilityResult.blockedDates.length > 0 && (
                                <p className="mt-1">
                                    The following dates are not available: {' '}
                                    {availabilityResult.blockedDates.map(date => 
                                        format(new Date(date.date), 'MMM dd, yyyy')
                                    ).join(', ')}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CheckAvailabilityBar;