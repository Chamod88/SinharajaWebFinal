/* eslint-disable react/no-unknown-property */
import { useState } from "react";
import { FaCalendarAlt } from "react-icons/fa";
import Image from "../assets/bg-img/bg-img.jpg";

function CheckAvailability() {
    const [checkInDate, setCheckInDate] = useState("");
    const [checkOutDate, setCheckOutDate] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        // Implement availability check logic
        console.log("Checking Availability", { checkInDate, checkOutDate });
    };

    return (
        <div className="relative w-full h-[750px] flex items-center justify-center">
            {/* Full-width background image */}
            <div className="absolute inset-0 w-full h-full">
                <img
                    src={Image}
                    alt="Luxury Room"
                    className="w-full h-full object-cover"
                />
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-80"></div>
            </div>

            {/* Centered form container */}
            <div className="relative z-10 w-full max-w-4xl mx-auto px-4">
                <div className=" p-8 md:p-12  border-secondary">
                    {/* Section Header */}
                    <div className="mb-10 text-center">
                        <h2 className="text-2xl md:text-3xl font-bold uppercase mb-4 text-secondary">
                            Check Availability
                        </h2>
                        <div className="w-20 h-1 bg-secondary mb-6 mx-auto"></div>
                        <p className="font-secondary text-sm font-extralight text-secondary">
                            Plan your perfect stay at our luxury accommodation.
                        </p>
                    </div>

                    {/* Availability Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Check-in Date */}
                            <div className="relative">
                                <label
                                    htmlFor="checkin"
                                    className="block text-md font-bold text-secondary mb-2"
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
                                        className="w-full px-4 py-3 border-2 border-secondary bg-black bg-opacity-70
                                        focus:ring-2 focus:ring-secondary focus:border-secondary 
                                        text-secondary [&::-webkit-calendar-picker-indicator]:opacity-0"
                                    />
                                    <FaCalendarAlt
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 
                                        text-secondary text-opacity-80 pointer-events-none text-xl"
                                    />
                                </div>
                            </div>

                            {/* Check-out Date */}
                            <div className="relative">
                                <label
                                    htmlFor="checkout"
                                    className="block text-md font-bold text-secondary mb-2"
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
                                        className="w-full px-4 py-3 border-2 border-secondary bg-black bg-opacity-70
                                        focus:ring-2 focus:ring-secondary focus:border-secondary 
                                        text-secondary [&::-webkit-calendar-picker-indicator]:opacity-0"
                                    />
                                    <FaCalendarAlt
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 
                                        text-secondary text-opacity-80 pointer-events-none text-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-10">
                            <button
                                type="submit"
                                className="w-full px-6 py-3 border-2 text-secondary border-secondary 
                                relative font-secondary uppercase text-sm select-none double-border-button
                                hover:bg-secondary hover:bg-opacity-10 transition duration-300"
                            >
                                Check Availability
                                {/* Double Border Effect */}
                                <style>{`
                                    .double-border-button::before {
                                        content: "";
                                        position: absolute;
                                        top: -5px;
                                        left: -5px;
                                        right: -5px;
                                        bottom: -5px;
                                        border: 1px solid #dcc69c; /* Use your secondary color */
                                        pointer-events: none;
                                    }
                                `}</style>
                            </button>
                        </div>
                    </form>

                    {/* Additional Information */}
                    <div className="mt-12 text-center">
                        <p className="font-secondary text-sm text-secondary">
                            Need help booking? Call us at
                            <span className="font-semibold ml-2">
                                +94 XX XXX XXXX
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CheckAvailability;