import  { useState } from 'react';
import { FaCalendarAlt, FaUsers } from 'react-icons/fa';

function CheckAvailability() {
    const [checkInDate, setCheckInDate] = useState('');
    const [checkOutDate, setCheckOutDate] = useState('');
    const [guests, setGuests] = useState(1);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Implement availability check logic
        console.log('Checking Availability', { checkInDate, checkOutDate, guests });
    };

    return (
        <div className="w-full py-16 bg-secondary bg-opacity-10">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
                        Check Availability
                    </h2>
                    <p className="text-gray-600 max-w-xl mx-auto">
                        Plan your perfect stay. Check room availability and make your reservation seamlessly.
                    </p>
                </div>

                {/* Availability Form */}
                <form 
                    onSubmit={handleSubmit}
                    className="max-w-2xl mx-auto bg-white shadow-lg rounded-lg p-8 space-y-6"
                >
                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Check-in Date */}
                        <div className="relative">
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
                        <div className="relative">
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
                        <div className="relative">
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
                    </div>

                    {/* Submit Button */}
                    <div className="text-center pt-4">
                        <button
                            type="submit"
                            className="w-full md:w-auto px-8 py-3 bg-secondary text-white 
                            rounded-md hover:bg-opacity-90 transition duration-300 
                            flex items-center justify-center gap-2 mx-auto"
                        >
                            Check Availability
                        </button>
                    </div>
                </form>

                {/* Additional Information */}
                <div className="text-center mt-8 max-w-xl mx-auto">
                    <p className="text-sm text-gray-600">
                        Need help booking? Call us at 
                        <span className="text-secondary font-semibold ml-2">
                            +94 XX XXX XXXX
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default CheckAvailability;