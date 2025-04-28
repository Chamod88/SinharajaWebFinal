import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { createTheme } from "@mui/material";
import { themeSettings } from "@/theme";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Dashboard from "@/scenes/dashboard";
import Layout from "@/scenes/layout";
import NewReservation from "@/scenes/reservations/NewReservation";
import AllReservations from "./scenes/reservations/AllReservations";
import ReservationDetails from "./scenes/reservations/ReservationDetails";
import AdminAvailabilityCalendar from "./scenes/Availablity/AvailablityCalender";
import InvoiceList from "./scenes/invoice/InvoiceList";
import InvoiceDetail from "./scenes/invoice/InvoiceDetail";
import CreateInvoice from "./scenes/invoice/CreateInvoice";
import PackageList from "./scenes/packages/packageList";
import PackageForm from "./scenes/packages/packageForm";
import AddOnList from "./scenes/AddOn/AddOnList";
import GalleryManager from "./scenes/gallery/GalleryManager";
import GalleryUpload from "./scenes/gallery/GalleryUpload";
import GalleryEdit from "./scenes/gallery/GalleryEdit";


// Auth components
import Login from "./scenes/auth/Login";
import ForgotPassword from "./scenes/auth/ForgotPassword";
import ResetPassword from "./scenes/auth/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    const mode = useSelector((state) => state.global.mode);
    const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);
    return (
        <div className="app">
            <BrowserRouter basename="/admin">
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <Routes>
                        {/* Auth Routes - Public */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password/:token" element={<ResetPassword />} />

                        {/* Protected Routes */}
                        <Route element={
                            <ProtectedRoute>
                                <Layout />
                            </ProtectedRoute>
                        }>
                            <Route
                                path="/"
                                element={<Navigate to="/dashboard" replace />}
                            />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route
                                path="/new-reservation"
                                element={<NewReservation />}
                            />
                            <Route
                                path="/all-reservations"
                                element={<AllReservations />}
                            />

                            {/* New routes for reservation details and edit */}
                            <Route
                                path="/reservations/:id"
                                element={<ReservationDetails />}
                            />
                            <Route
                                path="/edit-reservation/:id"
                                element={<NewReservation />}
                            />

                            <Route
                                path="/availablity"
                                element={<AdminAvailabilityCalendar />}
                            />

                            <Route path="/invoices" element={<InvoiceList />} />
                            <Route
                                path="/invoices/:id"
                                element={<InvoiceDetail />}
                            />
                            <Route
                                path="/new-invoice"
                                element={<CreateInvoice />}
                            />
                            <Route
                                path="/edit-invoice/:id"
                                element={<CreateInvoice />}
                            />
                            <Route path="/packages" element={<PackageList />} />
                            <Route
                                path="/new-package"
                                element={<PackageForm />}
                            />
                            <Route
                                path="/edit-package/:id"
                                element={<PackageForm />}
                            />
                            <Route path="/add-ons" element={<AddOnList />} 
                            />
                            <Route
                                path="/new-add-on"
                                element={<AddOnList />}
                            />
                            <Route 
                                path="/gallery" 
                                element={<GalleryManager />} 
                            />
                            <Route 
                                path="/gallery/upload" 
                                element={<GalleryUpload />} 
                            />
                            <Route 
                                path="/gallery/edit/:id" 
                                element={<GalleryEdit />} 
                            />
                        </Route>

                        {/* Catch-all redirect to login */}
                        <Route path="*" element={<Navigate to="/login" replace />} />
                        
                    </Routes>
                </ThemeProvider>
            </BrowserRouter>
        </div>
    );
}

export default App;