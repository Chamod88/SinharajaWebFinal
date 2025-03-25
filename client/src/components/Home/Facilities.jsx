import SwimmingPoolIcon from "../../assets/Icons/swimming-pool.png";
import BreakfastIcon from "../../assets/Icons/breakfast.png";
import WifiIcon from "../../assets/Icons/wifi.png";
import ParkingIcon from "../../assets/Icons/car.png";

function Facilities() {
    // Facilities data array for easier management
    const facilitiesData = [
        {
            icon: SwimmingPoolIcon,
            title: "Swimming Pool",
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
        <div className="bg-bg px-4 sm:px-10 w-full text-primary py-10 sm:py-20">
            <h1 className="text-3xl sm:text-5xl font-semibold mb-2 uppercase text-center">
                Our Facilities
            </h1>

            {/* Square 2x2 Grid */}
            <div className="max-w-7xl mx-auto mt-10">
                <div className="grid grid-cols-4 sm:grid-cols-4 gap-8">
                    {facilitiesData.map((facility, index) => (
                        <div
                            key={index}
                            className="relative flex flex-col items-center justify-center border border-secondary rounded-lg py-5 sm:py-12 aspect-square"
                        >
                            <div className="absolute top-0 bg-secondary w-1/2 opacity-65 h-2 sm:h-3"></div>
                            <img
                                src={facility.icon}
                                className="mb-4 sm:mb-8 w-12 sm:w-16"
                                alt={facility.title}
                            />
                            <p className="text-primary text-xl sm:text-2xl lg:text-3xl">
                                {facility.title}
                            </p>
                            <p className="font-secondary text-xs sm:text-sm w-10/12 text-center font-extralight mt-2">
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