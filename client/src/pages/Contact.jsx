import { useState } from "react";
import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";
import {
    FaWhatsapp,
    FaEnvelope,
    FaPhoneAlt,
    FaMapMarkerAlt,
} from "react-icons/fa";

const Contact = () => {
    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
    });

    // Form submission state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError(null);

        try {
            // For demonstration, we'll simulate an API call
            // In production, replace with actual API call to your backend
            await new Promise((resolve) => setTimeout(resolve, 1500));

            console.log("Form submitted:", formData);
            setSubmitSuccess(true);

            // Reset form
            setFormData({
                name: "",
                email: "",
                phone: "",
                subject: "",
                message: "",
            });
        } catch (error) {
            console.error("Error submitting form:", error);
            setSubmitError(
                "There was an error sending your message. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-white">
            {/* Fixed Navbar */}
            <div className="fixed top-0 w-full z-50">
                <Navbar />
            </div>

            {/* Hero Section with Cover Image */}
            <div className="pt-20 relative h-[400px] md:h-[500px]">
                {/* Text Overlay */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-secondary">
                        Contact Us
                    </h1>
                    <div className="w-24 h-1 bg-secondary mb-6"></div>
                    <p className="max-w-2xl text-lg md:text-xl font-secondary font-light">
                        We&apos;re here to answer any questions you may have
                        about our property and services
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
                    {/* Contact Information */}
                    <div className="lg:col-span-1">
                        <h2 className="text-2xl md:text-3xl font-bold text-secondary mb-6">
                            Get In Touch
                        </h2>

                        <div className="space-y-8">
                            {/* Phone */}
                            <div className="flex items-start">
                                <div className="bg-secondary bg-opacity-20 p-3 rounded-full mr-4">
                                    <FaPhoneAlt className="text-secondary" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold mb-1">
                                        Phone
                                    </h3>
                                    <p className="text-gray-300 font-secondary font-light">
                                        +94 772266557
                                    </p>
                                </div>
                            </div>

                            {/* WhatsApp */}
                            <div className="flex items-start">
                                <div className="bg-secondary bg-opacity-20 p-3 rounded-full mr-4">
                                    <FaWhatsapp className="text-secondary" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold mb-1">
                                        WhatsApp
                                    </h3>
                                    <p className="text-gray-300 font-secondary font-light">
                                        +94 772266557
                                    </p>
                                    <a
                                        href="https://wa.me/+94772266557"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-secondary text-sm hover:underline mt-1 inline-block"
                                    >
                                        Message us on WhatsApp
                                    </a>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="flex items-start">
                                <div className="bg-secondary bg-opacity-20 p-3 rounded-full mr-4">
                                    <FaEnvelope className="text-secondary" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold mb-1">
                                        Email
                                    </h3>
                                    <p className="text-gray-300 font-secondary font-light">
                                        info@sinharajageodome.com
                                    </p>
                                </div>
                            </div>

                            {/* Address */}
                            <div className="flex items-start">
                                <div className="bg-secondary bg-opacity-20 p-3 rounded-full mr-4">
                                    <FaMapMarkerAlt className="text-secondary" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold mb-1">
                                        Address
                                    </h3>
                                    <p className="text-gray-300 font-secondary font-light">
                                        12th miles post
                                        <br />
                                        Sinharaja Udyanaya
                                        <br />
                                        Yattapatha
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="lg:col-span-2">
                        <h2 className="text-2xl md:text-3xl font-bold text-secondary mb-6">
                            Send Us a Message
                        </h2>

                        {submitSuccess ? (
                            <div className="bg-green-800 bg-opacity-30 border border-green-700 text-white p-6 rounded-sm">
                                <h3 className="text-xl font-bold mb-2">
                                    Thank You!
                                </h3>
                                <p className="font-secondary font-light">
                                    Your message has been sent successfully.
                                    We&apos;ll get back to you as soon as
                                    possible.
                                </p>
                                <button
                                    onClick={() => setSubmitSuccess(false)}
                                    className="mt-4 px-6 py-2 border-2 text-secondary border-secondary
                                    relative font-secondary uppercase text-sm select-none
                                    hover:bg-secondary hover:text-background transition-all duration-300"
                                >
                                    Send Another Message
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {submitError && (
                                    <div className="bg-red-900 bg-opacity-30 border border-red-700 text-white p-4 rounded-sm">
                                        <p className="font-secondary font-light">
                                            {submitError}
                                        </p>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Name Field */}
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="block text-white mb-2"
                                        >
                                            Name{" "}
                                            <span className="text-secondary">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-black bg-opacity-50 border border-gray-600 rounded-none text-white font-secondary focus:border-secondary focus:outline-none"
                                            placeholder="Your Name"
                                        />
                                    </div>

                                    {/* Email Field */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-white mb-2"
                                        >
                                            Email{" "}
                                            <span className="text-secondary">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-black bg-opacity-50 border border-gray-600 rounded-none text-white font-secondary focus:border-secondary focus:outline-none"
                                            placeholder="Your Email"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Phone Field */}
                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="block text-white mb-2"
                                        >
                                            Phone
                                        </label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 bg-black bg-opacity-50 border border-gray-600 rounded-none text-white font-secondary focus:border-secondary focus:outline-none"
                                            placeholder="Your Phone Number"
                                        />
                                    </div>

                                    {/* Subject Field */}
                                    <div>
                                        <label
                                            htmlFor="subject"
                                            className="block text-white mb-2"
                                        >
                                            Subject{" "}
                                            <span className="text-secondary">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            id="subject"
                                            name="subject"
                                            value={formData.subject}
                                            onChange={handleChange}
                                            required
                                            className="w-full px-4 py-3 bg-black bg-opacity-50 border border-gray-600 rounded-none text-white font-secondary focus:border-secondary focus:outline-none"
                                            placeholder="Subject"
                                        />
                                    </div>
                                </div>

                                {/* Message Field */}
                                <div>
                                    <label
                                        htmlFor="message"
                                        className="block text-white mb-2"
                                    >
                                        Message{" "}
                                        <span className="text-secondary">
                                            *
                                        </span>
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        rows="6"
                                        className="w-full px-4 py-3 bg-black bg-opacity-50 border border-gray-600 rounded-none text-white font-secondary focus:border-secondary focus:outline-none resize-none"
                                        placeholder="Your Message"
                                    ></textarea>
                                </div>

                                {/* Submit Button */}
                                <div>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-8 py-3 border-2 text-secondary border-secondary
                                        relative font-secondary uppercase text-sm select-none
                                        hover:bg-secondary hover:text-background transition-all duration-300 flex items-center"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <svg
                                                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-secondary"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                    ></circle>
                                                    <path
                                                        className="opacity-75"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                    ></path>
                                                </svg>
                                                Sending...
                                            </>
                                        ) : (
                                            "Send Message"
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            {/* Map Section */}
            <div className="py-12">
                <div className="container mx-auto px-4">
                    <h2 className="text-2xl md:text-3xl font-bold text-secondary mb-6 text-center">
                        Find Us
                    </h2>
                    <div className="w-24 h-1 bg-secondary mx-auto mb-10"></div>

                    <div className="max-w-6xl mx-auto h-[400px] md:h-[500px] relative">
                        {/* Replace with actual iframe for your property location */}
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3964.8986668550456!2d80.30043057447985!3d6.407053824506641!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae3db004c342d95%3A0x884feb0d0af16dd2!2sSinharaja%20Geo%20Dome!5e0!3m2!1sen!2slk!4v1746571302253!5m2!1sen!2slk"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            title="Sinharaja Geo Dome Location"
                            className=" opacity-100 hover:opacity-80  transition-all duration-500"
                        ></iframe>
                    </div>
                </div>
            </div>

            {/* Quick Contact Section */}
            <div className="bg-primary py-16">
                <div className="container mx-auto px-8 text-center">
                    <h2 className="text-2xl md:text-3xl font-bold mb-6 text-background">
                        Need a Quick Response?
                    </h2>
                    <p className="text-gray-700 font-secondary font-light max-w-2xl mx-auto mb-8">
                        For immediate inquiries about bookings, availability, or
                        special requirements, contact us directly via WhatsApp
                        or phone.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                        <button
                            onClick={() =>
                                window.open(
                                    "https://wa.me/+94772266557?text=" +
                                        encodeURIComponent(
                                            "Hi, I have a question about Sinharaja Geo Dome."
                                        ),
                                    "_blank"
                                )
                            }
                            className="px-8 py-3 border-2 text-background border-background
                            relative font-secondary uppercase text-sm select-none
                            hover:bg-background hover:text-primary transition-all duration-300 flex items-center gap-2"
                        >
                            <FaWhatsapp size={18} />
                            Contact via WhatsApp
                        </button>

                        <a
                            href="tel:+94772266557"
                            className="px-8 py-3 border-2 text-background border-background bg-transparent
                            relative font-secondary uppercase text-sm select-none
                            hover:bg-background hover:text-primary transition-all duration-300 flex items-center gap-2"
                        >
                            <FaPhoneAlt size={16} />
                            Call Us
                        </a>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Contact;
