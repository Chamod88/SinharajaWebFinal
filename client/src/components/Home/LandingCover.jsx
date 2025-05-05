/* eslint-disable no-unused-vars */
/* eslint-disable no-unused-vars */
/* eslint-disable no-unused-vars */
import { useState, useRef, useEffect } from "react";
import { DownOutlined } from "@ant-design/icons";
import { CiMenuFries } from "react-icons/ci";
import ReactPlayer from "react-player/lazy"; // Use lazy-loaded version
import Logo from "../../assets/Logo/logo.png";
import LoadingScreen from "./LandingScreen";

// Import a static placeholder image - you should add this to your assets
// This should be a compressed, optimized image that resembles your video's first frame
import VideoPlaceholder from "../../assets/bg-img/bg-img.jpg"; // Add this file to your project

const LandingCover = () => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showVideo, setShowVideo] = useState(false);
    const [placeholderFaded, setPlaceholderFaded] = useState(false);
    const playerRef = useRef(null);

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
    };

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    // Set a timeout to show video after the main loading is complete
    useEffect(() => {
        // When loading screen is dismissed, start loading the video
        if (!isLoading) {
            // Delay video loading slightly to prioritize UI rendering first
            const videoTimer = setTimeout(() => {
                setShowVideo(true);
            }, 300);

            return () => clearTimeout(videoTimer);
        }
    }, [isLoading]);

    // Handle video ready state
    const handleReady = () => {
        console.log("Video is ready to play");
        setVideoLoaded(true);

        // Apply playback rate and fade out placeholder
        setTimeout(() => {
            if (playerRef.current) {
                const player = playerRef.current.getInternalPlayer();
                if (player && player.setPlaybackRate) {
                    player.setPlaybackRate(0.75);
                }
            }

            // Fade out the placeholder image
            setPlaceholderFaded(true);
        }, 100);
    };

    // Handle buffer start
    const handleBuffer = () => {
        console.log("Video is buffering");
    };

    // Handle video playback errors
    const handleError = (error) => {
        console.error("Video playback error:", error);
        // Keep placeholder visible if video fails
        setPlaceholderFaded(false);
    };

    // Preload video URL to warm up connection
    useEffect(() => {
        // Create a link prefetch element for the video domain
        const linkElement = document.createElement("link");
        linkElement.rel = "preconnect";
        linkElement.href = "https://player.vimeo.com";
        document.head.appendChild(linkElement);

        return () => {
            document.head.removeChild(linkElement);
        };
    }, []);

    const scrollToFeatureSection = () => {
        const featureSection = document.querySelector(".most-luxury-section");
        if (featureSection) {
            featureSection.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    const scrollToCheckAvailability = () => {
        const checkAvailabilitySection = document.querySelector(
            ".check-availability-section"
        );
        if (checkAvailabilitySection) {
            checkAvailabilitySection.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    return (
        <>
            {/* Loading Screen Component */}
            <LoadingScreen isLoading={isLoading} setIsLoading={setIsLoading} />

            <div className="relative h-screen flex flex-col items-center justify-center overflow-hidden landing-cover">
                {/* Static Placeholder Image - always visible initially */}
                <div
                    className={`absolute inset-0 w-full h-full transition-opacity duration-1000 z-10 ${
                        placeholderFaded ? "opacity-0" : "opacity-100"
                    }`}
                >
                    <img
                        src={VideoPlaceholder}
                        alt="Sinharaja Geo Dome"
                        className="w-full h-full object-cover"
                    />
                </div>
                {/* Video Background - loaded conditionally */}
                <div className="absolute inset-0 w-full h-full">
                    <div className="w-full h-full pointer-events-none">
                        {showVideo && (
                            <ReactPlayer
                                ref={playerRef}
                                url="https://vimeo.com/1068956045/4d2f0c6ba3"
                                playing={true}
                                loop={true}
                                muted={true}
                                width="100%"
                                height="100%"
                                playsinline={true}
                                onReady={handleReady}
                                onBuffer={handleBuffer}
                                onError={handleError}
                                config={{
                                    vimeo: {
                                        playerOptions: {
                                            background: true,
                                            responsive: true,
                                            autoplay: true,
                                            controls: false,
                                            title: false,
                                            byline: false,
                                            portrait: false,
                                            playsinline: true,
                                            autopause: false,
                                            dnt: true, // Do Not Track
                                            quality: "auto", // Let Vimeo adjust quality based on connection
                                        },
                                    },
                                }}
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    objectFit: "cover",
                                }}
                            />
                        )}
                    </div>
                </div>
                Overlay
                <div className="absolute inset-0 bg-black bg-opacity-5 z-20"></div>
                {/* Desktop Navigation */}
                <nav className="hidden md:flex w-full absolute top-2 left-0 right-0 items-center justify-center p-2 z-30">
                    <div className="flex items-center space-x-32">
                        <a
                            href="about"
                            className="text-white text-base uppercase hover:text-secondary transition"
                        >
                            About Dome
                        </a>
                        <a
                            href="#accommodations"
                            className="text-white hover:text-secondary transition text-base uppercase"
                        >
                            Accommodations
                        </a>
                        <img src={Logo} alt="Logo" className="w-24" />
                        <a
                            href="#accommodations"
                            className="text-white hover:text-secondary transition text-base uppercase"
                        >
                            Attractions
                        </a>

                        <a
                            href="#contact"
                            className="text-white hover:text-secondary transition text-base uppercase"
                        >
                            Contact Us
                        </a>
                    </div>
                </nav>
                {/* Mobile Navigation */}
                <nav className="md:hidden w-full absolute top-0 p-4 z-30 flex justify-between items-center">
                    <img src={Logo} alt="Logo" className="h-12" />
                    <CiMenuFries
                        className="text-white h-8 cursor-pointer"
                        onClick={toggleMenu}
                    />
                    {menuOpen && (
                        <div className="fixed inset-0 bg-black bg-opacity-90 z-40 flex flex-col items-center justify-center">
                            <button
                                className="absolute top-4 right-4 text-white"
                                onClick={toggleMenu}
                            >
                                ✕
                            </button>
                            <div className="space-y-6 text-center">
                                <a
                                    href="#about"
                                    className="block text-white text-2xl"
                                    onClick={toggleMenu}
                                >
                                    About
                                </a>
                                <a
                                    href="#accommodations"
                                    className="block text-white text-2xl"
                                    onClick={toggleMenu}
                                >
                                    Accommodations
                                </a>
                                <div className="relative">
                                    <button
                                        onClick={toggleDropdown}
                                        className="text-white text-2xl flex items-center justify-center gap-2 w-full"
                                    >
                                        Attractions <DownOutlined />
                                    </button>
                                    {dropdownOpen && (
                                        <div className="mt-4 space-y-4">
                                            <a
                                                href="#attraction1"
                                                className="block text-white"
                                                onClick={toggleMenu}
                                            >
                                                Attraction 1
                                            </a>
                                            <a
                                                href="#attraction2"
                                                className="block text-white"
                                                onClick={toggleMenu}
                                            >
                                                Attraction 2
                                            </a>
                                            <a
                                                href="#attraction3"
                                                className="block text-white"
                                                onClick={toggleMenu}
                                            >
                                                Attraction 3
                                            </a>
                                        </div>
                                    )}
                                </div>
                                <a
                                    href="#contact"
                                    className="block text-white text-2xl"
                                    onClick={toggleMenu}
                                >
                                    Contact Us
                                </a>
                            </div>
                        </div>
                    )}
                </nav>
                {/* Hero Content */}
                <div className="relative z-30 text-center">
                    <p className="text-md font-noraml uppercase text-secondary select-none rounded-full inline-block font-secondary -mb-4">
                        Unique Place and Luxury Dome
                    </p>
                    <h1 className="text-white text-4xl md:text-5xl font-bold uppercase select-none opacity-70 tracking-wide mb-8">
                        Design Your Dream Vacation
                    </h1>
                    <div className="flex items-center justify-center space-x-4">
                        <button
                            onClick={scrollToFeatureSection}
                            className="w-48 px-6 py-1 border-2 text-background border-secondary bg-secondary relative font-secondary uppercase text-sm select-none double-border-button hover:bg-transparent hover:text-secondary transition-all duration-300"
                        >
                            Discover More
                        </button>
                        <button
                            onClick={scrollToCheckAvailability}
                            className="w-48 px-6 py-1 border-2 text-secondary border-secondary relative font-secondary uppercase text-sm select-none double-border-button hover:bg-secondary hover:text-background transition-all duration-300"
                        >
                            Check Availability
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default LandingCover;
