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

function App() {
    const mode = useSelector((state) => state.global.mode);
    const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);
    return (
        <div className="app">
            <BrowserRouter>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <Routes>
                        <Route element={<Layout />}>
                            <Route
                                path="/"
                                element={<Navigate to="/dashboard" replace />}
                            />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/new-reservation" element={<NewReservation />} />
                            <Route path="/all-reservations" element={<AllReservations />} />

                                
                            {/* New routes for reservation details and edit */}
                            <Route path="/reservations/:id" element={<ReservationDetails />} />
                            <Route path="/edit-reservation/:id" element={<NewReservation />} />

                            <Route path="/availablity" element={<AdminAvailabilityCalendar />}/>
                        </Route>
                    </Routes>
                </ThemeProvider>
            </BrowserRouter>
        </div>
    );
}

export default App;
