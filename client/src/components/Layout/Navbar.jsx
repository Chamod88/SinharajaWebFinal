import { useState } from "react";
import { DownOutlined } from "@ant-design/icons";
import { CiMenuFries } from "react-icons/ci";
import { Link } from "react-router-dom";
import Logo from "../../assets/Logo/logo.PNG"; // Update path to your logo

function Navbar() {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
    };

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    return (
        // In Navbar.jsx, ensure there are no pointer-events disabled:
        <nav className="w-full top-0 left-0 right-0 z-50 bg-background">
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
                    <div className="relative">
                        <button
                            onClick={toggleDropdown}
                            className="text-white flex items-center gap-1 hover:text-secondary transition uppercase text-sm"
                        >
                            Attractions <DownOutlined className="w-3" />
                        </button>
                        {dropdownOpen && (
                            <div className="absolute mt-2 left-1/2 transform -translate-x-1/2 w-48 rounded-md shadow-lg backdrop-filter backdrop-blur-sm bg-background bg-opacity-90 flex flex-col items-center uppercase text-sm">
                                <Link
                                    to="/attractions/local"
                                    className="block px-4 py-4 text-white hover:bg-gray-800 hover:bg-opacity-50 w-full text-center"
                                >
                                    Local Attractions
                                </Link>
                                <Link
                                    to="/attractions/activities"
                                    className="block px-4 py-2 text-white hover:bg-gray-800 hover:bg-opacity-50 w-full text-center"
                                >
                                    Activities
                                </Link>
                                <Link
                                    to="/attractions/tours"
                                    className="block px-4 py-2 text-white hover:bg-gray-800 hover:bg-opacity-50 w-full text-center"
                                >
                                    Tours
                                </Link>
                            </div>
                        )}
                    </div>
                    <Link
                        to="/contact"
                        className="text-white hover:text-secondary transition uppercase text-sm"
                    >
                        Contact Us
                    </Link>
                </div>

                {/* Check Availability Button on Right */}
                <div className="flex items-center">
                    <Link
                        to="/check-availability"
                        className="px-6 py-2 border-2 text-secondary border-secondary 
                        relative  font-primary uppercase text-sm select-none double-border-button
                        hover:bg-secondary hover:bg-opacity-10 transition duration-300"
                    >
                        Check Availability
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
                    </Link>
                </div>
            </div>

            {/* Mobile Navigation */}
            <div className="md:hidden w-full p-4 flex justify-between items-center">
                <Link to="/">
                    <img src={Logo} alt="Logo" className="h-12" />
                </Link>

                {/* Check Availability Button */}
                <div className="flex items-center mr-4">
                    <Link
                        to="/check-availability"
                        className="px-4 py-1 border  border-secondary 
                        text-sm font-primary uppercase text-secondary select-none double-border-button"
                    >
                        Check Availability
                    </Link>
                </div>

                {/* Mobile Menu */}
                <CiMenuFries
                    className="text-white h-8 cursor-pointer"
                    onClick={toggleMenu}
                />
                {menuOpen && (
                    <div className="fixed inset-0 bg-background bg-opacity-95 z-50 flex flex-col items-center justify-center">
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
                            <div className="relative">
                                <button
                                    onClick={toggleDropdown}
                                    className="text-white text-2xl flex items-center justify-center gap-2 w-full"
                                >
                                    Attractions <DownOutlined />
                                </button>
                                {dropdownOpen && (
                                    <div className="mt-4 space-y-4">
                                        <Link
                                            to="/attractions/local"
                                            className="block text-white"
                                            onClick={toggleMenu}
                                        >
                                            Local Attractions
                                        </Link>
                                        <Link
                                            to="/attractions/activities"
                                            className="block text-white"
                                            onClick={toggleMenu}
                                        >
                                            Activities
                                        </Link>
                                        <Link
                                            to="/attractions/tours"
                                            className="block text-white"
                                            onClick={toggleMenu}
                                        >
                                            Tours
                                        </Link>
                                    </div>
                                )}
                            </div>
                            <Link
                                to="/contact"
                                className="block text-white text-2xl"
                                onClick={toggleMenu}
                            >
                                Contact Us
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
