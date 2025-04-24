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

function App() {
    const mode = useSelector((state) => state.global.mode);
    const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);
    return (
        <div className="app">
            <BrowserRouter basename="/admin">
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <Routes>
                        <Route element={<Layout />}>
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
                        </Route>
                    </Routes>
                </ThemeProvider>
            </BrowserRouter>
        </div>
    );
}

export default App;
