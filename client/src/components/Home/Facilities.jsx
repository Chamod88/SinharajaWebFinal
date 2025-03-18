import HotelServiceIcon from "../../assets/Icons/hotel-service.png";
import SwimmingPoolIcon from "../../assets/Icons/swimming-pool.png";
import BreakfastIcon from "../../assets/Icons/breakfast.png";
import WifiIcon from "../../assets/Icons/wifi.png";

function Facilities() {
    return (
        <div className="bg-bg px-4 sm:px-10 w-full text-primary py-10 sm:py-20">
            <h1 className="text-3xl sm:text-5xl font-semibold mb-2 uppercase text-center">
                Hotel Facilities
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto mt-10">
                {/* Room Service */}
                <div className="relative flex flex-col items-center justify-center border border-secondary rounded-lg py-8 sm:py-12">
                    <div className="absolute top-0 bg-secondary w-1/2 opacity-65 h-2 sm:h-3"></div>
                    <img src={HotelServiceIcon} className="mb-4 sm:mb-8 w-12 sm:w-16" alt="Room Service" />
                    <p className="text-primary text-xl sm:text-2xl lg:text-3xl">Room Service</p>
                    <p className="font-secondary text-sm opacity-75 sm:text-sm w-10/12 text-center font-normal">
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                    </p>
                </div>

                {/* Swimming Pool */}
                <div className="relative flex flex-col items-center justify-center border border-secondary rounded-lg py-8 sm:py-12">
                    <div className="absolute top-0 bg-secondary w-1/2 opacity-65 h-2 sm:h-3"></div>
                    <img src={SwimmingPoolIcon} className="mb-4 sm:mb-8 w-12 sm:w-16" alt="Swimming Pool" />
                    <p className="text-primary text-xl sm:text-2xl lg:text-3xl">Swimming Pool</p>
                    <p className="font-secondary text-xs sm:text-sm w-10/12 text-center font-normal">
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                    </p>
                </div>

                {/* Breakfast */}
                <div className="relative flex flex-col items-center justify-center border border-secondary rounded-lg py-8 sm:py-12">
                    <div className="absolute top-0 bg-secondary w-1/2 opacity-65 h-2 sm:h-3"></div>
                    <img src={BreakfastIcon} className="mb-4 sm:mb-8 w-12 sm:w-16" alt="Breakfast" />
                    <p className="text-primary text-xl sm:text-2xl lg:text-3xl">Breakfast</p>
                    <p className="font-secondary text-xs sm:text-sm w-10/12 text-center font-normal">
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                    </p>
                </div>

                {/* Wifi */}
                <div className="relative flex flex-col items-center justify-center border border-secondary rounded-lg py-8 sm:py-12">
                    <div className="absolute top-0 bg-secondary w-1/2 opacity-65 h-2 sm:h-3"></div>
                    <img src={WifiIcon} className="mb-4 sm:mb-8 w-12 sm:w-16" alt="Wifi" />
                    <p className="text-primary text-xl sm:text-2xl lg:text-3xl">Wifi</p>
                    <p className="font-secondary text-xs sm:text-sm w-10/12 text-center font-normal">
                        Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Facilities;