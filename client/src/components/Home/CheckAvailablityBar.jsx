import { useState } from 'react';
import { FaCalendarAlt, FaUsers } from 'react-icons/fa';

const CheckAvailabilityBar = () => {
    const [checkInDate, setCheckInDate] = useState('');
    const [checkOutDate, setCheckOutDate] = useState('');
    const [guests, setGuests] = useState(1);

    const handleAvailabilityCheck = (e) => {
        e.preventDefault();
        // Implement availability check logic
        console.log('Checking Availability', { 
            checkInDate, 
            checkOutDate, 
            guests 
        });
    };

    return (
        <div className="w-4/5 bg-secondary bg-opacity-90 py-6 px-4 shadow-lg z-10">
            <form 
                onSubmit={handleAvailabilityCheck}
                className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-4"
            >
                {/* Check-in Date */}
                <div className="relative w-full md:w-1/4">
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
                            onChange={(e) => setCheckInDate(e.target.value)}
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
                <div className="relative w-full md:w-1/4">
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
                            onChange={(e) => setCheckOutDate(e.target.value)}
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

                {/* Number of Guests */}
                <div className="relative w-full md:w-1/4">
                    <label 
                        htmlFor="guests" 
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Guests
                    </label>
                    <div className="relative">
                        <select
                            id="guests"
                            value={guests}
                            onChange={(e) => setGuests(parseInt(e.target.value))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-md 
                            focus:ring-2 focus:ring-secondary focus:border-secondary 
                            text-gray-700"
                        >
                            {[1, 2, 3, 4, 5].map((num) => (
                                <option key={num} value={num}>
                                    {num} Guest{num !== 1 ? 's' : ''}
                                </option>
                            ))}
                            <option value={6}>5+ Guests</option>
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
                        className="w-full px-6 py-2 bg-background text-white 
                        rounded-md hover:bg-opacity-90 transition duration-300"
                    >
                        Check Availability
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CheckAvailabilityBar;