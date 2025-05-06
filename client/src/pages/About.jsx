import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";
import { FaLeaf, FaHistory, FaAward } from "react-icons/fa";
import Owner from "../assets/people/owner.jpeg";
import Packages from "../components/Home/Packages";

// Import your images

function About() {
    return (
        <div className="min-h-screen">
            {/* Navbar */}
            <div className="fixed top-0 w-full z-50">
                <Navbar />
            </div>

            {/* Hero Section */}
            <div className="  ">
                {/* Cover Image */}
                <div className="relative h-[500px] md:h-[600px]">
                    <img
                        src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887391/DSC_5765_aokwao.jpg"
                        alt="Our Luxury Resort"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black opacity-50"></div>
                </div>

                {/* Overlay Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
                    <h3 className="text-3xl md:text-4xl font-bold mb-4 uppercase tracking-wider text-secondary">
                        About Us
                    </h3>
                    <div className="w-24 h-1 bg-secondary mb-6"></div>
                    <p className="max-w-2xl text-md md:text-md font-secondary font-light">
                        Discover the story behind our luxury retreat and our
                        commitment to providing exceptional experiences.
                    </p>
                </div>
            </div>

            {/* Our Geodesic Dome Concept Section */}
            <section className="py-16 md:py-24">
                <div className="container mx-auto px-8">
                    <div className="max-w-5xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold uppercase mb-4 text-primary">
                                Our Geodesic Dome Concept
                            </h2>
                            <div className="w-24 h-1 bg-secondary mx-auto mb-6"></div>
                        </div>

                        <div className="flex flex-col md:flex-row items-center gap-12">
                            <div className="md:w-1/2">
                                <img
                                    src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887445/DSC_5775_auunw5.jpg"
                                    alt="Our Geodesic Dome"
                                    className="w-full h-auto rounded-lg shadow-lg"
                                />
                            </div>
                            <div className="md:w-1/2">
                                <p className="text-xl font-secondary font-light mb-6 text-gray-500">
                                    A geodesic dome is a lightweight, spherical
                                    structure made from a network of
                                    interconnected triangles. This design evenly
                                    distributes stress across the entire
                                    surface, which allows the dome to handle
                                    heavy loads with minimal materials.
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-500">
                                    These domes are known for their strength,
                                    energy efficiency, and futuristic look.
                                    Popular in eco-friendly architecture and
                                    innovative shelters, geodesic domes are both
                                    durable and visually striking, making them
                                    ideal for a range of modern construction
                                    projects.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {/* Our Values Section */}
            <section className="py-16 md:py-24 bg-gray-50">
                <div className="container mx-auto px-8">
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Value 1 */}
                        <div className="bg-background p-8 rounded-lg shadow-md text-center">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaLeaf className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-secondary">
                                Eco Friendly
                            </h3>
                            <p className="font-secondary font-light text-gray-300  text-base">
                                We are committed to eco-friendly practices that
                                preserve our natural surroundings for
                                generations to come.
                            </p>
                        </div>

                        {/* Value 2 */}
                        <div className="bg-background p-8 rounded-lg shadow-md text-center ">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaHistory className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-secondary">
                                Heritage
                            </h3>
                            <p className="font-secondary font-light text-gray-300  text-base">
                                We honor local traditions and culture,
                                incorporating authentic elements into our guest
                                experience.
                            </p>
                        </div>

                        {/* Value 3 */}
                        <div className="bg-background p-8 rounded-lg shadow-md text-center">
                            <div className="w-16 h-16 bg-secondary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaAward className="text-secondary text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-secondary">
                                Excellence
                            </h3>
                            <p className="font-secondary font-light text-gray-300 text-base">
                                We pursue excellence in every detail, ensuring
                                the highest standards in accommodations and
                                service.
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
                                    src="https://res.cloudinary.com/dbt6p4l0x/image/upload/v1742887582/DSC_5884_ovqtg0.jpg"
                                    alt="Luxury Accommodations"
                                    className="w-full h-auto rounded-lg shadow-lg"
                                />
                            </div>
                            <div className="md:w-1/2">
                                <p className="text-lg font-secondary font-light mb-6 text-gray-500">
                                    Set on 5 acres of lush rubber and tea
                                    plantation, our space offers a serene and
                                    natural escape surrounded by greenery. It’s
                                    the perfect setting to unwind, reconnect
                                    with nature, and experience sustainable
                                    living in a peaceful, rural environment.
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
            <section className="py-16 md:py-24 bg-primary">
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
                                    src={Owner}
                                    alt="Resort Owner"
                                    className="w-full h-auto rounded-full border-4 border-background shadow-lg"
                                />
                            </div>
                            <div className="md:w-2/3">
                                <h3 className="text-2xl font-bold mb-3 text-background">
                                    Sebastian Medonza
                                </h3>
                                <p className="text-secondary italic mb-6">
                                    Founder & Managing Director
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-700">
                                    I’m a professional photographer and
                                    passionate traveler with over 15 years of
                                    experience, much of it spent exploring the
                                    rich landscapes and cultures of the Middle
                                    East. Photography has taken me to some of
                                    the most breathtaking places on Earth, and
                                    through those journeys, I developed a deep
                                    appreciation for spaces that bring people
                                    closer to nature and creativity.
                                </p>
                                <p className="text-lg font-secondary font-light mb-6 text-gray-700">
                                    This retreat was born from that vision a
                                    peaceful escape set on 5 acres of lush
                                    rubber and tea land, designed for those who
                                    seek inspiration, stillness, and a
                                    connection to the world around them. I hope
                                    this space brings you the same sense of
                                    wonder and clarity it brought me.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="bg-primary">
                <Packages />
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
}

export default About;
