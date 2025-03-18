import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Navigation, Pagination } from "swiper/modules";

function ClientTestimonials() {
    return (
        <div className="w-full py-36 bg-bg">
            <div className="container mx-auto px-4">
                {/* Top Container */}
                <div className="text-center mb-12">
                    <p className="text-secondary text-3xl font-semibold text-primary mb-2">
                        CLIENT TESTIMONIALS
                    </p>
                    <hr className="w-24 border-2 border-secondary mx-auto mb-4" />
                    <p className="text-gray-600 text-sm uppercase">
                        Hear what our clients have to say about their experience.
                    </p>
                </div>

                {/* Testimonials Carousel */}
                <Swiper
                    slidesPerView={1}
                    spaceBetween={30}
                    centeredSlides={true} // Center the active slide
                    navigation={true} // Enable next/prev buttons
                    pagination={{
                        clickable: true,
                    }}
                    modules={[Navigation, Pagination]}
                    className="mySwiper"
                >
                    {/* Testimonial 1 */}
                    <SwiperSlide>
                        <div className="bg-white p-6 rounded-lg shadow-lg mx-auto max-w-lg">
                            <p className="text-gray-700 mb-4">
                                The stay was absolutely amazing! The staff was
                                incredibly friendly, and the rooms were luxurious.
                                Highly recommend!
                            </p>
                            <div className="flex items-center">
                                <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                                    <img
                                        src="/path/to/client1.jpg"
                                        alt="Client 1"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div>
                                    <p className="text-primary font-semibold">
                                        John Doe
                                    </p>
                                    <p className="text-gray-500 text-sm">
                                        New York, USA
                                    </p>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>

                    {/* Testimonial 2 */}
                    <SwiperSlide>
                        <div className="bg-white p-6 rounded-lg shadow-lg mx-auto max-w-lg">
                            <p className="text-gray-700 mb-4">
                                An unforgettable experience! The ambiance, food,
                                and service were all top-notch. Will definitely
                                return!
                            </p>
                            <div className="flex items-center">
                                <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                                    <img
                                        src="/path/to/client2.jpg"
                                        alt="Client 2"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div>
                                    <p className="text-primary font-semibold">
                                        Jane Smith
                                    </p>
                                    <p className="text-gray-500 text-sm">
                                        London, UK
                                    </p>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>

                    {/* Testimonial 3 */}
                    <SwiperSlide>
                        <div className="bg-white p-6 rounded-lg shadow-lg mx-auto max-w-lg">
                            <p className="text-gray-700 mb-4">
                                Perfect getaway! The attention to detail and
                                hospitality made our stay truly special.
                            </p>
                            <div className="flex items-center">
                                <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                                    <img
                                        src="/path/to/client3.jpg"
                                        alt="Client 3"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div>
                                    <p className="text-primary font-semibold">
                                        Michael Brown
                                    </p>
                                    <p className="text-gray-500 text-sm">
                                        Sydney, Australia
                                    </p>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>

                    {/* Add more testimonials as needed */}
                </Swiper>
            </div>
        </div>
    );
}

export default ClientTestimonials;