import Navbar from "../components/Layout/Navbar";
import Footer from "../components/Layout/Footer";

const TermsAndConditions = () => {
    return (
        <div className="min-h-screen bg-background text-white">
            {/* Fixed Navbar */}
            <div className="fixed top-0 w-full z-50">
                <Navbar />
            </div>

            {/* Hero Section with Cover Image */}
            <div className="pt-20 relative h-[300px] md:h-[400px]">
    
                {/* Text Overlay */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 text-center">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-secondary">
                        Terms & Conditions
                    </h1>
                    <div className="w-24 h-1 bg-secondary mb-6"></div>
                    <p className="max-w-2xl text-lg md:text-xl font-secondary font-light">
                        Please read these terms carefully before booking your stay
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-16">

                <div className="max-w-4xl mx-auto">
                    {/* Last Updated */}
                    <div className="mb-8 text-right">
                        <p className="text-gray-400 font-secondary text-sm">Last Updated: May 1, 2025</p>
                    </div>

                    {/* Introduction */}
                    <div className="mb-12">
                        <p className="text-gray-300 font-secondary font-light mb-4">
                            Welcome to Sinharaja Geo Dome. These Terms and Conditions govern your use of our website and services, including bookings and stays at our property. By accessing our website, making a reservation, or staying at Sinharaja Geo Dome, you agree to be bound by these Terms and Conditions.
                        </p>
                        <p className="text-gray-300 font-secondary font-light">
                            We reserve the right to modify these terms at any time. Any changes will be effective immediately upon posting on this page. Your continued use of our services after any changes indicates your acceptance of the modified terms.
                        </p>
                    </div>

                    {/* Terms Sections */}
                    <div className="space-y-12 ">
                        {/* Booking and Reservations */}
                        <section >
                            <h2 className="text-2xl font-bold text-secondary mb-4">1. Booking and Reservations</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">1.1 Booking Process:</strong> Reservations can be made through our website, via WhatsApp, email, or telephone. All bookings are subject to availability and confirmation.
                                </p>
                                <p>
                                    <strong className="text-white">1.2 Booking Confirmation:</strong> Your booking is confirmed once you receive a written confirmation from us and have paid the required deposit or full payment as per our payment policy.
                                </p>
                                <p>
                                    <strong className="text-white">1.3 Guest Information:</strong> You must provide accurate and complete information for all guests, including contact details. We reserve the right to cancel or refuse any reservation if incomplete or inaccurate information is provided.
                                </p>
                                <p>
                                    <strong className="text-white">1.4 Special Requests:</strong> We will make reasonable efforts to accommodate special requests, but cannot guarantee their fulfillment. Special requests are not contractually binding unless confirmed in writing by Sinharaja Geo Dome.
                                </p>
                            </div>
                        </section>

                        {/* Payment Terms */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">2. Payment Terms</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">2.1 Deposits:</strong> A non-refundable deposit of 50% of the total booking amount is required to secure your reservation. The deposit payment confirms your acceptance of these Terms and Conditions.
                                </p>
                                <p>
                                    <strong className="text-white">2.2 Final Payment:</strong> The remaining balance must be paid no later than 14 days prior to your arrival date. For bookings made within 14 days of arrival, full payment is required at the time of booking.
                                </p>
                                <p>
                                    <strong className="text-white">2.3 Payment Methods:</strong> We accept payments via bank transfer, credit card, and other electronic payment methods specified during the booking process. All bank charges and fees are to be covered by the guest.
                                </p>
                                <p>
                                    <strong className="text-white">2.4 Security Deposit:</strong> A refundable security deposit may be required upon check-in to cover any potential damages or incidental charges. This will be refunded within 7 days of checkout, subject to inspection of the property.
                                </p>
                            </div>
                        </section>

                        {/* Cancellation Policy */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">3. Cancellation and Modification Policy</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">3.1 Cancellation by Guest:</strong> Cancellations must be made in writing and are subject to the following terms:
                                </p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>Cancellations more than 30 days prior to arrival date: Full refund of payment except deposit</li>
                                    <li>Cancellations 15-30 days prior to arrival date: 50% refund of total booking amount</li>
                                    <li>Cancellations less than 15 days prior to arrival date: No refund</li>
                                </ul>
                                <p>
                                    <strong className="text-white">3.2 Modifications:</strong> Requests to modify bookings (such as changes in dates) are subject to availability and may incur additional charges. Modifications that reduce the total value of the booking are treated as partial cancellations and are subject to our cancellation policy.
                                </p>
                                <p>
                                    <strong className="text-white">3.3 No-Show:</strong> In case of no-show on the arrival date, the total booking amount will be charged with no refund.
                                </p>
                                <p>
                                    <strong className="text-white">3.4 Early Departure:</strong> No refund will be given for early departure or unused services.
                                </p>
                                <p>
                                    <strong className="text-white">3.5 Cancellation by Sinharaja Geo Dome:</strong> In rare circumstances, we may need to cancel your reservation. In such cases, we will provide as much notice as possible and offer either a full refund or an alternative booking on different dates, if available.
                                </p>
                            </div>
                        </section>

                        {/* Check-in and Check-out */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">4. Check-in and Check-out</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">4.1 Check-in Time:</strong> Standard check-in time is from 2:00 PM to 8:00 PM. Early check-in may be available upon request but cannot be guaranteed.
                                </p>
                                <p>
                                    <strong className="text-white">4.2 Late Check-in:</strong> For arrivals after 8:00 PM, prior arrangements must be made. Please inform us of your expected arrival time at least 24 hours in advance.
                                </p>
                                <p>
                                    <strong className="text-white">4.3 Check-out Time:</strong> Standard check-out time is by 11:00 AM. Late check-out may be available upon request, subject to availability and additional charges.
                                </p>
                                <p>
                                    <strong className="text-white">4.4 Identification:</strong> All guests must present valid identification at check-in. We reserve the right to refuse accommodation to guests who cannot provide proper identification.
                                </p>
                            </div>
                        </section>

                        {/* Guest Conduct */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">5. Guest Conduct and Responsibilities</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">5.1 Property Care:</strong> Guests are expected to treat the property, furnishings, and amenities with care and respect. Any damage or loss caused by guests will be charged accordingly.
                                </p>
                                <p>
                                    <strong className="text-white">5.2 Noise and Disturbance:</strong> Guests are expected to maintain a reasonable noise level, especially between 10:00 PM and 7:00 AM, to respect the comfort of other guests and the surrounding environment.
                                </p>
                                <p>
                                    <strong className="text-white">5.3 Maximum Occupancy:</strong> The number of guests staying in the accommodation must not exceed the maximum occupancy stated at the time of booking. Additional guests must be approved in advance and may incur extra charges.
                                </p>
                                <p>
                                    <strong className="text-white">5.4 Smoking Policy:</strong> Smoking is strictly prohibited inside all accommodations. Designated smoking areas are provided outdoors. A cleaning fee will be charged for violations of this policy.
                                </p>
                                <p>
                                    <strong className="text-white">5.5 Pets:</strong> Pets are not allowed on the property unless explicitly arranged and approved in advance. Additional fees and restrictions may apply.
                                </p>
                                <p>
                                    <strong className="text-white">5.6 Compliance with Rules:</strong> Guests must comply with all property rules, safety instructions, and any reasonable directions from staff.
                                </p>
                            </div>
                        </section>

                        {/* Liability and Disclaimer */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">6. Liability and Disclaimer</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">6.1 Personal Belongings:</strong> Sinharaja Geo Dome is not responsible for any loss, theft, or damage to guests&apos; personal belongings during their stay. Guests are advised to take appropriate precautions and utilize any available safety features.
                                </p>
                                <p>
                                    <strong className="text-white">6.2 Personal Injury:</strong> Guests use the facilities and participate in activities at their own risk. Sinharaja Geo Dome is not liable for any accidents, injuries, or illnesses that occur while staying at our property, except where proven to be a result of our negligence.
                                </p>
                                <p>
                                    <strong className="text-white">6.3 Force Majeure:</strong> Sinharaja Geo Dome will not be liable for any failure or delay in performing our obligations resulting from events beyond our reasonable control, including but not limited to natural disasters, power outages, pandemic restrictions, or government actions.
                                </p>
                                <p>
                                    <strong className="text-white">6.4 Limitation of Liability:</strong> To the extent permitted by law, our liability for any claim is limited to the amount paid for the booking in question.
                                </p>
                            </div>
                        </section>

                        {/* Privacy Policy */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">7. Privacy Policy</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">7.1 Data Collection:</strong> We collect and process personal information in accordance with our Privacy Policy. By making a reservation, you consent to the collection and processing of your personal data as described in our Privacy Policy.
                                </p>
                                <p>
                                    <strong className="text-white">7.2 Use of Information:</strong> The information provided during booking will be used to process your reservation, for communication purposes, and to enhance your stay. We may also use your contact information to send you promotional materials about our services, from which you can opt out.
                                </p>
                                <p>
                                    <strong className="text-white">7.3 Third Parties:</strong> We may share your information with third-party service providers as necessary to facilitate your booking and stay. We do not sell or rent your personal information to third parties for marketing purposes.
                                </p>
                            </div>
                        </section>

                        {/* Governing Law */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">8. Governing Law and Dispute Resolution</h2>
                            <div className="space-y-4 text-gray-300 font-secondary font-light">
                                <p>
                                    <strong className="text-white">8.1 Governing Law:</strong> These Terms and Conditions shall be governed by and construed in accordance with the laws of Sri Lanka.
                                </p>
                                <p>
                                    <strong className="text-white">8.2 Dispute Resolution:</strong> Any dispute arising from these Terms and Conditions will be resolved through good faith negotiation. If a resolution cannot be reached, the dispute shall be submitted to the appropriate courts in Sri Lanka.
                                </p>
                            </div>
                        </section>

                        {/* Contact Information */}
                        <section>
                            <h2 className="text-2xl font-bold text-secondary mb-4">9. Contact Information</h2>
                            <div className="text-gray-300 font-secondary font-light">
                                <p>
                                    If you have any questions about these Terms and Conditions, please contact us at:
                                </p>
                                <div className="mt-4 bg-black bg-opacity-40 border border-secondary p-6">
                                    <p><strong className="text-white">Sinharaja Geo Dome</strong></p>
                                    <p>Sinharaja Forest Reserve, Sri Lanka</p>
                                    <p>Email: info@sinharajageodome.com</p>
                                    <p>Phone: +94 772266557</p>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Acknowledgment */}
                    <div className="mt-16 p-6 border border-secondary bg-black bg-opacity-30">
                        <p className="text-center text-gray-300 font-secondary">
                            By making a reservation at Sinharaja Geo Dome, you acknowledge that you have read, understood, and agree to these Terms and Conditions.
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default TermsAndConditions;