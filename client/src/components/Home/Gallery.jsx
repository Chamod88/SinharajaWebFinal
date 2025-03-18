import Gallery1 from "../../assets/Photos/gallery1.jpeg";
import Gallery2 from "../../assets/Photos/gallery2.jpeg";
import Gallery3 from "../../assets/Photos/gallery3.jpeg";
import Gallery6 from "../../assets/Photos/gallery6.jpg";

function Gallery() {
    return (
        <div className="relative w-full h-[500px] flex items-center justify-center overflow-hidden ">
            {/* Background Image with Overlay */}
            {/* <div className="absolute inset-0 w-full h-full z-0 bg-bg">
                <img
                    src={Gallery3}
                    className="absolute inset-0 w-3/5 h-full z-0 opacity-60 object-cover"
                />
            </div> */}

            {/* Content Container */}
            <div className="relative z-10 container mx-auto px-8 flex flex-col lg:flex-row items-center justify-between max-w-7xl">
                {/* Left Side: Image Grid */}
                <div className="grid grid-cols-2 gap-4 w-full lg:w-1/2 mb-8 lg:mb-0">
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src={Gallery1}
                            alt="Gallery Image 1"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src={Gallery2}
                            alt="Gallery Image 2"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src={Gallery3}
                            alt="Gallery Image 3"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src={Gallery6}
                            alt="Gallery Image 4"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Right Side: Text and Button */}
                <div className="w-full lg:w-1/2 lg:pl-12 text-center lg:text-left">
                    <h2 className="text-4xl sm:text-5xl font-bold text-primary">
                        Explore Our Gallery
                    </h2>
                    <p className="text-primary mb-8 font-secondary text-base font-light">
                        Discover the beauty and elegance of our hotel through
                        our stunning gallery.
                    </p>
                    <button className="px-6 py-2 border-2 text-primary border-primary relative font-secondary uppercase text-sm select-none double-border-button">
                        View Our Gallery
 
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Gallery;
