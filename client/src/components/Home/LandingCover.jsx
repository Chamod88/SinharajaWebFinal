import { useState, useEffect } from "react";
import { CiMenuFries } from "react-icons/ci";
import Logo from "../../assets/Logo/new-logo.PNG";
import LoadingScreen from "./LandingScreen";
import CoverVideo from "./CoverVideo";

const LandingCover = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    useEffect(() => {
        if (menuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
        }

        // Cleanup on unmount
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [menuOpen]);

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
               
                <nav className="md:hidden w-full absolute top-0 px-6 py-6 z-30 flex justify-between items-center">
                    <img src={Logo} alt="Logo" className="h-14" />{" "}
                    {/* Increased from h-12 to h-16 */}
                    <CiMenuFries
                        className="text-white h-6 w-6 cursor-pointer" /* Increased from h-8 to h-10 and added w-10 */
                        onClick={toggleMenu}
                    />
                    {menuOpen && (
                        <div className="fixed h-screen w-full inset-0 bg-background z-40 flex flex-col items-center justify-center">
                            <button
                                className="absolute top-8 right-10 text-white text-3xl" /* Added text-3xl for larger X button */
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
                                    href="#accommodations"
                                    className="block text-white text-2xl"
                                    onClick={toggleMenu}
                                >
                                    Attractions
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
                <div className="absolute z-10 text-center px-4 md:px-0">
                    <p className="text-sm md:text-md font-noraml uppercase text-secondary select-none rounded-full inline-block font-secondary -mb-2 md:-mb-4">
                        Unique Place and Luxury Dome
                    </p>
                    <h1 className="text-white text-3xl md:text-4xl lg:text-5xl font-bold uppercase select-none opacity-70 tracking-wide mb-6 md:mb-8">
                        Design Your Dream Vacation
                    </h1>
                    <div className="flex flex-col md:flex-row items-center justify-center md:space-x-4 space-y-4 md:space-y-0">
                        <button
                            onClick={scrollToFeatureSection}
                            className="w-40 md:w-48 px-4 md:px-6 py-1 border-2 text-background border-secondary bg-secondary relative font-secondary uppercase text-xs md:text-sm select-none double-border-button hover:bg-transparent hover:text-secondary transition-all duration-300"
                        >
                            Discover More
                        </button>
                        <button
                            onClick={scrollToCheckAvailability}
                            className="w-40 md:w-48 px-4 md:px-6 py-1 border-2 text-secondary border-secondary relative font-secondary uppercase text-xs md:text-sm select-none double-border-button hover:bg-secondary hover:text-background transition-all duration-300"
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
