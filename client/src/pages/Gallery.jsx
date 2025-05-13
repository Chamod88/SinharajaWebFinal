import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";
import { motion, AnimatePresence } from "framer-motion"; // Make sure framer-motion is installed

const Gallery = () => {
    // State for gallery images
    const [galleryImages, setGalleryImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State for image popup
    const [selectedImage, setSelectedImage] = useState(null);

    // Get images on component mount
    useEffect(() => {
        const fetchGalleryImages = async () => {
            try {
                setLoading(true);
                // Get the base URL from environment variable
                const API_URL = import.meta.env.VITE_API_URL || "";
                const response = await axios.get(
                    `${API_URL}/api/gallery?active=true&sort=sortOrder`
                );

                if (response.data && response.data.success) {
                    setGalleryImages(response.data.data);
                } else {
                    setError("Failed to load gallery images");
                }
            } catch (err) {
                console.error("Error fetching gallery images:", err);
                setError("Unable to load gallery. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchGalleryImages();
    }, []);

    // Open image popup
    const openImagePopup = (image) => {
        setSelectedImage(image);
        // Disable scrolling on the body when popup is open
        document.body.style.overflow = "hidden";
    };

    // Close image popup
    const closeImagePopup = () => {
        setSelectedImage(null);
        // Re-enable scrolling on the body
        document.body.style.overflow = "auto";
    };

    // Handle keyboard navigation for popup
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!selectedImage) return;

            // Close on ESC key
            if (e.key === "Escape") {
                closeImagePopup();
            }

            // Navigate to previous/next image with arrow keys
            if (e.key === "ArrowLeft") {
                navigateImage(-1);
            }

            if (e.key === "ArrowRight") {
                navigateImage(1);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedImage]);

    // Function to navigate between images in the popup
    const navigateImage = (direction) => {
        if (!selectedImage || galleryImages.length <= 1) return;

        const currentIndex = galleryImages.findIndex(
            (img) => img._id === selectedImage._id
        );
        if (currentIndex === -1) return;

        let newIndex = currentIndex + direction;

        // Loop around to the beginning/end if necessary
        if (newIndex < 0) {
            newIndex = galleryImages.length - 1;
        } else if (newIndex >= galleryImages.length) {
            newIndex = 0;
        }

        setSelectedImage(galleryImages[newIndex]);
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
                        src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887395/DSC_5832_bsydrl.jpg"
                        alt="Gallery Cover"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black opacity-60"></div>
                </div>

                {/* Text Overlay */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-secondary">
                        Our Gallery
                    </h1>
                    <div className="w-24 h-1 bg-secondary mb-6"></div>
                    <p className="max-w-2xl text-lg md:text-xl font-secondary font-light">
                        Explore the beauty and elegance of Sinharaja Geo Dome
                        through our stunning image collection.
                    </p>
                </div>
            </div>

            {/* Gallery Content */}
            <div className="container mx-auto px-8 py-16">
                {/* Loading State */}
                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-12 h-12 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}

                {/* Error State */}
                {error && !loading && (
                    <div className="text-center py-20">
                        <p className="text-red-400 text-xl">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 px-6 py-2 border-2 text-secondary border-secondary hover:bg-secondary hover:bg-opacity-10 transition duration-300"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* No Images State */}
                {!loading && !error && galleryImages.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-xl text-gray-400">
                            No gallery images available at the moment.
                        </p>
                    </div>
                )}

                {/* Gallery Grid */}
                {!loading && !error && galleryImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {galleryImages.map((image) => (
                            <div
                                key={image._id}
                                className="relative overflow-hidden group aspect-square cursor-pointer"
                                onClick={() => openImagePopup(image)}
                            >
                                <img
                                    src={image.imageUrl}
                                    alt={image.name || "Gallery image"}
                                    className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity duration-300 flex items-center justify-center">
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-10 w-10 text-white"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Image Popup */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        className="fixed inset-0 z-[100] bg-black bg-opacity-90 flex items-center justify-center p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeImagePopup}
                    >
                        {/* Close button */}
                        <button
                            className="absolute top-4 right-4 md:top-6 md:right-6 text-white hover:text-secondary z-10 transition-colors duration-300"
                            onClick={closeImagePopup}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-8 w-8 md:h-10 md:w-10"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>

                        {/* Navigation buttons */}
                        {galleryImages.length > 1 && (
                            <>
                                <button
                                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-secondary z-10 transition-colors duration-300"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigateImage(-1);
                                    }}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-8 w-8 md:h-12 md:w-12"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 19l-7-7 7-7"
                                        />
                                    </svg>
                                </button>
                                <button
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-secondary z-10 transition-colors duration-300"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigateImage(1);
                                    }}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-8 w-8 md:h-12 md:w-12"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </button>
                            </>
                        )}

                        {/* Image container */}
                        <motion.div
                            className="relative max-w-full max-h-full"
                            onClick={(e) => e.stopPropagation()}
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                        >
                            <img
                                src={selectedImage.imageUrl}
                                alt={selectedImage.name || "Gallery image"}
                                className="max-w-full max-h-[85vh] object-contain rounded-lg"
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Enhanced Gallery Features */}
            <div className="container mx-auto px-16 py-12 mb-12">
                <div className="text-center mb-12">
                    <h2 className="text-2xl md:text-3xl font-bold uppercase mb-4 text-secondary">
                        Capture Your Memories
                    </h2>
                    <div className="w-16 h-1 bg-secondary mx-auto mb-6"></div>
                    <p className="max-w-2xl mx-auto text-gray-300 font-secondary font-light">
                        The perfect backdrop for your special moments and
                        unforgettable experiences.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {/* Feature 1 */}
                    <div className="bg-black bg-opacity-50 border border-secondary p-6 text-center">
                        <div className="text-secondary text-3xl mb-4">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12 mx-auto"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                />
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl text-white font-bold mb-2">
                            Professional Photography
                        </h3>
                        <p className="text-gray-300 font-secondary font-light">
                            Professional photography services available upon
                            request to capture your stay.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-black bg-opacity-50 border border-secondary p-6 text-center">
                        <div className="text-secondary text-3xl mb-4">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12 mx-auto"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl text-white font-bold mb-2">
                            Share Your Experience
                        </h3>
                        <p className="text-gray-300 font-secondary font-light">
                            Tag us in your photos on social media to be featured
                            in our gallery.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-black bg-opacity-50 border border-secondary p-6 text-center">
                        <div className="text-secondary text-3xl mb-4">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12 mx-auto"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl text-white font-bold mb-2">
                            Digital Memories
                        </h3>
                        <p className="text-gray-300 font-secondary font-light">
                            Request digital copies of your memories during your
                            stay with us.
                        </p>
                    </div>
                </div>
            </div>

            {/* Call to Action */}
            <div className="bg-primary py-16">
                <div className="container mx-auto px-8 text-center">
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-background">
                        Ready to Experience the Beauty in Person?
                    </h2>
                    <p className="text-gray-700 font-secondary font-light max-w-2xl mx-auto mb-8">
                        Book your stay at Sinharaja Geo Dome and create your own
                        gallery of unforgettable moments.
                    </p>
                    <button
                        onClick={() =>
                            window.open(
                                "https://wa.me/+94772266557?text=" +
                                    encodeURIComponent(
                                        "Hi, I'd like to book a stay at Sinharaja Geo Dome after seeing your beautiful gallery."
                                    ),
                                "_blank"
                            )
                        }
                        className="px-8 py-3 border-2 text-background border-background
                        relative font-secondary uppercase text-sm select-none
                        hover:bg-background hover:text-primary transition-all duration-300"
                    >
                        Book Your Stay
                    </button>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Gallery;
