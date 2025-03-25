import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";
import PackageSummary from "../components/About/PackageSummary";
import { FaLeaf, FaHistory, FaAward, FaUsers } from "react-icons/fa";

// Import your images
import AboutCoverImage from "../assets/bg-img/bg-img.jpg";

function About() {
    return (
        <div className="min-h-screen">
            {/* Navbar */}
            <div className="fixed top-0 w-full z-50">
                <Navbar />
            </div>

            {/* Hero Section */}
            <div className=" h-screen ">
                {/* Cover Image */}
                <div className="relative h-[500px] md:h-[600px]">
                    <img
                        src={AboutCoverImage}
                        alt="Our Luxury Resort"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black opacity-50"></div>
                </div>

                {/* Overlay Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
                    <h3 className="text-3xl md:text-4xl font-bold mb-4 uppercase tracking-wider text-secondary">
                        About Our Sanctuary
                    </h3>
                    <div className="w-24 h-1 bg-secondary mb-6"></div>
                    <p className="max-w-2xl text-md md:text-md font-secondary font-light">
                        Discover the story behind our luxury retreat and our
                        commitment to providing exceptional experiences.
                    </p>
                </div>
            </div>

            {/* Our Story Section */}
            <section className="py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-primary">
                                Our Story
                            </h2>
                            <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                        </div>

                        <div className="flex flex-col md:flex-row items-center gap-12">
                            <div className="md:w-1/2">
                                <img
                                    src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887387/DSC_5771_rkgqe4.jpg"
                                    alt="Our Resort History"
                                    className="w-full h-auto rounded-lg shadow-lg"
                                />
                            </div>
                            <div className="md:w-1/2">
                                <p className="text-xl font-secondary font-light mb-6 text-gray-500">
                                    Founded in 2010 by a family with a passion
                                    for hospitality, our luxury resort was born
                                    from a vision to create a sanctuary where
                                    guests could escape the ordinary and immerse
                                    themselves in exceptional comfort and
                                    natural beauty.
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-500">
                                    What began as a modest retreat has evolved
                                    into a renowned destination that
                                    harmoniously blends luxury with nature,
                                    tradition with innovation, and privacy with
                                    warm hospitality.
                                </p>
                                <p className="text-lg font-secondary font-light text-gray-500">
                                    Our journey continues as we strive to create
                                    unforgettable moments and exceed the
                                    expectations of every guest who walks
                                    through our doors.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Our Values Section */}
            <section className="py-16 md:py-24 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-background">
                            Our Values
                        </h2>
                        <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                        <p className="max-w-3xl mx-auto font-secondary font-light text-gray-600">
                            These core principles guide every aspect of our
                            service and operations
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
                        {/* Value 1 */}
                        <div className="bg-white p-8 rounded-lg shadow-md text-center">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaLeaf className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-background">
                                Sustainability
                            </h3>
                            <p className="font-secondary font-light text-gray-600 text-base">
                                We are committed to eco-friendly practices that
                                preserve our natural surroundings for
                                generations to come.
                            </p>
                        </div>

                        {/* Value 2 */}
                        <div className="bg-white p-8 rounded-lg shadow-md text-center ">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaHistory className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-background">
                                Heritage
                            </h3>
                            <p className="font-secondary font-light text-gray-600 text-base">
                                We honor local traditions and culture,
                                incorporating authentic elements into our guest
                                experience.
                            </p>
                        </div>

                        {/* Value 3 */}
                        <div className="bg-white p-8 rounded-lg shadow-md text-center">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaAward className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-background">
                                Excellence
                            </h3>
                            <p className="font-secondary font-light text-gray-600 text-base">
                                We pursue excellence in every detail, ensuring
                                the highest standards in accommodations and
                                service.
                            </p>
                        </div>

                        {/* Value 4 */}
                        <div className="bg-white p-8 rounded-lg shadow-md text-center">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaUsers className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-background">
                                Community
                            </h3>
                            <p className="font-secondary font-light text-gray-600 text-base">
                                We actively support the local community through
                                employment, sourcing, and charitable
                                initiatives.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Our Spaces Section */}
            <section className="py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-primary">
                                Our Spaces
                            </h2>
                            <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                        </div>

                        <div className="flex flex-col md:flex-row-reverse items-center gap-12">
                            <div className="md:w-1/2">
                                <img
                                    src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887445/DSC_5775_auunw5.jpg"
                                    alt="Luxury Accommodations"
                                    className="w-full h-auto rounded-lg shadow-lg"
                                />
                            </div>
                            <div className="md:w-1/2">
                                <p className="text-lg font-secondary font-light mb-6 text-gray-500">
                                    Set on 15 acres of lush tropical gardens,
                                    our resort features a collection of 25
                                    luxury villas and suites, each designed to
                                    offer privacy, comfort, and seamless
                                    connection with nature.
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-500">
                                    Our accommodations showcase a blend of
                                    contemporary design and traditional
                                    craftsmanship, utilizing sustainable
                                    materials and featuring expansive views of
                                    the surrounding landscape.
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-500">
                                    From our infinity pool overlooking the
                                    mountains to our farm-to-table restaurant
                                    and holistic spa, every space is
                                    thoughtfully created to enhance your
                                    wellness and relaxation.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Meet the Owner Section */}
            <section className="py-16 md:py-24 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-background">
                                Meet the Owner
                            </h2>
                            <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                        </div>

                        <div className="flex flex-col md:flex-row items-center gap-12">
                            <div className="md:w-1/3">
                                <img
                                    src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742896705/premium_photo-1689568126014-06fea9d5d341_o4igar.jpg"
                                    alt="Resort Owner"
                                    className="w-full h-auto rounded-full border-4 border-secondary shadow-lg"
                                />
                            </div>
                            <div className="md:w-2/3">
                                <h3 className="text-2xl font-bold mb-3 text-background">
                                    Sarah Johnson
                                </h3>
                                <p className="text-secondary italic mb-6">
                                    Founder & Managing Director
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-700">
                                    My journey in hospitality began over 20
                                    years ago, inspired by my travels around the
                                    world and a desire to create spaces where
                                    people could truly unwind and connect with
                                    themselves and nature
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-700">
                                    After working in luxury hotels across Europe
                                    and Asia, I returned to Sri Lanka with a
                                    vision to create a retreat that honors our
                                    rich cultural heritage while offering
                                    world-class comfort and service.
                                </p>
                                <p className="text-lg font-secondary font-light text-gray-700">
                                    I believe that true luxury is found in
                                    authenticity, attention to detail, and
                                    meaningful experiences. My team and I are
                                    committed to making your stay with us
                                    nothing short of exceptional
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

    

            {/* Package Summary Component */}
            <PackageSummary />

            {/* Footer */}
            <Footer />
        </div>
    );
}

export default About;
