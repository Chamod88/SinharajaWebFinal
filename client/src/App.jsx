import {
    BrowserRouter,
    Routes,
    Route,
} from "react-router-dom";
import Home from "./pages/Home";
import PrivateRoute from "./components/PrivateRoute";




export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />

                {/* Protected User Routes */}
                <Route element={<PrivateRoute />}>
                    {/* <Route path="/profile" element={<Profile />} /> */}
                </Route>

                {/* Catch-all Route */}
                <Route path="*" element={<h1>404 - Page Not Found</h1>} />
            </Routes>
        </BrowserRouter>
    );
}
