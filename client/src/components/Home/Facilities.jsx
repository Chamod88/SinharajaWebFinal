import SwimmingPoolIcon from "../../assets/Icons/swimming-pool.png";
import BreakfastIcon from "../../assets/Icons/breakfast.png";
import WifiIcon from "../../assets/Icons/wifi.png";
import ParkingIcon from "../../assets/Icons/car.png";

function Facilities() {
    // Facilities data array for easier management
    const facilitiesData = [
        {
            icon: SwimmingPoolIcon,
            title: "Private Pool",
            description:
                "Relax and unwind in our pristine pool surrounded by beautiful tropical gardens.",
        },
        {
            icon: BreakfastIcon,
            title: "Restaurant",
            description:
                "Start your day with our delicious complimentary breakfast featuring local specialties.",
        },
        {
            icon: WifiIcon,
            title: "Wifi",
            description:
                "Stay connected with high-speed internet access available throughout the property.",
        },
        {
            icon: ParkingIcon,
            title: "Parking",
            description:
                "Secure on-site parking available for all guests with 24/7 surveillance.",
        },
    ];

    return (
        <div className="bg-background px-16 sm:px-10 w-full text-primary py-8 sm:py-12 md:py-16 lg:py-20">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold mb-2 uppercase text-center">
                Our Facilities
            </h1>

            {/* Responsive Grid - 2 columns on mobile, 4 on larger screens */}
            <div className="max-w-7xl mx-auto mt-6 sm:mt-8 md:mt-10">
                <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
                    {facilitiesData.map((facility, index) => (
                        <div
                            key={index}
                            className="relative flex flex-col items-center justify-center border border-secondary rounded-lg py-10 sm:py-6 md:py-8 lg:py-12 px-2 sm:px-3"
                        >
                            <div className="absolute top-0 bg-secondary w-1/2 opacity-65 h-1 sm:h-2 md:h-3"></div>
                            <img
                                src={facility.icon}
                                className="mb-3 sm:mb-4 md:mb-6 lg:mb-8 w-8 sm:w-10 md:w-12 lg:w-16"
                                alt={facility.title}
                            />
                            <p className="text-primary text-lg sm:text-xl md:text-2xl lg:text-3xl">
                                {facility.title}
                            </p>
                            <p className="font-secondary text-xs sm:text-sm w-full sm:w-10/12 text-center font-extralight mt-1 sm:mt-2">
                                {facility.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Facilities;