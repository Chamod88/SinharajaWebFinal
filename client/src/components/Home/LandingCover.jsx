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
                            Gallery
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
                                    href="#gallery"
                                    className="block text-white text-2xl"
                                    onClick={toggleMenu}
                                >
                                    Gallery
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
                            onClick={() =>
                                window.open(
                                    "https://wa.me/+94772266557?text=" +
                                        encodeURIComponent(
                                            "Hi, I would like to inquire about booking a dome."
                                        ),
                                    "_blank"
                                )
                            }
                            className="w-40 md:w-48 px-4 md:px-6 py-1 border-2 text-background border-secondary bg-secondary relative font-secondary uppercase text-xs md:text-sm select-none double-border-button hover:bg-transparent hover:text-secondary transition-all duration-300 flex items-center justify-center gap-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="inline-block"
                            >
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                            Book Now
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
