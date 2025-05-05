/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const FeatureSection = ({
    // Content props
    title,
    description,

    // Features array with icon and text
    features = [],

    // Layout props
    isReversed = false,

    // Image props
    images = [],
    swiperEnabled = false,
    swiperOptions = {},
    autoSwapImages = true, // New prop to control auto-swapping
    swapInterval = 3000, // New prop to set interval in ms

    // Styling props
    accentColor = "secondary",
    textColor = "secondary",
    backgroundColor = "transparent",

    // Additional classes
    containerClassName = "",
    titleClassName = "",
    descriptionClassName = "",
    imageContainerClassName = "",
    contentContainerClassName = "",
}) => {
    // State to track current image index for manual swapping
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Set up default swiper configuration
    const defaultSwiperOptions = {
        slidesPerView: 1,
        spaceBetween: 0,
        loop: true,
        autoplay: {
            delay: swapInterval,
            disableOnInteraction: false,
        },
        pagination: {
            clickable: true,
        },
        navigation: true,
        modules: [Navigation, Pagination, Autoplay],
        ...swiperOptions,
    };

    // Ensure we always have at least one image
    const imageList =
        images.length > 0 ? images : [{ src: "", alt: "Placeholder" }];

    // Set up auto image swapping when not using Swiper
    useEffect(() => {
        let intervalId;

        // Only set up interval if auto-swap is enabled, not using Swiper, and have multiple images
        if (autoSwapImages && !swiperEnabled && imageList.length > 1) {
            intervalId = setInterval(() => {
                setCurrentImageIndex((prevIndex) =>
                    prevIndex === imageList.length - 1 ? 0 : prevIndex + 1
                );
            }, swapInterval);
        }

        // Clear interval on component unmount
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [autoSwapImages, swiperEnabled, imageList.length, swapInterval]);

    return (
        <div
            className={`relative flex items-center px-8 sm:px-10 w-full text-${textColor} py-10 bg-${backgroundColor} ${containerClassName}`}
        >
            <div
                className={`container mx-auto flex ${
                    isReversed
                        ? "flex-col-reverse md:flex-row-reverse"
                        : "flex-col md:flex-row"
                } items-center max-w-7xl`}
            >
                {/* Accent bar - hidden on mobile */}
                <div
                    className={`hidden md:block w-4 h-48 bg-${accentColor} ${
                        isReversed ? "md:ml-2 self-start" : "md:mr-2 self-start"
                    }`}
                ></div>

                {/* Image Container */}
                <div
                    className={`w-full md:w-1/2 relative my-6 md:my-0 ${imageContainerClassName}`}
                    style={{ paddingTop: "40%" }}
                >
                    {swiperEnabled && images.length > 1 ? (
                        <Swiper
                            {...defaultSwiperOptions}
                            className="absolute top-0 left-0 w-full h-full"
                        >
                            {imageList.map((image, index) => (
                                <SwiperSlide key={index}>
                                    <img
                                        src={image.src}
                                        className="w-full h-full object-cover"
                                        alt={image.alt || `Image ${index + 1}`}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    ) : (
                        // When not using Swiper, we still swap images based on currentImageIndex
                        <div className="absolute top-0 left-0 w-full h-full">
                            {imageList.map((image, index) => (
                                <img
                                    key={index}
                                    src={image.src}
                                    className={`absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-1000 ${
                                        index === currentImageIndex
                                            ? "opacity-100"
                                            : "opacity-0"
                                    }`}
                                    alt={image.alt || `Image ${index + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Text Container */}
                <div
                    className={`w-full md:w-1/2 text-center md:text-left ${
                        isReversed ? "md:mr-10" : "md:ml-10"
                    } relative ${contentContainerClassName}`}
                >
                    {/* Heading */}
                    <h1
                        className={`text-3xl md:text-4xl lg:text-5xl font-semibold mb-2 uppercase ${titleClassName}`}
                    >
                        {title}
                    </h1>
                    <div>
                        <p
                            className={`font-secondary font-extralight text-sm md:text-base mb-5 max-w-md mx-auto md:mx-0 text-center md:text-justify ${descriptionClassName}`}
                        >
                            {description}
                        </p>

                        {/* Features */}
                        {features.length > 0 && (
                            <div className="flex flex-col items-center md:items-start sm:flex-row justify-around mb-5 sm:justify-start sm:flex-wrap gap-4">
                                {features.map((feature, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center mb-4 sm:mr-10 sm:mb-0"
                                    >
                                        {feature.icon &&
                                            (typeof feature.icon ===
                                            "string" ? (
                                                <img
                                                    src={feature.icon}
                                                    className="w-6 h-6 md:w-8 md:h-8 mr-2"
                                                    alt={`${feature.text} icon`}
                                                />
                                            ) : (
                                                // Support for React component icons
                                                feature.icon
                                            ))}
                                        <span className="text-sm md:text-base">{feature.text}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeatureSection;