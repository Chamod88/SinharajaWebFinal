/* eslint-disable no-unused-vars */
import { useState, useRef } from "react";
import { DownOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { CiMenuFries } from "react-icons/ci";
import ReactPlayer from "react-player";
import Logo from "../../assets/Logo/logo.PNG";

const LandingCover = () => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [videoLoaded, setVideoLoaded] = useState(false);
    const playerRef = useRef(null);

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
    };

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    // Set playback rate when player is ready
    const handleReady = () => {
        setVideoLoaded(true);
        if (playerRef.current) {
            // Access the internal player instance
            const player = playerRef.current.getInternalPlayer();
            // If it's a Vimeo player, we can set the playback rate
            if (player && player.setPlaybackRate) {
                player.setPlaybackRate(0.75); // Set to half speed
            }
        }
    };

    return (
        <div className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
            {/* Video Background with ReactPlayer */}
            <div className="absolute inset-0 w-full h-full">
                <div className="w-full h-full pointer-events-none">
                    <ReactPlayer
                        ref={playerRef}
                        url="https://vimeo.com/1068956045/4d2f0c6ba3" // Replace with your actual Vimeo video URL
                        playing={true}
                        loop={true}
                        muted={true}
                        width="100%"
                        height="100%"
                        onReady={handleReady}
                        onError={(e) => console.error("Video error:", e)}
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
                </div>
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex w-full absolute top-0 left-0 right-0 items-center justify-center p-2 z-20">
                <div className="flex items-center space-x-32">
                    <a
                        href="#about"
                        className="text-white hover:text-secondary transition"
                    >
                        About
                    </a>
                    <a
                        href="#accommodations"
                        className="text-white hover:text-secondary transition"
                    >
                        Accommodations
                    </a>
                    <img src={Logo} alt="Logo" className="h-28" />
                    <div className="relative">
                        <button
                            onClick={toggleDropdown}
                            className="text-white flex items-center gap-1 hover:text-secondary transition"
                        >
                            Attractions <DownOutlined className="w-3" />
                        </button>
                        {dropdownOpen && (
                            <div className="absolute mt-2 left-1/2 transform -translate-x-1/2 w-48 rounded-md shadow-lg backdrop-filter backdrop-blur-sm bg-white bg-opacity-10 flex flex-col items-center">
                                <a
                                    href="#attraction1"
                                    className="block px-4 py-4 text-white hover:bg-gray-100 hover:bg-opacity-50 w-full text-center"
                                >
                                    Attraction 1
                                </a>
                                <a
                                    href="#attraction2"
                                    className="block px-4 py-2 text-white hover:bg-gray-100 hover:bg-opacity-50 w-full text-center"
                                >
                                    Attraction 2
                                </a>
                                <a
                                    href="#attraction3"
                                    className="block px-4 py-2 text-white hover:bg-gray-100 hover:bg-opacity-50 w-full text-center"
                                >
                                    Attraction 3
                                </a>
                            </div>
                        )}
                    </div>
                    <a
                        href="#contact"
                        className="text-white hover:text-secondary transition"
                    >
                        Contact Us
                    </a>
                </div>
            </nav>

            {/* Mobile Navigation */}
            <nav className="md:hidden w-full absolute top-0 p-4 z-20 flex justify-between items-center">
                <img src={Logo} alt="Logo" className="h-12" />
                <CiMenuFries
                    className="text-white h-8 cursor-pointer"
                    onClick={toggleMenu}
                />
                {menuOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-90 z-30 flex flex-col items-center justify-center">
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
            <div className="relative z-10 text-center ">
                <p className="text-md font-noraml uppercase text-secondary select-none rounded-full inline-block font-secondary -mb-4">
                    Unique Place and Luxury Dome
                </p>
                <h1 className="text-white text-4xl md:text-5xl font-bold uppercase select-none opacity-70 tracking-wide mb-8">
                    Design Your Dream Vacation
                </h1>
                <div className="flex items-center justify-center space-x-4">
                    <button className="w-48 px-6 py-1 border-2 text-background border-secondary bg-secondary relative font-secondary uppercase text-sm select-none double-border-button">
                        Discover More
                        {/* <ArrowRightOutlined className="mx-2" /> */}
                    </button>
                    <button className="w-48 px-6 py-1 border-2 text-secondary border-secondary relative font-secondary uppercase text-sm select-none double-border-button">
                        Check Availability
                        {/* <ArrowRightOutlined className="mx-2" /> */}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LandingCover;
