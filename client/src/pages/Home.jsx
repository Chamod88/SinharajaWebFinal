/* eslint-disable no-unused-vars */
import { useState, useEffect, lazy, Suspense } from "react";
import LandingCover from "../components/Home/LandingCover";
import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";

// Import regular icons that are used immediately
import LightingIcon from "../assets/Icons/lighitings.png";
import PoolIcon from "../assets/Icons/swimming.png";
import BgImg from "../assets/bg-img/bg-1.png";
import Food1 from "../assets/Icons/food-1.png";
import Food2 from "../assets/Icons/food-2.png";
import Food3 from "../assets/Icons/food-3.png";

// Lazy load components that aren't needed immediately
const Facilities = lazy(() => import("../components/Home/Facilities"));
const Gallery = lazy(() => import("../components/Home/Gallery"));
const ClientTestimonials = lazy(() => import("../components/Home/Testamonial"));
const FeatureSection = lazy(() => import("../components/Home/FeatureSection"));
const CheckAvailability = lazy(() => import("../components/CheckAvailability"));
const Packages = lazy(() => import("../components/Home/Packages"));

// Pre-load image arrays (smaller in size than components)
const roomImages = [
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887528/DSC_5785_x5il7s.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887509/DSC_5793_phh4ep.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887395/DSC_5832_bsydrl.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887401/DSC_5810_yqjaa3.jpg",
    },
];

const foodImages = [
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887547/DSC_5874_hhlibh.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887645/DSC_7039_ezij5s.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887638/DSC_7037_sqfvqa.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/q_auto,f_auto,w_800/v1742887545/DSC_5882_lthlu7.jpg",
    },
];

// Use a custom loading component for lazy-loaded sections
const SectionLoader = () => (
    <div className="flex justify-center items-center py-10">
        <div className="w-10 h-10 border-4 border-secondary rounded-full border-t-transparent animate-spin"></div>
    </div>
);

function Home() {
    const [showNavbar, setShowNavbar] = useState(false);
    const [pageLoaded, setPageLoaded] = useState(false);

    // Handle scroll to show/hide navbar
    useEffect(() => {
        const handleScroll = () => {
            // Show navbar when scrolled past threshold
            if (window.scrollY > 800) {
                setShowNavbar(true);
            } else {
                setShowNavbar(false);
            }
        };

        // Initial check
        handleScroll();

        // Add scroll event listener
        window.addEventListener("scroll", handleScroll);

        // Track when page is fully loaded
        window.addEventListener("load", () => {
            setPageLoaded(true);
        });

        // Set a fallback timeout in case load event doesn't fire
        const loadTimeout = setTimeout(() => {
            setPageLoaded(true);
        }, 3000);

        // Clean up event listeners and timeout
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("load", () => setPageLoaded(true));
            clearTimeout(loadTimeout);
        };
    }, []);

    // Intersection Observer to lazy load components when they come into view
    useEffect(() => {
        const observerOptions = {
            root: null,
            rootMargin: "100px", // Load when within 100px of viewport
            threshold: 0.1,
        };

        const loadImages = (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const dataSrc = img.getAttribute("data-src");
                    if (dataSrc) {
                        img.src = dataSrc;
                        img.removeAttribute("data-src");
                        observer.unobserve(img);
                    }
                }
            });
        };

        const imgObserver = new IntersectionObserver(
            loadImages,
            observerOptions
        );

        // Find and observe all images with data-src attribute
        document.querySelectorAll("img[data-src]").forEach((img) => {
            imgObserver.observe(img);
        });

        return () => {
            imgObserver.disconnect();
        };
    }, [pageLoaded]);

    return (
        <>
            {/* Navbar with visibility controlled by scroll position */}
            <div
                className={`transition-transform duration-300 fixed top-0 left-0 right-0 z-50 ${
                    showNavbar ? "translate-y-0" : "-translate-y-full"
                }`}
            >
                <Navbar />
            </div>

            {/* Landing Cover */}
            <LandingCover />

            {/* Rest of your content */}
            <div className="relative mx-auto flex flex-col gap-5 md:gap-20 mb-10">
                <img
                    src={BgImg}
                    className="absolute z-0 opacity-40"
                    alt="Background texture"
                />

                <div className="container mx-auto pt-20 px-6 md:px-0">
                    <p className="font-secondary font-normal text-sm text-secondary w-full md:w-1/2 mx-auto text-center opacity-90">
                        Discover a sanctuary where timeless luxury meets
                        unparalleled comfort. Nestled in the heart of Sri
                        Lanka&apos;s, our hotel is more than just a
                        destination&mdash;it&apos;s an experience. From
                        meticulously designed rooms to world-class amenities,
                        every detail is crafted to elevate your stay.
                    </p>
                </div>
                {/* Lazy-loaded components */}
                <Suspense fallback={<SectionLoader />}>
                    <div className="most-luxury-section">
                        <FeatureSection
                            title={
                                <>
                                    Most Luxury & <br /> Forest View Dome
                                </>
                            }
                            description="Experience the perfect blend of comfort and nature. Enjoy breathtaking views, premium amenities, and a serene atmosphere for an unforgettable stay."
                            features={[
                                {
                                    icon: LightingIcon,
                                    text: "The Best Lighting",
                                },
                                { icon: PoolIcon, text: "The Best Swimming" },
                            ]}
                            images={roomImages.slice(0, 4)}
                            accentColor="secondary"
                            textColor="secondary"
                        />
                    </div>
                </Suspense>

                <Suspense fallback={<SectionLoader />}>
                    <FeatureSection
                        title={<>Fine Dining Experience</>}
                        description="Indulge in exceptional flavors at our restaurant where our master chefs craft exquisite dishes using fresh, locally-sourced ingredients."
                        features={[
                            { icon: Food2, text: "Our Gourmet Restaurant" },
                            { icon: Food3, text: "Poolside Dining" },
                        ]}
                        images={foodImages.slice(0, 4)} // Limit number of images loaded
                        isReversed={true}
                        accentColor="secondary"
                        textColor="secondary"
                    />
                </Suspense>

                <Suspense fallback={<SectionLoader />}>
                    <Facilities />
                </Suspense>

                <Suspense fallback={<SectionLoader />}>
                    <div className="check-availability-section">
                        <CheckAvailability />
                    </div>
                </Suspense>

                <Suspense fallback={<SectionLoader />}>
                    <Gallery />
                </Suspense>
            </div>

            <div className="bg-white">
                <Suspense fallback={<SectionLoader />}>
                    <Packages />
                </Suspense>
            </div>

            <Suspense fallback={<SectionLoader />}>
                <ClientTestimonials />
            </Suspense>

            <Footer />
        </>
    );
}

export default Home;
