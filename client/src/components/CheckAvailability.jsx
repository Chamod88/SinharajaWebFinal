import { useState } from "react";
import { FaCalendarAlt } from "react-icons/fa";

function CheckAvailability() {
    const [checkInDate, setCheckInDate] = useState("");
    const [checkOutDate, setCheckOutDate] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        // Implement availability check logic
        console.log("Checking Availability", { checkInDate, checkOutDate });
    };

    return (
        <div className="relative w-full h-auto py-20 sm:h-[650px] md:h-[750px] flex items-center justify-center bg-gray-50">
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

                    {/* Availability Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-3 sm:space-y-6"
                    >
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
                                        onChange={(e) =>
                                            setCheckInDate(e.target.value)
                                        }
                                        required
                                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-secondary bg-background bg-opacity-90
                                        focus:ring-2 focus:ring-secondary focus:border-secondary 
                                        text-secondary text-sm sm:text-base [&::-webkit-calendar-picker-indicator]:opacity-0"
                                    />
                                    <FaCalendarAlt
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 
                                        text-secondary text-opacity-80 pointer-events-none text-lg sm:text-xl"
                                    />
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
                                        onChange={(e) =>
                                            setCheckOutDate(e.target.value)
                                        }
                                        required
                                        className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-secondary bg-background bg-opacity-90
                                        focus:ring-2 focus:ring-secondary focus:border-secondary 
                                        text-secondary text-sm sm:text-base [&::-webkit-calendar-picker-indicator]:opacity-0"
                                    />
                                    <FaCalendarAlt
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 
                                        text-secondary text-opacity-80 pointer-events-none text-lg sm:text-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4 sm:pt-6 md:pt-10">
                            <button
                                type="submit"
                                className="w-full px-4 sm:px-6 py-2 sm:py-3 border-2 text-background border-secondary 
    bg-primary bg-opacity-90 relative font-secondary uppercase text-xs sm:text-sm 
    select-none double-border-button hover:bg-primary hover:text-background
    hover:bg-opacity-100 transition-all duration-300"
                            >
                                Check Availability
                                {/* Double Border Effect */}
                                <style>{`
        .double-border-button::before {
            content: "";
            position: absolute;
            top: -3px;
            left: -3px;
            right: -3px;
            bottom: -3px;
            border: 1px solid #dcc69c; /* Use your secondary color */
            pointer-events: none;
        }
        @media (min-width: 640px) {
            .double-border-button::before {
                top: -5px;
                left: -5px;
                right: -5px;
                bottom: -5px;
            }
        }
    `}</style>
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
}

export default CheckAvailability;
