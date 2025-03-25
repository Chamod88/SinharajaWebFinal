/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unknown-property */
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-coverflow";
import {
    Navigation,
    Pagination,
    Autoplay,
    EffectCoverflow,
} from "swiper/modules";
import { FaQuoteRight } from "react-icons/fa";
import BackgroundImage from "../../assets/bg-img/bg-img.jpg"; // Update this path to your actual image

function ClientTestimonials() {
    const [activeIndex, setActiveIndex] = useState(0);

    // Testimonial data
    const testimonials = [
        {
            text: "The stay was absolutely amazing! The staff was incredibly friendly, and the rooms were luxurious. The attention to detail in every aspect of service made our experience truly exceptional.",
            name: "John Doe",
            location: "New York, USA",
            image: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742896705/samuel-raita-ridxdghg7pw-unsplash_u7gjiw.jpg",
            rating: 5,
        },
        {
            text: "An unforgettable experience! The ambiance, food, and service were all top-notch. We enjoyed every moment of our stay and can't wait to return for another magical experience.",
            name: "Jane Smith",
            location: "London, UK",
            image: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742896705/premium_photo-1689568126014-06fea9d5d341_o4igar.jpg",
            rating: 5,
        },
        {
            text: "Perfect getaway! The attention to detail and hospitality made our stay truly special. The property is stunning and the views are breathtaking. Highly recommended for anyone seeking luxury.",
            name: "Michael Brown",
            location: "Sydney, Australia",
            image: "https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742896704/images_xppvbj.jpg",
            rating: 5,
        },
    ];

    return (
        <div className="relative w-full py-10 md:py-16 text-secondary">
            {/* Full-width background image */}
            <div className="absolute inset-0 w-full h-full">
                <img
                    src={BackgroundImage}
                    alt="Luxury Hotel Background"
                    className="w-full h-full object-cover"
                />
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                {/* Section Title */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4">
                        What Our Guests Say
                    </h2>
                    <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                </div>

                {/* Testimonials Carousel */}
                <div className="max-w-6xl mx-auto">
                    <Swiper
                        effect={"coverflow"}
                        grabCursor={true}
                        centeredSlides={true}
                        slidesPerView={"auto"}
                        coverflowEffect={{
                            rotate: 0,
                            stretch: 0,
                            depth: 100,
                            modifier: 2,
                            slideShadows: false,
                        }}
                        autoplay={{
                            delay: 5000,
                            disableOnInteraction: false,
                        }}
                        navigation={true}
                        pagination={{
                            clickable: true,
                            dynamicBullets: true,
                        }}
                        modules={[
                            EffectCoverflow,
                            Navigation,
                            Pagination,
                            Autoplay,
                        ]}
                        onSlideChange={(swiper) =>
                            setActiveIndex(swiper.activeIndex)
                        }
                        className="testimonial-swiper"
                    >
                        {testimonials.map((testimonial, index) => (
                            <SwiperSlide key={index} className="py-6">
                                <div className="mx-auto max-w-2xl">
                                    <div className="bg-black bg-opacity-50  border-secondary p-8 md:p-10 rounded-none relative backdrop-blur-sm">
                                        {/* Quote icon */}
                                        <div className="absolute -top-5 left-10 w-10 h-10 bg-black border-1 border-secondary rounded-full flex items-center justify-center">
                                            <FaQuoteRight className="text-secondary" />
                                        </div>

                                        {/* Testimonial text */}
                                        <p className="text-secondary mb-8 text-md font-secondary font-light italic leading-relaxed">
                                            {testimonial.text}
                                        </p>

                                        {/* Star rating */}
                                        <div className="flex mb-6">
                                            {[...Array(testimonial.rating)].map(
                                                (_, i) => (
                                                    <svg
                                                        key={i}
                                                        className="w-5 h-5 text-secondary"
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                )
                                            )}
                                        </div>

                                        {/* Client info */}
                                        <div className="flex items-center">
                                            <div className="w-16 h-16 border-2 border-secondary rounded-full overflow-hidden mr-5">
                                                <img
                                                    src={testimonial.image}
                                                    alt={testimonial.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.src =
                                                            "https://via.placeholder.com/150?text=Guest";
                                                    }}
                                                />
                                            </div>
                                            <div>
                                                <p className="text-secondary font-bold text-lg">
                                                    {testimonial.name}
                                                </p>
                                                <p className="text-secondary text-opacity-70 font-secondary">
                                                    {testimonial.location}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>

            {/* Custom Swiper Styles */}
            <style jsx global>{`
                .swiper-button-next,
                .swiper-button-prev {
                    color: #dcc69c !important;
                    opacity: 0.7;
                    transition: all 0.3s ease;
                }

                .swiper-button-next:hover,
                .swiper-button-prev:hover {
                    opacity: 1;
                }

                .swiper-pagination-bullet {
                    background: #dcc69c !important;
                    opacity: 0.5;
                }

                .swiper-pagination-bullet-active {
                    opacity: 1;
                    width: 20px;
                    border-radius: 5px;
                }

                .testimonial-swiper {
                    padding-bottom: 60px;
                }

                .testimonial-swiper .swiper-slide {
                    width: 80%;
                    opacity: 0.6;
                    transform: scale(0.85);
                    transition: all 0.3s ease;
                }

                .testimonial-swiper .swiper-slide-active {
                    opacity: 1;
                    transform: scale(1);
                }
            `}</style>
        </div>
    );
}

export default ClientTestimonials;