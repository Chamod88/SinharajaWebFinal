import React, { useState } from "react";
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Divider,
    useTheme,
    Paper,
    Alert,
    Chip,
    List,
    ListItem,
    ListItemText,
    ListItemAvatar,
    Avatar,
    IconButton,
} from "@mui/material";
import {
    CalendarMonth,
    Event,
    EventAvailable,
    CheckCircle,
    PendingActions,
    ConfirmationNumber,
    HotelOutlined,
    AccessTime,
    Person,
    Search,
    Email,
    Phone,
    NavigateNext,
} from "@mui/icons-material";
import { format, startOfMonth, endOfMonth, differenceInDays } from "date-fns";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import TimeInput from "@/components/reservation/TimeInput";
import {
    useGetReservationsQuery,
    useCheckAvailabilityMutation,
} from "@/state/api";

const Dashboard = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Get current month date range
    const currentDate = new Date();
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);

    const formattedMonthStart = format(monthStart, "yyyy-MM-dd");
    const formattedMonthEnd = format(monthEnd, "yyyy-MM-dd");

    // State for availability check
    const [checkInDate, setCheckInDate] = useState(
        format(currentDate, "yyyy-MM-dd")
    );
    const [checkOutDate, setCheckOutDate] = useState(
        format(currentDate, "yyyy-MM-dd")
    );
    const [checkInTime, setCheckInTime] = useState("14:00");
    const [checkOutTime, setCheckOutTime] = useState("12:00");
    const [availabilityResult, setAvailabilityResult] = useState(null);

    // Fetch data for the current month
    const { data: reservationsData, isLoading } = useGetReservationsQuery({
        startDate: formattedMonthStart,
        endDate: formattedMonthEnd,
        pageSize: 100, // Fetch enough to show monthly stats
    });

    // API hook for availability check
    const [checkAvailability, { isLoading: isCheckingAvailability }] =
        useCheckAvailabilityMutation();

    // Filtered reservation lists
    const pendingReservations =
        reservationsData?.data?.filter((res) => res.status === "pending") || [];
    const confirmedReservations =
        reservationsData?.data?.filter((res) => res.status === "confirmed") ||
        [];
    const completedReservations =
        reservationsData?.data?.filter(
            (res) => res.status === "checkedIn" || res.status === "checkedOut"
        ) || [];

    // Handle availability check
    const handleCheckAvailability = async () => {
        try {
            // Reset previous result
            setAvailabilityResult(null);

            // Validate dates
            if (!checkInDate || !checkOutDate) {
                setAvailabilityResult({
                    isAvailable: false,
                    message: "Please select both check-in and check-out dates",
                });
                return;
            }

            // Check if check-out date is after check-in date
            if (new Date(checkOutDate) < new Date(checkInDate)) {
                setAvailabilityResult({
                    isAvailable: false,
                    message: "Check-out date must be after check-in date",
                });
                return;
            }

            // For same-day reservations, validate times
            if (checkInDate === checkOutDate) {
                const inTimeParts = checkInTime.split(":").map(Number);
                const outTimeParts = checkOutTime.split(":").map(Number);

                const inTimeMinutes = inTimeParts[0] * 60 + inTimeParts[1];
                const outTimeMinutes = outTimeParts[0] * 60 + outTimeParts[1];

                if (outTimeMinutes <= inTimeMinutes) {
                    setAvailabilityResult({
                        isAvailable: false,
                        message:
                            "For same-day stays, check-out time must be after check-in time",
                    });
                    return;
                }
            }

            // Call API
            const result = await checkAvailability({
                checkInDate,
                checkOutDate,
                checkInTime,
                checkOutTime,
            }).unwrap();

            setAvailabilityResult(result);
        } catch (error) {
            console.error("Error checking availability:", error);
            setAvailabilityResult({
                isAvailable: false,
                message: error.data?.message || "Error checking availability",
            });
        }
    };

    // Handle clicking on a reservation
    const handleReservationClick = (id) => {
        navigate(`/reservations/${id}`);
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return format(new Date(dateString), "MMM dd, yyyy");
    };

    // Get color for reservation status
    const getStatusColor = (status) => {
        switch (status) {
            case "confirmed":
                return theme.palette.success.main;
            case "pending":
                return theme.palette.warning.main;
            case "checkedIn":
                return theme.palette.info.main;
            case "checkedOut":
                return theme.palette.success.dark;
            case "cancelled":
                return theme.palette.error.main;
            default:
                return theme.palette.grey[500];
        }
    };

    // Calculate stay nights
    const calculateNights = (checkIn, checkOut) => {
        return differenceInDays(new Date(checkOut), new Date(checkIn));
    };

    return (
        <Box m="1.5rem 2.5rem">
            <Header title="Dashboard" subtitle="Reservation System Overview" />

            {/* Monthly Stats Cards */}
            <Grid container spacing={3} sx={{ mt: 1, mb: 4 }}>
                {/* Pending Reservations */}
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            height: "100%",
                            borderLeft: `5px solid ${theme.palette.warning.main}`,
                            transition: "all 0.3s",
                            "&:hover": {
                                boxShadow: theme.shadows[10],
                                transform: "translateY(-5px)",
                            },
                        }}
                    >
                        <CardContent>
                            <FlexBetween>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        color: theme.palette.warning.main,
                                        display: "flex",
                                        alignItems: "center",
                                    }}
                                >
                                    <PendingActions sx={{ mr: 1 }} />
                                    Pending Reservations
                                </Typography>
                                <Chip
                                    label={pendingReservations.length}
                                    color="warning"
                                    sx={{
                                        fontWeight: "bold",
                                        height: 28,
                                        minWidth: 32,
                                    }}
                                />
                            </FlexBetween>

                            <Divider sx={{ my: 2 }} />

                            <Box sx={{ maxHeight: 320, overflowY: "auto" }}>
                                {isLoading ? (
                                    <Box
                                        display="flex"
                                        justifyContent="center"
                                        p={2}
                                    >
                                        <CircularProgress
                                            size={28}
                                            color="warning"
                                        />
                                    </Box>
                                ) : pendingReservations.length === 0 ? (
                                    <Box py={2} textAlign="center">
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            No pending reservations for this
                                            month
                                        </Typography>
                                    </Box>
                                ) : (
                                    <List disablePadding>
                                        {pendingReservations.map(
                                            (reservation) => (
                                                <ListItem
                                                    key={reservation._id}
                                                    alignItems="flex-start"
                                                    onClick={() =>
                                                        handleReservationClick(
                                                            reservation._id
                                                        )
                                                    }
                                                    sx={{
                                                        cursor: "pointer",
                                                        mb: 1,
                                                        bgcolor:
                                                            theme.palette
                                                                .background.alt,
                                                        borderRadius: 1,
                                                        transition: "all 0.2s",
                                                        "&:hover": {
                                                            bgcolor:
                                                                theme.palette
                                                                    .background
                                                                    .default,
                                                        },
                                                    }}
                                                >
                                                    <ListItemAvatar>
                                                        <Avatar
                                                            sx={{
                                                                bgcolor:
                                                                    theme
                                                                        .palette
                                                                        .warning
                                                                        .light,
                                                            }}
                                                        >
                                                            <Person />
                                                        </Avatar>
                                                    </ListItemAvatar>
                                                    <ListItemText
                                                        primary={`${reservation.firstName} ${reservation.lastName}`}
                                                        secondary={
                                                            <>
                                                                <Typography
                                                                    component="span"
                                                                    variant="body2"
                                                                    color="text.primary"
                                                                >
                                                                    {formatDate(
                                                                        reservation.checkInDate
                                                                    )}{" "}
                                                                    -{" "}
                                                                    {formatDate(
                                                                        reservation.checkOutDate
                                                                    )}
                                                                    <Typography
                                                                        component="span"
                                                                        variant="caption"
                                                                        color="text.secondary"
                                                                        sx={{
                                                                            ml: 1,
                                                                        }}
                                                                    >
                                                                        (
                                                                        {calculateNights(
                                                                            reservation.checkInDate,
                                                                            reservation.checkOutDate
                                                                        )}{" "}
                                                                        nights)
                                                                    </Typography>
                                                                </Typography>
                                                                <Box mt={0.5}>
                                                                    <Typography
                                                                        variant="caption"
                                                                        color="text.secondary"
                                                                        sx={{
                                                                            display:
                                                                                "block",
                                                                        }}
                                                                    >
                                                                        Booking
                                                                        #:{" "}
                                                                        {
                                                                            reservation.reservationNumber
                                                                        }
                                                                    </Typography>
                                                                </Box>
                                                            </>
                                                        }
                                                    />
                                                    <IconButton size="small">
                                                        <NavigateNext />
                                                    </IconButton>
                                                </ListItem>
                                            )
                                        )}
                                    </List>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Confirmed Reservations */}
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            height: "100%",
                            borderLeft: `5px solid ${theme.palette.success.main}`,
                            transition: "all 0.3s",
                            "&:hover": {
                                boxShadow: theme.shadows[10],
                                transform: "translateY(-5px)",
                            },
                        }}
                    >
                        <CardContent>
                            <FlexBetween>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        color: theme.palette.success.main,
                                        display: "flex",
                                        alignItems: "center",
                                    }}
                                >
                                    <ConfirmationNumber sx={{ mr: 1 }} />
                                    Confirmed Reservations
                                </Typography>
                                <Chip
                                    label={confirmedReservations.length}
                                    color="success"
                                    sx={{
                                        fontWeight: "bold",
                                        height: 28,
                                        minWidth: 32,
                                    }}
                                />
                            </FlexBetween>

                            <Divider sx={{ my: 2 }} />

                            <Box sx={{ maxHeight: 320, overflowY: "auto" }}>
                                {isLoading ? (
                                    <Box
                                        display="flex"
                                        justifyContent="center"
                                        p={2}
                                    >
                                        <CircularProgress
                                            size={28}
                                            color="success"
                                        />
                                    </Box>
                                ) : confirmedReservations.length === 0 ? (
                                    <Box py={2} textAlign="center">
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            No confirmed reservations for this
                                            month
                                        </Typography>
                                    </Box>
                                ) : (
                                    <List disablePadding>
                                        {confirmedReservations.map(
                                            (reservation) => (
                                                <ListItem
                                                    key={reservation._id}
                                                    alignItems="flex-start"
                                                    onClick={() =>
                                                        handleReservationClick(
                                                            reservation._id
                                                        )
                                                    }
                                                    sx={{
                                                        cursor: "pointer",
                                                        mb: 1,
                                                        bgcolor:
                                                            theme.palette
                                                                .background.alt,
                                                        borderRadius: 1,
                                                        transition: "all 0.2s",
                                                        "&:hover": {
                                                            bgcolor:
                                                                theme.palette
                                                                    .background
                                                                    .default,
                                                        },
                                                    }}
                                                >
                                                    <ListItemAvatar>
                                                        <Avatar
                                                            sx={{
                                                                bgcolor:
                                                                    theme
                                                                        .palette
                                                                        .success
                                                                        .light,
                                                            }}
                                                        >
                                                            <Person />
                                                        </Avatar>
                                                    </ListItemAvatar>
                                                    <ListItemText
                                                        primary={`${reservation.firstName} ${reservation.lastName}`}
                                                        secondary={
                                                            <>
                                                                <Typography
                                                                    component="span"
                                                                    variant="body2"
                                                                    color="text.primary"
                                                                >
                                                                    {formatDate(
                                                                        reservation.checkInDate
                                                                    )}{" "}
                                                                    -{" "}
                                                                    {formatDate(
                                                                        reservation.checkOutDate
                                                                    )}
                                                                    <Typography
                                                                        component="span"
                                                                        variant="caption"
                                                                        color="text.secondary"
                                                                        sx={{
                                                                            ml: 1,
                                                                        }}
                                                                    >
                                                                        (
                                                                        {calculateNights(
                                                                            reservation.checkInDate,
                                                                            reservation.checkOutDate
                                                                        )}{" "}
                                                                        nights)
                                                                    </Typography>
                                                                </Typography>
                                                                <Box mt={0.5}>
                                                                    <Typography
                                                                        variant="caption"
                                                                        color="text.secondary"
                                                                        sx={{
                                                                            display:
                                                                                "block",
                                                                        }}
                                                                    >
                                                                        Booking
                                                                        #:{" "}
                                                                        {
                                                                            reservation.reservationNumber
                                                                        }
                                                                    </Typography>
                                                                </Box>
                                                            </>
                                                        }
                                                    />
                                                    <IconButton size="small">
                                                        <NavigateNext />
                                                    </IconButton>
                                                </ListItem>
                                            )
                                        )}
                                    </List>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Completed Reservations */}
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            height: "100%",
                            borderLeft: `5px solid ${theme.palette.info.main}`,
                            transition: "all 0.3s",
                            "&:hover": {
                                boxShadow: theme.shadows[10],
                                transform: "translateY(-5px)",
                            },
                        }}
                    >
                        <CardContent>
                            <FlexBetween>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        color: theme.palette.info.main,
                                        display: "flex",
                                        alignItems: "center",
                                    }}
                                >
                                    <CheckCircle sx={{ mr: 1 }} />
                                    Completed Reservations
                                </Typography>
                                <Chip
                                    label={completedReservations.length}
                                    color="info"
                                    sx={{
                                        fontWeight: "bold",
                                        height: 28,
                                        minWidth: 32,
                                    }}
                                />
                            </FlexBetween>

                            <Divider sx={{ my: 2 }} />

                            <Box sx={{ maxHeight: 320, overflowY: "auto" }}>
                                {isLoading ? (
                                    <Box
                                        display="flex"
                                        justifyContent="center"
                                        p={2}
                                    >
                                        <CircularProgress
                                            size={28}
                                            color="info"
                                        />
                                    </Box>
                                ) : completedReservations.length === 0 ? (
                                    <Box py={2} textAlign="center">
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            No completed reservations for this
                                            month
                                        </Typography>
                                    </Box>
                                ) : (
                                    <List disablePadding>
                                        {completedReservations.map(
                                            (reservation) => (
                                                <ListItem
                                                    key={reservation._id}
                                                    alignItems="flex-start"
                                                    onClick={() =>
                                                        handleReservationClick(
                                                            reservation._id
                                                        )
                                                    }
                                                    sx={{
                                                        cursor: "pointer",
                                                        mb: 1,
                                                        bgcolor:
                                                            theme.palette
                                                                .background.alt,
                                                        borderRadius: 1,
                                                        transition: "all 0.2s",
                                                        "&:hover": {
                                                            bgcolor:
                                                                theme.palette
                                                                    .background
                                                                    .default,
                                                        },
                                                    }}
                                                >
                                                    <ListItemAvatar>
                                                        <Avatar
                                                            sx={{
                                                                bgcolor:
                                                                    theme
                                                                        .palette
                                                                        .info
                                                                        .light,
                                                            }}
                                                        >
                                                            <Person />
                                                        </Avatar>
                                                    </ListItemAvatar>
                                                    <ListItemText
                                                        primary={`${reservation.firstName} ${reservation.lastName}`}
                                                        secondary={
                                                            <>
                                                                <Typography
                                                                    component="span"
                                                                    variant="body2"
                                                                    sx={{
                                                                        display:
                                                                            "flex",
                                                                        alignItems:
                                                                            "center",
                                                                    }}
                                                                >
                                                                    <Chip
                                                                        label={
                                                                            reservation.status
                                                                        }
                                                                        size="small"
                                                                        sx={{
                                                                            bgcolor: `${getStatusColor(
                                                                                reservation.status
                                                                            )}20`,
                                                                            color: getStatusColor(
                                                                                reservation.status
                                                                            ),
                                                                            fontWeight:
                                                                                "bold",
                                                                            textTransform:
                                                                                "capitalize",
                                                                            height: 20,
                                                                            mr: 1,
                                                                        }}
                                                                    />
                                                                    {formatDate(
                                                                        reservation.checkInDate
                                                                    )}{" "}
                                                                    -{" "}
                                                                    {formatDate(
                                                                        reservation.checkOutDate
                                                                    )}
                                                                </Typography>
                                                                <Box mt={0.5}>
                                                                    <Typography
                                                                        variant="caption"
                                                                        color="text.secondary"
                                                                        sx={{
                                                                            display:
                                                                                "block",
                                                                        }}
                                                                    >
                                                                        Booking
                                                                        #:{" "}
                                                                        {
                                                                            reservation.reservationNumber
                                                                        }
                                                                    </Typography>
                                                                </Box>
                                                            </>
                                                        }
                                                    />
                                                    <IconButton size="small">
                                                        <NavigateNext />
                                                    </IconButton>
                                                </ListItem>
                                            )
                                        )}
                                    </List>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Availability Checker */}
            <Paper sx={{ p: 3, mt: 2, bgcolor: theme.palette.background.alt }}>
                <Typography
                    variant="h5"
                    gutterBottom
                    sx={{ display: "flex", alignItems: "center" }}
                >
                    <EventAvailable sx={{ mr: 1 }} />
                    Check Availability
                </Typography>

                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Typography variant="subtitle2" gutterBottom>
                            Check-in Date
                        </Typography>
                        <TextField
                            type="date"
                            fullWidth
                            value={checkInDate}
                            onChange={(e) => setCheckInDate(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{
                                min: format(new Date(), "yyyy-MM-dd"),
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={2}>
                        <Typography variant="subtitle2" gutterBottom>
                            Check-in Time
                        </Typography>
                        <TextField
                            select
                            fullWidth
                            value={checkInTime}
                            onChange={(e) => setCheckInTime(e.target.value)}
                            SelectProps={{
                                native: true,
                            }}
                        >
                            {Array.from({ length: 48 }).map((_, i) => {
                                const hour = Math.floor(i / 2);
                                const minute = i % 2 === 0 ? "00" : "30";
                                const value = `${hour
                                    .toString()
                                    .padStart(2, "0")}:${minute}`;
                                return (
                                    <option key={value} value={value}>
                                        {value}
                                    </option>
                                );
                            })}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Typography variant="subtitle2" gutterBottom>
                            Check-out Date
                        </Typography>
                        <TextField
                            type="date"
                            fullWidth
                            value={checkOutDate}
                            onChange={(e) => setCheckOutDate(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ min: checkInDate }}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={2}>
                        <Typography variant="subtitle2" gutterBottom>
                            Check-out Time
                        </Typography>
                        <TextField
                            select
                            fullWidth
                            value={checkOutTime}
                            onChange={(e) => setCheckOutTime(e.target.value)}
                            SelectProps={{
                                native: true,
                            }}
                        >
                            {Array.from({ length: 48 }).map((_, i) => {
                                const hour = Math.floor(i / 2);
                                const minute = i % 2 === 0 ? "00" : "30";
                                const value = `${hour
                                    .toString()
                                    .padStart(2, "0")}:${minute}`;
                                return (
                                    <option key={value} value={value}>
                                        {value}
                                    </option>
                                );
                            })}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={2}>
                        <Typography
                            variant="subtitle2"
                            gutterBottom
                            sx={{ visibility: "hidden" }}
                        >
                            Check
                        </Typography>
                        <Button
                            fullWidth
                            variant="contained"
                            color="secondary"
                            onClick={handleCheckAvailability}
                            disabled={isCheckingAvailability}
                            startIcon={<Search />}
                            sx={{
                                height: 40,
                                backgroundColor: theme.palette.secondary.main,
                                color:
                                    theme.palette.mode === "dark"
                                        ? theme.palette.grey[0]
                                        : theme.palette.grey[900],
                                "&:hover": {
                                    backgroundColor:
                                        theme.palette.secondary[400],
                                },
                            }}
                        >
                            {isCheckingAvailability ? "Checking..." : "Check"}
                        </Button>
                    </Grid>
                </Grid>

                {/* Availability Results */}
                {availabilityResult && (
                    <Box mt={3}>
                        <Alert
                            severity={
                                availabilityResult.isAvailable
                                    ? "success"
                                    : "warning"
                            }
                            variant="filled"
                            sx={{
                                mb: 2,
                                ...(availabilityResult.isAvailable
                                    ? {}
                                    : {
                                          backgroundColor:
                                              theme.palette.warning.main, // Same as "pending" status
                                          color: theme.palette.warning
                                              .contrastText,
                                      }),
                            }}
                        >
                            {availabilityResult.isAvailable
                                ? "The selected dates and times are available for booking!"
                                : availabilityResult.message ||
                                  "The selected dates are not available."}
                        </Alert>

                        {availabilityResult.isAvailable && (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => navigate("/new-reservation")}
                                startIcon={<Event />}
                                sx={{ mt: 1 }}
                            >
                                Create New Reservation
                            </Button>
                        )}
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default Dashboard;
