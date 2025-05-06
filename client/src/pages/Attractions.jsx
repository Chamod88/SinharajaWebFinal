import { useState } from "react";
import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";
import { motion } from "framer-motion";

const Attractions = () => {
    // State for selected attraction
    const [selectedAttraction, setSelectedAttraction] = useState("sinharaja");

    // Attraction data with images and descriptions
    const attractions = {
        sinharaja: {
            title: "Sinharaja Rain Forest",
            subtitle: "UNESCO World Heritage Site",
            description: "Sinharaja Forest Reserve is a national park and a biodiversity hotspot in Sri Lanka. It is one of the few virgin rainforests left in the country and is named a World Biosphere Reserve and World Heritage Site by UNESCO. Spanning approximately 11,000 hectares, Sinharaja is home to over 50% of Sri Lanka's endemic species of mammals, butterflies, and many varieties of insects, reptiles, and rare amphibians.",
            mainImage: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1746569608/LK74480100-03-E-1280-720_igxjmp.jpg",
            secondaryImage:"https://res.cloudinary.com/dbt6p4l0x/image/upload/v1746570029/Do13-jungle-hiking_iw8q2f.jpg",
            distance: "Just 5 km from our property",
            activities: ["Guided hiking trails", "Wildlife spotting", "Bird watching", "Photography tours"]
        },
        
    
        lankagama: {
            title: "Lankagama",
            subtitle: "Gateway to Sinharaja's Hidden Wonders",
            description: "Lankagama is a serene village nestled on the southern edge of the Sinharaja Rainforest, offering a tranquil escape into nature's embrace. This remote hamlet is renowned for its lush landscapes, cascading waterfalls like Duwili Ella, and rich biodiversity, making it a haven for eco-tourists and nature enthusiasts. Visitors can explore the verdant trails, experience the local culture, and immerse themselves in the pristine beauty that Lankagama has to offer",
            mainImage: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1746571617/water-falls_gapefb.jpg",
            secondaryImage: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1746571616/lankagama-duwili-ella-fall-could-be-accessed-either-deniyaya-galle-neluwa-area-track-to-fall-255164807_mpbslm.webp",
            distance: "Approximately 7 km from our property",
            activities: ["Guided rainforest treks", "Waterfall exploration", "Bird watching and Cultural village tours", "Traditional Sri Lankan cooking classes"]
        }
    };

    // Animation variants for smooth transitions
    const fadeIn = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.5 } }
    };

    return (
        <div className="min-h-screen bg-background text-white">
            {/* Fixed Navbar */}
            <div className="fixed top-0 w-full z-50">
                <Navbar />
            </div>

            {/* Hero Section with Cover Image */}
            <div className="pt-20 relative h-[500px] md:h-[600px]">
                {/* Cover Image with Overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1746569608/LK74480100-03-E-1280-720_igxjmp.jpg"
                        alt="Attractions Cover"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black opacity-60"></div>
                </div>

                {/* Text Overlay */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-secondary">
                        Explore Nearby Attractions
                    </h1>
                    <div className="w-24 h-1 bg-secondary mb-6"></div>
                    <p className="max-w-2xl text-lg md:text-xl font-secondary font-light">
                        Discover the natural wonders and cultural experiences surrounding Sinharaja Geo Dome
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-24 mb-16">
                {/* Attraction Selection */}
                <div className="mb-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
                        {Object.entries(attractions).map(([key, attraction]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedAttraction(key)}
                                className={`py-4 px-6 border-2 text-white font-secondary uppercase text-sm transition-all duration-300 ${
                                    selectedAttraction === key
                                        ? "border-secondary bg-secondary bg-opacity-20 text-secondary"
                                        : "border-gray-600 hover:border-secondary hover:text-secondary"
                                }`}
                            >
                                {attraction.title}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Attraction Display */}
                <motion.div
                    key={selectedAttraction}
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                    className="max-w-6xl mx-auto"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                        {/* Main Image */}
                        <div className="h-[400px] md:h-[500px] overflow-hidden rounded-lg">
                            <img
                                src={attractions[selectedAttraction].mainImage}
                                alt={attractions[selectedAttraction].title}
                                className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                            />
                        </div>

                        {/* Description */}
                        <div className="flex flex-col justify-center">
                            <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-2">
                                {attractions[selectedAttraction].title}
                            </h2>
                            <h3 className="text-xl text-gray-300 font-secondary mb-6">
                                {attractions[selectedAttraction].subtitle}
                            </h3>
                            <p className="text-gray-300 font-secondary font-light mb-6 leading-relaxed">
                                {attractions[selectedAttraction].description}
                            </p>
                            
                            <div className="bg-black bg-opacity-30 border border-secondary p-6 rounded-sm mb-6">
                                <div className="flex items-center mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <p className="text-secondary font-secondary">
                                        {attractions[selectedAttraction].distance}
                                    </p>
                                </div>
                                
                                <h4 className="text-white font-bold mb-2">Popular Activities:</h4>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {attractions[selectedAttraction].activities.map((activity, index) => (
                                        <li key={index} className="flex items-center">
                                            <span className="text-secondary mr-2">•</span>
                                            <span className="text-gray-300 font-secondary font-light">{activity}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                           
                        </div>
                    </div>
                    
                    {/* Secondary Image and Blog Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-16">
                        {/* Blog Content */}
                        <div className="order-2 lg:order-1 flex flex-col justify-center">
                            <h3 className="text-2xl md:text-3xl font-bold text-secondary mb-6">
                                Plan Your Visit
                            </h3>
                            
                            <div className="bg-black bg-opacity-30 p-6 rounded-sm mb-6">
                                <h4 className="text-white font-bold mb-4">Best Time to Visit</h4>
                                <p className="text-gray-300 font-secondary font-light mb-6 leading-relaxed">
                                    The ideal time to visit {attractions[selectedAttraction].title} is during the dry season from January to March and August to September. These months offer the most favorable weather conditions for outdoor activities and sightseeing.
                                </p>
                                
                                <h4 className="text-white font-bold mb-4">What to Bring</h4>
                                <ul className="text-gray-300 font-secondary font-light mb-6 space-y-2">
                                    <li className="flex items-center">
                                        <span className="text-secondary mr-2">•</span>
                                        Comfortable walking shoes
                                    </li>
                                    <li className="flex items-center">
                                        <span className="text-secondary mr-2">•</span>
                                        Light, breathable clothing
                                    </li>
                                    <li className="flex items-center">
                                        <span className="text-secondary mr-2">•</span>
                                        Sun protection (hat, sunscreen)
                                    </li>
                                    <li className="flex items-center">
                                        <span className="text-secondary mr-2">•</span>
                                        Reusable water bottle
                                    </li>
                                    <li className="flex items-center">
                                        <span className="text-secondary mr-2">•</span>
                                        Camera for memorable moments
                                    </li>
                                </ul>
                            </div>
                            
                            <p className="text-gray-300 font-secondary font-light leading-relaxed">
                                Our staff can arrange guided tours, transportation, and all necessary preparations to ensure you have an unforgettable experience at {attractions[selectedAttraction].title}. Simply inquire at our reception desk or contact us in advance to customize your visit.
                            </p>
                        </div>
                        
                        {/* Secondary Image */}
                        <div className="order-1 lg:order-2 h-[400px] md:h-[500px] overflow-hidden rounded-lg">
                            <img
                                src={attractions[selectedAttraction].secondaryImage}
                                alt={`${attractions[selectedAttraction].title} - Additional View`}
                                className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                            />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Call to Action */}
            <div className="bg-primary py-16">
                <div className="container mx-auto px-8 text-center">
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-background">
                        Ready to Explore These Amazing Attractions?
                    </h2>
                    <p className="text-gray-700 font-secondary font-light max-w-2xl mx-auto mb-8">
                        Book your stay at Sinharaja Geo Dome and let us help you create an unforgettable journey through the natural and cultural wonders of Sri Lanka.
                    </p>
                    <button
                        onClick={() =>
                            window.open(
                                "https://wa.me/+94772266557?text=" +
                                    encodeURIComponent(
                                        "Hi, I'd like to book a stay at Sinharaja Geo Dome and explore the nearby attractions."
                                    ),
                                "_blank"
                            )
                        }
                        className="px-8 py-3 border-2 text-background border-background
                        relative font-secondary uppercase text-sm select-none
                        hover:bg-background hover:text-primary transition-all duration-300"
                    >
                        Book Your Adventure
                    </button>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Attractions;