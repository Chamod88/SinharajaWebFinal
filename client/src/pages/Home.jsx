/* eslint-disable no-unused-vars */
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
    return (
        <>
            <LandingCover />
            {/* Availability Check Bar - Positioned at the bottom */}
            {/* <div className=" flex justify-center w-full z-10">
                <CheckAvailabilityBar />
            </div> */}
            {/* About Section */}
            <div className="realtive container mx-auto flex flex-col gap-20 mb-10 ">
                <img src={BgImg} className="absolute z-0 opacity-40" />

                <div className="container mx-auto pt-20">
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
                {/* Original Feature Section */}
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

                {/* Reversed Layout with Multiple Images */}
                <FeatureSection
                    title={<>Fine Dining Experience</>}
                    description="Indulge in exceptional flavors at our restaurant where our master chefs craft exquisite dishes using fresh, locally-sourced ingredients. Experience a perfect blend of traditional recipes and innovative culinary techniques in a relaxing atmosphere."
                    features={[
                        {
                            icon: Food2,
                            text: "Our Gourmet Restaurant",
                        },
                        {
                            icon: Food3,
                            text: "Poolside Dining",
                        },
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
            <ClientTestimonials />
            <Footer />
        </>
    );
}

export default Home;
