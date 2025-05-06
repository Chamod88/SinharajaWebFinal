import Logo from "../../assets/Logo/logo.PNG";
import BgImg from "../../assets/bg-img/bg-2.png";
import FacebookIcon from "../../assets/Icons/fb.png";
import InstagramIcon from "../../assets/Icons/instagram.png";
import TikTokIcon from "../../assets/Icons/tiktok.png";

function Footer() {
    return (
        <div className="relative w-full bg-backgrund text-white">
            {/* Background Overlay */}
            <img
                src={BgImg}
                className="absolute w-full h-full z-0 opacity-90 object-contain"
            />

            {/* Footer Content */}
            <div className="relative z-10 container mx-auto px-16 pt-10">
                <div className="grid grid-cols-1 mb-8 md:grid-cols-3 gap-20 py-10">
                    {/* Left Side: Logo and Social Links */}
                    <div className="text-white flex flex-col items-center ">
                        <img src={Logo} alt="Logo" className="w-28 mb-4" />
                        <div className="flex space-x-4 mt-4 font-secondary">
                            <a
                                href="#"
                                className="relative group flex flex-col items-center font-secondary"
                            >
                                <img
                                    src={FacebookIcon}
                                    alt="Facebook"
                                    className="w-8 h-8 group-hover:text-secondary transition duration-300"
                                />
                                <span className="absolute -bottom-6 opacity-0 group-hover:opacity-100 text-secondary transition-opacity duration-300 text-xs ">
                                    Facebook
                                </span>
                            </a>
                            <a
                                href="#"
                                className="relative group flex flex-col items-center"
                            >
                                <img
                                    src={InstagramIcon}
                                    alt="Instagram"
                                    className="w-8 h-8 group-hover:text-secondary transition duration-300"
                                />
                                <span className="absolute -bottom-6 opacity-0 group-hover:opacity-100 text-secondary transition-opacity duration-300 text-xs">
                                    Instagram
                                </span>
                            </a>
                            <a
                                href="#"
                                className="relative group flex flex-col items-center"
                            >
                                <img
                                    src={TikTokIcon}
                                    alt="TikTok"
                                    className="w-8 h-8 group-hover:text-secondary transition duration-300"
                                />
                                <span className="absolute -bottom-6 opacity-0 group-hover:opacity-100 text-secondary transition-opacity duration-300 text-xs">
                                    TikTok
                                </span>
                            </a>
                        </div>
                    </div>

                    {/* Middle: Route Links in Two Columns */}
                    <div className="text-white">
                        <h3 className="text-secondary uppercase  text-lg font-semibold mb-6 text-center md:text-center">
                            Quick Links
                        </h3>
                        <div className="grid grid-cols-2 gap-x-4 ">
                            {/* First Column */}
                            <ul className="space-y-2 ">
                                <li>
                                    <a
                                        href="/about"
                                        className="hover:text-secondary transition duration-300 font-secondary text-base"
                                    >
                                        About Dome
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="/attractions"
                                        className="hover:text-secondary transition duration-300 font-secondary text-base"
                                    >
                                        Attractions
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="/gallery"
                                        className="hover:text-secondary transition duration-300 font-secondary text-base"
                                    >
                                        Gallery
                                    </a>
                                </li>
                            </ul>

                            {/* Second Column */}
                            <ul className="space-y-2">
                                <li>
                                    <a
                                        href="/contact"
                                        className="hover:text-secondary transition duration-300 font-secondary text-base"
                                    >
                                        Contact Us
                                    </a>
                                </li>

                                <li>
                                    <a
                                        href="/terms"
                                        className="hover:text-secondary transition duration-300 font-secondary text-base"
                                    >
                                        Terms & Conditions
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Side: Get in Touch */}
                    <div className="text-white flex flex-col items-center md:items-start">
                        <h3 className="text-secondary uppercase  text-lg font-semibold mb-6 text-center md:text-center">
                            Get in Touch
                        </h3>
                        <ul className="space-y-3">
                            <li className="flex items-center">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-2 text-secondary"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                    />
                                </svg>
                                <span className="font-secondary text-base">
                                    +94 772266557
                                </span>
                            </li>
                            <li className="flex items-center">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-2 text-secondary"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                </svg>
                                <span className="font-secondary text-base">
                                    12th miles post, <br />Sinharaja Udyanaya,<br />
                                    Yattapatha
                                </span>
                            </li>
                            <li className="flex items-center">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-2 text-secondary"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                    />
                                </svg>
                                <span className="font-secondary text-base">
                                    info@sinharajageodome.com
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom: Copyright */}
                <div className="flex flex-col md:flex-row w-full justify-center border-t border-gray-600 py-4 text-center text-white mt-2">
                    <p className="text-sm">
                        &copy; {new Date().getFullYear()} Sinharaja Geo Dome.
                        All Rights Reserved.
                    </p>
                    <span className="hidden md:inline mx-2">|</span>
                    <p className="text-sm ">
                        Powered by{" "}
                        <a href="https://devproductionhouse.com/"><span className="text-secondary">DevProductions</span></a>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Footer;
