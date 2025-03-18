import  { useState } from "react";
import { DownOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { CiMenuFries } from "react-icons/ci";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa";
import LandingVideo from "../../assets/Videos/videodrone.mp4";
import Logo from "../../assets/Logo/logo.PNG";
import CheckAvailabilityBar from "./CheckAvailablityBar"; // Import the new component

const LandingCover = () => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
    };

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    return (
        <div className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
            {/* Video Background */}
            <video
                autoPlay
                loop
                muted
                className="absolute w-full h-full object-cover"
            >
                <source src={LandingVideo} type="video/mp4" />
                Your browser does not support the video tag.
            </video>

            {/* Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-40"></div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex w-full absolute top-0 left-0 right-0 items-center justify-center p-2 z-20">
                <div className="flex items-center space-x-32">
                    <a href="#about" className="text-white hover:text-secondary transition">
                        About
                    </a>
                    <a href="#accommodations" className="text-white hover:text-secondary transition">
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
                    <a href="#contact" className="text-white hover:text-secondary transition">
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
                            <a href="#about" className="block text-white text-2xl" onClick={toggleMenu}>About</a>
                            <a href="#accommodations" className="block text-white text-2xl" onClick={toggleMenu}>Accommodations</a>
                            <div className="relative">
                                <button
                                    onClick={toggleDropdown}
                                    className="text-white text-2xl flex items-center justify-center gap-2 w-full"
                                >
                                    Attractions <DownOutlined />
                                </button>
                                {dropdownOpen && (
                                    <div className="mt-4 space-y-4">
                                        <a href="#attraction1" className="block text-white" onClick={toggleMenu}>Attraction 1</a>
                                        <a href="#attraction2" className="block text-white" onClick={toggleMenu}>Attraction 2</a>
                                        <a href="#attraction3" className="block text-white" onClick={toggleMenu}>Attraction 3</a>
                                    </div>
                                )}
                            </div>
                            <a href="#contact" className="block text-white text-2xl" onClick={toggleMenu}>Contact Us</a>
                        </div>
                    </div>
                )}
            </nav>

            {/* Social Media Icons */}
            {/* <div className="absolute top-0 right-0 h-full flex flex-col items-center justify-center space-y-16 pr-4 md:pr-16 z-10">
                <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-secondary transition duration-300"
                >
                    <FaFacebook className="h-6 w-6 opacity-60" />
                </a>
                <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-secondary transition duration-300"
                >
                    <FaInstagram className="h-6 w-6 opacity-60" />
                </a>
                <a
                    href="https://tiktok.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-secondary transition duration-300"
                >
                    <FaTiktok className="h-6 w-6 opacity-60" />
                </a>
            </div> */}

            {/* Hero Content */}
            <div className="relative z-10 text-center px-4">
                <p className="text-xl font-extralight uppercase text-secondary select-none rounded-full px-4 py-0 inline-block">
                    Unique Place and Luxury Dome
                </p>
                <h1 className="text-white text-4xl md:text-5xl font-bold my-3 uppercase select-none opacity-70 tracking-wide">
                    Design Your Dream Vacation
                </h1>
                {/* <button className="px-6 py-2 border-2 text-secondary border-secondary relative font-secondary uppercase text-sm select-none double-border-button">
                    Check Availability
                    <ArrowRightOutlined className="mx-2" />
                </button> */}
            </div>

           
        </div>
    );
};

export default LandingCover;