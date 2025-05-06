import { useState, useEffect } from "react";
import { CiMenuFries } from "react-icons/ci";
import { Link } from "react-router-dom";
import Logo from "../../assets/Logo/logo.PNG"; // Update path to your logo

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    // Add effect to control body overflow
    useEffect(() => {
        if (menuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
        }

        // Cleanup function
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [menuOpen]);

    return (
        // In Navbar.jsx, ensure there are no pointer-events disabled:
        <nav className="w-full top-0 left-0 right-0 z-50 bg-background border-b-2 border-secondary border-opacity-35">
            {/* Desktop Navigation */}
            <div className="hidden md:flex w-full items-center justify-between px-16 py-4">
                {/* Logo on Left */}
                <div className="flex items-center">
                    <Link to="/">
                        <img src={Logo} alt="Logo" className="h-16" />
                    </Link>
                </div>

                {/* Navigation Links in Middle */}
                <div className="flex items-center space-x-10">
                    <Link
                        to="/"
                        className="text-white hover:text-secondary transition uppercase text-sm"
                    >
                        Home
                    </Link>
                    <Link
                        to="/about"
                        className="text-white hover:text-secondary transition uppercase text-sm"
                    >
                        About
                    </Link>
                    <Link
                        to="/accommodations"
                        className="text-white hover:text-secondary transition uppercase text-sm"
                    >
                        Accommodations
                    </Link>
                    <Link
                        to="/attractions"
                        className="text-white hover:text-secondary transition uppercase text-sm"
                    >
                        Attractions
                    </Link>
                    <Link
                        to="/contact"
                        className="text-white hover:text-secondary transition uppercase text-sm"
                    >
                        Contact Us
                    </Link>
                </div>

                {/* Book Now Button on Right */}
                <div className="flex items-center">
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
                        className="px-6 py-2 border-2 text-secondary border-secondary 
                        relative font-primary uppercase text-sm select-none double-border-button
                        hover:bg-secondary hover:bg-opacity-10 transition duration-300 flex items-center gap-2"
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
                        {/* Double Border Effect */}
                        <style>{`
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
                    </button>
                </div>
            </div>

            {/* Mobile Navigation */}
            <div className="md:hidden w-full p-4 flex justify-between items-center">
                <Link to="/">
                    <img src={Logo} alt="Logo" className="h-12" />
                </Link>

                {/* Book Now Button */}
                <div className="flex items-center mr-4">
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
                        className="px-4 py-1 border-2 border-secondary 
                        text-sm font-primary uppercase text-secondary select-none flex items-center gap-1"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="inline-block"
                        >
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                        Book Now
                    </button>
                </div>

                {/* Mobile Menu */}
                <CiMenuFries
                    className="text-white h-8 cursor-pointer"
                    onClick={toggleMenu}
                />
                {menuOpen && (
                    <div className="fixed h-screen w-full inset-0 bg-background z-40 flex flex-col items-center justify-center">
                        <button
                            className="absolute top-4 right-4 text-white text-2xl"
                            onClick={toggleMenu}
                        >
                            ✕
                        </button>
                        <div className="space-y-6 text-center">
                            <Link
                                to="/"
                                className="block text-white text-2xl"
                                onClick={toggleMenu}
                            >
                                Home
                            </Link>
                            <Link
                                to="/about"
                                className="block text-white text-2xl"
                                onClick={toggleMenu}
                            >
                                About
                            </Link>
                            <Link
                                to="/accommodations"
                                className="block text-white text-2xl"
                                onClick={toggleMenu}
                            >
                                Accommodations
                            </Link>
                            <Link
                                to="/attractions"
                                className="block text-white text-2xl"
                                onClick={toggleMenu}
                            >
                                Attractions
                            </Link>
                            <Link
                                to="/contact"
                                className="block text-white text-2xl"
                                onClick={toggleMenu}
                            >
                                Contact Us
                            </Link>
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
                                className="mt-8 px-6 py-2 border-2 text-secondary border-secondary text-xl font-primary uppercase select-none flex items-center justify-center gap-2 mx-auto"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="inline-block"
                                >
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                                Book Now
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
