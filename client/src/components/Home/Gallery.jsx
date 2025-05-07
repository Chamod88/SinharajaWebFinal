function Gallery() {
    return (
        <div className="relative w-full py-16 md:h-[500px] flex items-center justify-center overflow-hidden mb-16">

            {/* Content Container */}
            <div className="relative z-10 container mx-auto px-4 sm:px-8 flex flex-col lg:flex-row items-center justify-between max-w-7xl">
                {/* Left Side: Image Grid */}
                <div className="grid grid-cols-2 gap-4 w-full lg:w-1/2 mb-8 lg:mb-0">
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887391/DSC_5765_aokwao.jpg"
                            alt="Gallery Image 1"
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887395/DSC_5832_bsydrl.jpg"
                            alt="Gallery Image 2"
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887582/DSC_5884_ovqtg0.jpg"
                            alt="Gallery Image 3"
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-48 lg:h-52 overflow-hidden rounded-lg">
                        <img
                            src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887360/DSC_5760_dg0ivs.jpg"
                            alt="Gallery Image 4"
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    </div>
                </div>

                {/* Right Side: Text and Button */}
                <div className="w-full lg:w-1/2 lg:pl-12 text-center lg:text-left">
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-secondary">
                        Explore Our Gallery
                    </h2>
                    <p className="text-primary mb-6 sm:mb-8 font-secondary text-sm sm:text-base font-extralight">
                        Discover the beauty and elegance of our hotel through
                        our stunning gallery.
                    </p>
                    <div className="w-full flex justify-center lg:justify-start">
                        <a href="/gallery" >
                            <button className="px-4 sm:px-6 py-2 border-2 text-secondary border-secondary relative font-secondary uppercase text-xs sm:text-sm select-none double-border-button">
                                View Our Gallery
                                {/* Double Border Effect */}
                                <style>{`
                                    .double-border-button::before {
                                        content: "";
                                        position: absolute;
                                        top: -3px;
                                        left: -3px;
                                        right: -3px;
                                        bottom: -3px;
                                        border: 1px solid #dcc69c; /* Use your secondary color */
                                        pointer-events: none;
                                    }
                                    @media (min-width: 640px) {
                                        .double-border-button::before {
                                            top: -5px;
                                            left: -5px;
                                            right: -5px;
                                            bottom: -5px;
                                        }
                                    }
                                `}</style>
                            </button>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Gallery;