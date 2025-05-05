
import { useState} from "react";

import { CiMenuFries } from "react-icons/ci";
import Logo from "../../assets/Logo/logo.png";
import LoadingScreen from "./LandingScreen";
import CoverVideo from "./CoverVideo";

const LandingCover = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };
   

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
                {/* Background Video */}
                <CoverVideo />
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
