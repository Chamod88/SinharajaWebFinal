import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Gallery from "./pages/Gallery";
import Attractions from "./pages/Attractions";
import Contact from "./pages/Contact";
import TermsAndConditions from "./pages/TermsAndConditions";

const PageLoader = () => (
    <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
        <div className="text-center">
            <div className="w-16 h-16 border-4 border-secondary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-secondary font-secondary">Loading...</p>
        </div>
    </div>
);

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const PrivateRoute = lazy(() => import("./components/PrivateRoute"));

// Error page
const NotFound = () => (
    <div className="h-screen flex flex-col items-center justify-center bg-background text-white">
        <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
        <p className="text-secondary mb-8">
            The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <a
            href="/"
            className="px-6 py-2 border-2 text-secondary border-secondary relative uppercase text-sm"
        >
            Return to Home
        </a>
    </div>
);

export default function App() {
    return (
        <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/gallery" element={<Gallery />} />
                    <Route path="/attractions" element={<Attractions />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="terms" element={<TermsAndConditions />} />

                    {/* Protected User Routes */}
                    <Route element={<PrivateRoute />}>
                        {/* <Route path="/profile" element={<Profile />} /> */}
                    </Route>

                    {/* Catch-all Route */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
}
