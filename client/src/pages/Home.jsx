import LandingCover from "../components/Home/LandingCover";
import RoomView from "../assets/Photos/rooms.jpeg";
import LightingIcon from "../assets/Icons/lighitings.png";
import PoolIcon from "../assets/Icons/swimming.png";
import BgImg from "../assets/bg-img/bg-1.png";
import Facilities from "../components/Home/Facilities";
import Gallery from "../components/Home/Gallery";
// import CheckAvailability from "../components/CheckAvailability";
import ClientTestimonials from "../components/Home/Testamonial";
import Footer from "../components/Layout/Footer";
import CheckAvailabilityBar from "../components/Home/CheckAvailablityBar";

function Home() {
    return (
        <>
            <LandingCover />
            {/* Availability Check Bar - Positioned at the bottom */}
            <div className="absolute bottom-0 flex justify-center w-full z-10">
                <CheckAvailabilityBar />
            </div>
            {/* About Section */}
            <div className="realtive container mx-auto mb-10 ">
                <img src={BgImg} className="absolute z-0 opacity-40" />
                <div className="container mx-auto py-20  ">
                    <p className="font-secondary font-normal text-sm text-secondary w-1/2 mx-auto text-center opacity-90 ">
                        Discover a sanctuary where timeless luxury meets
                        unparalleled comfort. Nestled in the heart of Sri
                        Lanka’s, our hotel is more than just a destination—it’s
                        an experience. From meticulously designed rooms to
                        world-class amenities, every detail is crafted to
                        elevate your stay. Whether you’re here to unwind,
                        explore, or celebrate, we promise a retreat that’s as
                        unique as you are.
                    </p>
                </div>
                <div className="realtive flex items-center px-10 w-full text-secondary py-10 ">
                    <div className="container mx-auto flex items-center max-w-7xl">
                        <div className="w-4 h-48 bg-secondary mr-2 self-start"></div>
                        {/* Image Container */}
                        <div
                            className="w-1/2 relative"
                            style={{ paddingTop: "40%" }}
                        >
                            <img
                                src={RoomView}
                                className="absolute top-0 left-0 w-full h-full object-cover"
                                alt="Room View"
                            />
                        </div>
                        {/* Text Container */}
                        <div className="w-1/2 text-center sm:text-left sm:ml-10 relative">
                            {/* Centered Heading */}
                            <h1 className="text-5xl font-semibold mb-2 font uppercase">
                                Most Luxury & <br /> Forest View Rooms
                            </h1>
                            <div>
                                <p className="font-secondary font-extralight text-base mb-5 max-w-md mx-auto sm:mx-0 text-justify text-white">
                                    Experience the perfect blend of comfort and
                                    nature. Enjoy breathtaking views, premium
                                    amenities, and a serene atmosphere for an
                                    unforgettable stay.
                                </p>
                                <div className="flex justify-around mb-5 sm:justify-start sm:flex-wrap">
                                    <div className="flex items-center mb-4 sm:mr-10 sm:mb-0">
                                        <img
                                            src={LightingIcon}
                                            className="w-8 h-8 mr-2"
                                        />
                                        The Best Lighting
                                    </div>
                                    <div className="flex items-center">
                                        <img
                                            src={PoolIcon}
                                            className="w-8 h-8 mr-2"
                                        />
                                        The Best Swimming
                                    </div>
                                </div>
                                <button className="px-6 py-2 border-2 text-secondary border-secondary relative font-secondary uppercase text-sm select-none double-border-button">
                                    Discover More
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
                    </div>
                </div>
            </div>

            {/* Facilities Section */}
            <Facilities />
            {/* <CheckAvailability /> */}
            <Gallery />
            <ClientTestimonials />
            <Footer />
        </>
    );
}

export default Home;
