/* eslint-disable react/no-unknown-property */
import { Link } from "react-router-dom";
import { FaSpa, FaUtensils, FaHiking, FaGlassMartiniAlt } from "react-icons/fa";

function PackageSummary() {
    // Package data
    const packages = [
        {
            id: "wellness",
            title: "Wellness Retreat",
            description:
                "Rejuvenate with our holistic spa treatments, yoga sessions, and nutritious cuisine.",
            icon: <FaSpa className="text-3xl text-secondary" />,
            duration: "3-7 days",
            price: "From $1,200",
        },
        {
            id: "culinary",
            title: "Culinary Experience",
            description:
                "Explore local flavors with cooking classes, market tours, and gourmet dining experiences.",
            icon: <FaUtensils className="text-3xl text-secondary" />,
            duration: "2-5 days",
            price: "From $950",
        },
        {
            id: "adventure",
            title: "Adventure Package",
            description:
                "Discover natural wonders with guided hikes, wildlife excursions, and waterfall treks.",
            icon: <FaHiking className="text-3xl text-secondary" />,
            duration: "3-6 days",
            price: "From $1,100",
        },
        {
            id: "romantic",
            title: "Romantic Getaway",
            description:
                "Create unforgettable moments with private dinners, couples' spa treatments and sunset cruises.",
            icon: <FaGlassMartiniAlt className="text-3xl text-secondary" />,
            duration: "2-4 days",
            price: "From $1,300",
        },
    ];

    return (
        <section className="relative py-20 md:py-32">
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-white">
                        Experience Our Packages
                    </h2>
                    <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                    <p className="max-w-2xl mx-auto text-gray-300 font-secondary font-light">
                        Discover our carefully curated packages designed to
                        provide extraordinary experiences during your stay.
                    </p>
                </div>

                {/* Packages Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                    {packages.map((pkg) => (
                        <div
                            key={pkg.id}
                            className="bg-black bg-opacity-50 border border-secondary p-6 rounded-none backdrop-blur-sm"
                        >
                            <div className="flex flex-col items-center text-center">
                                <div className="mb-4">{pkg.icon}</div>
                                <h3 className="text-xl text-white font-bold mb-2">
                                    {pkg.title}
                                </h3>
                                <p className="text-gray-300 font-secondary font-light mb-4">
                                    {pkg.description}
                                </p>
                                <div className="mt-auto">
                                    <div className="text-secondary font-light mb-1">
                                        {pkg.duration}
                                    </div>
                                    <div className="text-white font-bold mb-4">
                                        {pkg.price}
                                    </div>
                                    <Link
                                        to={`/packages/${pkg.id}`}
                                        className="inline-block px-6 py-2 border-2 text-secondary border-secondary 
                    relative font-secondary uppercase text-sm select-none double-border-button
                    hover:bg-secondary hover:bg-opacity-10 transition duration-300"
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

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

export default PackageSummary;
