/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unknown-property */
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaSpa, FaUtensils, FaHiking, FaGlassMartiniAlt } from "react-icons/fa";

// Create a packageService in your API service file
// This assumes you have a similar structure as your availability service
const packageService = {
  getPackages: async (queryParams = {}) => {
    const API_URL = import.meta.env.VITE_API_URL || "";
    // Filter to only active packages by default
    const url = `${API_URL}/api/packages?active=true`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch packages');
    }
    return response.json();
  }
};

function Packages() {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Icons mapping for different package types
    const iconMapping = {
        "wellness": <FaSpa className="text-3xl text-secondary" />,
        "culinary": <FaUtensils className="text-3xl text-secondary" />,
        "adventure": <FaHiking className="text-3xl text-secondary" />,
        "romantic": <FaGlassMartiniAlt className="text-3xl text-secondary" />,
        // Default icon if packageId doesn't match
        "default": <FaSpa className="text-3xl text-secondary" />
    };

    useEffect(() => {
        const fetchPackages = async () => {
            try {
                setLoading(true);
                const response = await packageService.getPackages();
                
                if (response.success && response.data) {
                    setPackages(response.data);
                } else {
                    setError("Failed to load packages");
                }
            } catch (err) {
                console.error("Error fetching packages:", err);
                setError("Unable to load packages. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchPackages();
    }, []);

    // Helper to get the appropriate icon
    const getIcon = (packageId) => {
        // Look for the packageId in our mapping
        return iconMapping[packageId] || iconMapping.default;
    };

    // Helper to format price
    const formatPrice = (price, priceType) => {
        switch(priceType) {
            case 'perNight':
                return `LKR ${price} per night`;
            case 'perStay':
                return `LKR ${price} per stay`;
            case 'perPerson':
                return `LKR ${price} per person`;
            default:
                return `LKR ${price}`;
        }
    };

    return (
        <section className="relative py-20 md:py-32">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-background">
                        Experience Our Packages
                    </h2>
                    <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                    <p className="max-w-2xl mx-auto text-gray-700 font-secondary font-light">
                        Discover our carefully curated packages designed to
                        provide extraordinary experiences during your stay.
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-10">
                        <div className="w-10 h-10 border-2 border-secondary border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="mt-4 text-gray-600">Loading packages...</p>
                    </div>
                )}

                {/* Error State */}
                {error && !loading && (
                    <div className="text-center py-10">
                        <p className="text-red-500">{error}</p>
                    </div>
                )}

                {/* No Packages Found */}
                {!loading && !error && packages.length === 0 && (
                    <div className="text-center py-10">
                        <p className="text-gray-600">No packages available at the moment.</p>
                    </div>
                )}

                {/* Packages Grid */}
                {!loading && !error && packages.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                        {packages.map((pkg) => (
                            <div
                                key={pkg._id}
                                className="bg-background border border-secondary p-6 rounded-none backdrop-blur-sm"
                            >
                                <div className="flex flex-col items-center text-center mb-8 ">
                                    <div className="mb-4">{getIcon(pkg.packageId)}</div>
                                    <h3 className="text-xl text-white font-bold mb-2">
                                        {pkg.title}
                                    </h3>
                                    <p className="text-gray-300 font-secondary font-light mb-4">
                                        {pkg.description}
                                    </p>
                                    <div className="mt-auto">
                                        <div className="text-secondary font-light mb-1">
                                            {pkg.includes && pkg.includes.length > 0 ? pkg.includes.slice(0, 2).join(', ') : ''}
                                        </div>
                                        <div className="text-white font-secondary font-semibold mb-4 mt-4 absolute bottom-0 left-0 right-0 text-center">
                                            {formatPrice(pkg.price, pkg.priceType)}
                                        </div>
                                        {/* <Link
                                            to={`/packages/${pkg.packageId}`}
                                            className="inline-block px-6 py-2 border-2 text-secondary border-secondary 
                                            relative font-secondary uppercase text-sm select-none double-border-button
                                            hover:bg-secondary hover:bg-opacity-10 transition duration-300"
                                        >
                                            View Details
                                        </Link> */}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* View All Button */}
                <div className="text-center mt-16">
                    <Link
                        to="/packages"
                        className="inline-block px-8 py-3 border-2 text-secondary border-secondary 
                        relative font-secondary uppercase text-sm select-none double-border-button
                        hover:bg-secondary hover:bg-opacity-10 transition duration-300"
                    >
                        View All Packages
                        {/* Double Border Effect */}
                        <style jsx>{`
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
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default Packages;