import Logo from "../../assets/Logo/logo.PNG";
import BgImg from "../../assets/bg-img/bg-2.png";

function Footer() {
    return (
        <div
            className="relative w-full bg-black  text-white"
           
        >
            {/* Background Overlay */}
            <img src={BgImg} className="absolute w-full h-full z-0 opacity-90 object-contain" />

            {/* Footer Content */}
            <div className="relative z-10 container mx-auto px-8 pt-20">
                <div className="grid grid-cols-1 mb-8 md:grid-cols-3 gap-8 ">
                    {/* Left Side: Logo and Text */}
                    <div className="text-white flex flex-col items-center md:items-start">
                        <img src={Logo} alt="Logo" className="w-36 mb-4" />
                        <p className="w-full md:w-1/2 text-sm text-center md:text-left">
                            Experience luxury and comfort at its finest. Book
                            your stay with us today and create unforgettable
                            memories.
                        </p>
                    </div>

                    {/* Middle: Route Links */}
                    <div className="text-white flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-4">
                            Quick Links
                        </h3>
                        <ul className="space-y-2 text-center">
                            <li>
                                <a
                                    href="/about"
                                    className="hover:text-secondary transition duration-300"
                                >
                                    About Us
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/rooms"
                                    className="hover:text-secondary transition duration-300"
                                >
                                    Rooms & Suites
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/dining"
                                    className="hover:text-secondary transition duration-300"
                                >
                                    Dining
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/spa"
                                    className="hover:text-secondary transition duration-300"
                                >
                                    Spa & Wellness
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/events"
                                    className="hover:text-secondary transition duration-300"
                                >
                                    Events
                                </a>
                            </li>
                            <li>
                                <a
                                    href="/contact"
                                    className="hover:text-secondary transition duration-300"
                                >
                                    Contact Us
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Right Side: Newsletter Subscription */}
                    <div className="text-white flex flex-col items-center md:items-start">
                        <h3 className="text-lg font-semibold mb-4">
                            Subscribe to Our Newsletter
                        </h3>
                        <form className="flex w-full gap-4 max-w-xs">
                            <input
                                type="email"
                                placeholder="Your email address"
                                className="w-full p-2 bg-transparent border-b-2 border-secondary focus:outline-none placeholder-gray-400"
                            />
                            <button className=" px-6 border-2 text-secondary border-secondary relative font-secondary uppercase text-sm select-none double-border-button">
                                Submit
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
                        </form>
                    </div>
                </div>

                {/* Bottom: Copyright */}
                <div className="flex w-full justify-center border-t border-gray-600 py-4 text-center text-white mt-2">
                    <p className="text-sm">
                        &copy; {new Date().getFullYear()} Sinharaja Geo Dome.
                        All Rights Reserved.
                    </p>
                    <span className="mx-2">|</span>
                    <p className="text-sm ">
                        Powered by{" "}
                        <span className="text-secondary">DevProductions</span>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Footer;
