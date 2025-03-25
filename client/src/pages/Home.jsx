/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import LandingCover from "../components/Home/LandingCover";
import LightingIcon from "../assets/Icons/lighitings.png";
import PoolIcon from "../assets/Icons/swimming.png";
import BgImg from "../assets/bg-img/bg-1.png";
import Food1 from "../assets/Icons/food-1.png";
import Food2 from "../assets/Icons/food-2.png";
import Food3 from "../assets/Icons/food-3.png";
import Facilities from "../components/Home/Facilities";
import Gallery from "../components/Home/Gallery";
import ClientTestimonials from "../components/Home/Testamonial";
import Footer from "../components/Layout/Footer";
import FeatureSection from "../components/Home/FeatureSection";
import CheckAvailability from "../components/CheckAvailability";
import Navbar from "../components/Layout/Navbar";
import { Package } from "lucide-react";
import PackageSummary from "../components/About/PackageSummary";
import Packages from "../components/Home/Packages";

const roomImages = [
    {
        src: " https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887528/DSC_5785_x5il7s.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887509/DSC_5793_phh4ep.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887395/DSC_5832_bsydrl.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887401/DSC_5810_yqjaa3.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887391/DSC_5765_aokwao.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887453/DSC_5759_dwik55.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887498/DSC_5786_rhcujw.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887496/DSC_5796_nkxf6u.jpg",
    },
];

const foodImages = [
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887547/DSC_5874_hhlibh.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887645/DSC_7039_ezij5s.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887638/DSC_7037_sqfvqa.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887545/DSC_5882_lthlu7.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887523/DSC_5872_lamhqw.jpg",
    },
    {
        src: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887653/DSC_7059_uxsr6u.jpg",
    },
];

function Home() {
    const [showNavbar, setShowNavbar] = useState(false);

    // Handle scroll to show/hide navbar
    useEffect(() => {
        const handleScroll = () => {
            // Show navbar when scrolled past 800px
            if (window.scrollY > 1000) {
                setShowNavbar(true);
            } else {
                setShowNavbar(false);
            }
        };

        // Initial check
        handleScroll();

        // Add scroll event listener
        window.addEventListener("scroll", handleScroll);

        // Clean up event listener
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <>
            {/* Navbar with visibility controlled by scroll position */}
            <div
                className={`transition-transform duration-300 fixed top-0 left-0 right-0 z-50 ${
                    showNavbar ? "translate-y-0" : "-translate-y-full"
                }`}
            >
                <Navbar />
            </div>

            {/* Landing Cover */}
            <LandingCover />

            {/* Rest of your content */}
            <div className="realtive container mx-auto flex flex-col gap-20 mb-10 ">
                <img src={BgImg} className="absolute z-0 opacity-40" />

                <div className="container mx-auto pt-20">
                    <p className="font-secondary font-normal text-sm text-secondary w-1/2 mx-auto text-center opacity-90 ">
                        Discover a sanctuary where timeless luxury meets
                        unparalleled comfort. Nestled in the heart of Sri
                        Lanka&apos;s, our hotel is more than just a
                        destination&mdash;it&apos;s an experience. From
                        meticulously designed rooms to world-class amenities,
                        every detail is crafted to elevate your stay. Whether
                        you&apos;re here to unwind, explore, or celebrate, we
                        promise a retreat that&apos;s as unique as you are.
                    </p>
                </div>

                {/* Feature sections and other components remain unchanged */}
                <FeatureSection
                    title={
                        <>
                            Most Luxury & <br /> Forest View Dome
                        </>
                    }
                    description="Experience the perfect blend of comfort and nature. Enjoy breathtaking views, premium amenities, and a serene atmosphere for an unforgettable stay."
                    features={[
                        { icon: LightingIcon, text: "The Best Lighting" },
                        { icon: PoolIcon, text: "The Best Swimming" },
                    ]}
                    images={roomImages}
                    buttonText="Discover More"
                    buttonLink="/rooms"
                    accentColor="secondary"
                    textColor="secondary"
                />

                <FeatureSection
                    title={<>Fine Dining Experience</>}
                    description="Indulge in exceptional flavors at our restaurant where our master chefs craft exquisite dishes using fresh, locally-sourced ingredients. Experience a perfect blend of traditional recipes and innovative culinary techniques in a relaxing atmosphere."
                    features={[
                        { icon: Food2, text: "Our Gourmet Restaurant" },
                        { icon: Food3, text: "Poolside Dining" },
                    ]}
                    images={foodImages}
                    buttonText="View Menu"
                    buttonLink="/dining"
                    isReversed={true}
                    accentColor="secondary"
                    textColor="secondary"
                />

                <Facilities />

                <CheckAvailability />
                <Gallery />
            </div>
            <div className="bg-white">
                <Packages />
            </div>
            <ClientTestimonials />
            <Footer />
        </>
    );
}

export default Home;
