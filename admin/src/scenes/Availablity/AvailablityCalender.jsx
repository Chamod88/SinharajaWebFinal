/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    FormControl,
    FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Switch,
    TextField,
    Typography,
    CircularProgress,
    Alert,
    Snackbar,
    useTheme,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
    Add,
    Delete,
    Event,
    InfoOutlined,
    Lock,
    LockOpen,
    Refresh,
    EventNote,
} from "@mui/icons-material";
import {
    format,
    addDays,
    isWithinInterval,
    startOfMonth,
    endOfMonth,
    addMonths,
    isSameMonth,
} from "date-fns";
import {
    useGetAvailabilityCalendarQuery,
    useBlockDatesMutation,
    useUnblockDatesMutation,
} from "../../state/api"; // Update this import to match your API setup
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";

const AvailabilityCalendar = () => {
    const theme = useTheme();
    const calendarRef = useRef(null);
    const initialRenderRef = useRef(true); // Add this ref to track initial render

    // State for date range - initialize with current month
    const today = new Date();
    const [calendarDate, setCalendarDate] = useState(today);
    const [isInitialized, setIsInitialized] = useState(false);
    const [startDate, setStartDate] = useState(startOfMonth(today));
    const [endDate, setEndDate] = useState(endOfMonth(today));
    const [isManualDateChange, setIsManualDateChange] = useState(false);

    // Dialog states
    const [blockDialogOpen, setBlockDialogOpen] = useState(false);
    const [unblockDialogOpen, setUnblockDialogOpen] = useState(false);
    const [eventInfoDialogOpen, setEventInfoDialogOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    // Block dates form state
    const [blockStartDate, setBlockStartDate] = useState(new Date());
    const [blockEndDate, setBlockEndDate] = useState(addDays(new Date(), 1));
    const [blockReason, setBlockReason] = useState("");
    const [isRepeating, setIsRepeating] = useState(false);
    const [repeatPattern, setRepeatPattern] = useState("weekly");
    const [repeatUntil, setRepeatUntil] = useState(addMonths(new Date(), 3));

    // Unblock dates form state
    const [unblockStartDate, setUnblockStartDate] = useState(new Date());
    const [unblockEndDate, setUnblockEndDate] = useState(
        addDays(new Date(), 1)
    );

    // Notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // API hooks
    const {
        data: calendarData,
        isLoading: isLoadingCalendar,
        refetch: refetchCalendar,
    } = useGetAvailabilityCalendarQuery(
        {
            startDate: format(startDate, "yyyy-MM-dd'T'00:00:00.000'Z'"),
            endDate: format(endDate, "yyyy-MM-dd'T'23:59:59.999'Z'"),
        },
        {
            skip: !startDate || !endDate, // Skip the query until we have valid dates
            refetchOnMountOrArgChange: true,
        }
    );
    const [blockDates, { isLoading: isBlocking }] = useBlockDatesMutation();
    const [unblockDates, { isLoading: isUnblocking }] =
        useUnblockDatesMutation();

    useEffect(() => {
        // Only proceed if calendarDate is valid
        if (!calendarDate) return;

        // Store current date for debugging
        const currentDateMonth = calendarDate.getMonth();
        const currentDateYear = calendarDate.getFullYear();

        // Create date objects with explicit timezone handling
        const newStartDate = startOfMonth(calendarDate);
        newStartDate.setHours(0, 0, 0, 0);

        const newEndDate = endOfMonth(calendarDate);
        newEndDate.setHours(23, 59, 59, 999);

        // Double-check we're not changing months unexpectedly
        if (
            newStartDate.getMonth() !== currentDateMonth ||
            newStartDate.getFullYear() !== currentDateYear
        ) {
            console.warn(
                "WARNING: Month mismatch detected in date calculation",
                {
                    current: `${currentDateMonth}/${currentDateYear}`,
                    calculated: `${newStartDate.getMonth()}/${newStartDate.getFullYear()}`,
                }
            );
        }

        // Log for debugging
        console.log(
            "Updating date range for calendar:",
            format(newStartDate, "yyyy-MM-dd"),
            "to",
            format(newEndDate, "yyyy-MM-dd"),
            "- Current month:",
            format(calendarDate, "MMMM yyyy")
        );

        // Update state
        setStartDate(newStartDate);
        setEndDate(newEndDate);

        // Format dates as strings using date-fns format
        const startDateStr = format(
            newStartDate,
            "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"
        );
        const endDateStr = format(newEndDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");

        console.log(
            "Sending formatted date strings to API:",
            startDateStr,
            endDateStr
        );

        // Manually trigger a refetch with the new parameters
        refetchCalendar({
            startDate: startDateStr,
            endDate: endDateStr,
        }).then(() => {
            // Reset the manual change flag after the API call
            setIsManualDateChange(false);
        });
    }, [calendarDate, refetchCalendar]);

    // 4. Add this useEffect to prevent unexpected month changes
    useEffect(() => {
        // This effect runs only once after the component mounts
        // It ensures the calendar stays on the current month during initialization
        const timer = setTimeout(() => {
            setIsInitialized(true);
        }, 500);

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (calendarData?.data?.events) {
            debugEvents(calendarData.data.events);
        }
    }, [calendarData]);

    // Handle month change in calendar
    const handleDatesSet = (dateInfo) => {
        console.log("datesSet event triggered with date:", dateInfo.start);

        // On first render, don't allow the date to change automatically
        if (initialRenderRef.current) {
            initialRenderRef.current = false;
            console.log(
                "Ignoring first datesSet event to prevent automatic month change"
            );
            return;
        }

        // Skip if this is from a manual navigation
        if (isManualDateChange) {
            console.log("Ignoring datesSet during manual navigation");
            return;
        }

        // Only initialize or change if actually different month
        if (!isInitialized) {
            console.log("Calendar initialized with date:", dateInfo.start);
            setIsInitialized(true);
            setCalendarDate(dateInfo.start);
        } else if (!isSameMonth(dateInfo.start, calendarDate)) {
            console.log("Month changed automatically to:", dateInfo.start);
            setCalendarDate(dateInfo.start);
        } else {
            console.log("No month change needed - same month");
        }
    };

    const handleMonthChange = (newDate) => {
        console.log("Manual month change to:", format(newDate, "yyyy-MM-dd"));
        setIsManualDateChange(true);
        // Ensure we preserve the day when changing months to avoid date shifting
        const newDateWithSameDay = new Date(calendarDate);
        newDateWithSameDay.setMonth(newDate.getMonth());
        newDateWithSameDay.setFullYear(newDate.getFullYear());
        setCalendarDate(newDateWithSameDay);

        // Force update the calendar's visible date if we have a ref to it
        if (calendarRef.current) {
            const calendarApi = calendarRef.current.getApi();
            calendarApi.gotoDate(newDateWithSameDay);
        }
    };

    // Handle event click
    const handleEventClick = (info) => {
        setSelectedEvent(info.event);
        setEventInfoDialogOpen(true);
    };

    // Handle date click
    const handleDateClick = (info) => {
        const clickedDate = new Date(info.dateStr);
        setBlockStartDate(clickedDate);
        setBlockEndDate(addDays(clickedDate, 1));
        setUnblockStartDate(clickedDate);
        setUnblockEndDate(addDays(clickedDate, 1));
    };

    // Handle blocking dates
    const handleBlockDates = async () => {
        try {
            const result = await blockDates({
                startDate: format(blockStartDate, "yyyy-MM-dd"),
                endDate: format(blockEndDate, "yyyy-MM-dd"),
                reason: blockReason,
                isRepeating,
                repeatPattern: isRepeating ? repeatPattern : undefined,
                repeatUntil: isRepeating
                    ? format(repeatUntil, "yyyy-MM-dd")
                    : undefined,
            }).unwrap();

            setSnackbar({
                open: true,
                message: `Successfully blocked ${result.count} dates`,
                severity: "success",
            });

            // Close dialog and reset form
            setBlockDialogOpen(false);
            setBlockReason("");
            setIsRepeating(false);
            refetchCalendar();
        } catch (error) {
            console.error("Failed to block dates:", error);
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to block dates",
                severity: "error",
            });
        }
    };

    // Handle unblocking dates
    const handleUnblockDates = async () => {
        try {
            const result = await unblockDates({
                startDate: format(unblockStartDate, "yyyy-MM-dd"),
                endDate: format(unblockEndDate, "yyyy-MM-dd"),
            }).unwrap();

            setSnackbar({
                open: true,
                message: `Successfully unblocked ${result.count} dates`,
                severity: "success",
            });

            // Close dialog and reset form
            setUnblockDialogOpen(false);
            refetchCalendar();
        } catch (error) {
            console.error("Failed to unblock dates:", error);
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to unblock dates",
                severity: "error",
            });
        }
    };

    // Handle snackbar close
    const handleSnackbarClose = (event, reason) => {
        if (reason === "clickaway") {
            return;
        }
        setSnackbar({ ...snackbar, open: false });
    };

    // Check if a date has any events
    const dateHasEvent = (date) => {
        if (!calendarData || !calendarData.data || !calendarData.data.events) {
            return false;
        }

        return calendarData.data.events.some((event) => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);
            return isWithinInterval(date, { start: eventStart, end: eventEnd });
        });
    };

    // Format date for display
    const formatDate = (date) => {
        return format(new Date(date), "MMMM d, yyyy");
    };

    const processEventsBeforeRendering = (events) => {
        if (!events || !Array.isArray(events)) return [];

        return events.map((event) => {
            // Create a new object instead of modifying the original
            return {
                ...event,
                start:
                    typeof event.start === "string"
                        ? new Date(event.start)
                        : event.start,
                end:
                    typeof event.end === "string"
                        ? new Date(event.end)
                        : event.end,
            };
        });
    };

    // Add a debugging function to help diagnose date issues
    const debugEvents = (events) => {
        if (!events || events.length === 0) {
            console.log("No events to debug");
            return;
        }

        console.log(`Debugging ${events.length} events:`);
        events.forEach((event, index) => {
            console.log(`Event ${index + 1}:`);
            console.log(`- Title: ${event.title}`);
            // Safely access date properties
            console.log(
                `- Start: ${
                    event.start
                        ? typeof event.start === "string"
                            ? event.start
                            : event.start.toISOString()
                        : "undefined"
                }`
            );
            console.log(
                `- End: ${
                    event.end
                        ? typeof event.end === "string"
                            ? event.end
                            : event.end.toISOString()
                        : "undefined"
                }`
            );
            console.log(`- isBlocked: ${event.isBlocked || false}`);
            if (event.reservation) {
                console.log(`- Reservation ID: ${event.reservation.id}`);
                console.log(`- Status: ${event.reservation.status}`);
            }
            console.log("---");
        });
    };

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Header
                    title="Availability Calendar"
                    subtitle="Manage villa availability"
                />
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<Refresh />}
                        onClick={() => refetchCalendar()}
                        sx={{ mr: 1 }}
                        disabled={isLoadingCalendar}
                    >
                        Refresh
                    </Button>
                    <Button
                        variant="outlined"
                        color="secondary"
                        startIcon={<Lock />}
                        onClick={() => setBlockDialogOpen(true)}
                        sx={{ mr: 1 }}
                    >
                        Block Dates
                    </Button>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<LockOpen />}
                        onClick={() => setUnblockDialogOpen(true)}
                    >
                        Unblock Dates
                    </Button>
                </Box>
            </FlexBetween>

            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Card>
                        <CardContent
                            sx={{
                                height: "calc(100vh - 250px)",
                                minHeight: "500px",
                            }}
                        >
                            {isLoadingCalendar ? (
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    alignItems="center"
                                    height="100%"
                                >
                                    <CircularProgress />
                                </Box>
                            ) : (
                                <LocalizationProvider
                                    dateAdapter={AdapterDateFns}
                                >
                                    <FullCalendar
                                        ref={calendarRef}
                                        plugins={[
                                            dayGridPlugin,
                                            timeGridPlugin,
                                            interactionPlugin,
                                        ]}
                                        headerToolbar={{
                                            left: "", // Remove default navigation
                                            center: "title",
                                            right: "dayGridMonth,timeGridWeek",
                                        }}
                                        initialView="dayGridMonth"
                                        initialDate={calendarDate}
                                        events={processEventsBeforeRendering(
                                            calendarData?.data?.events || []
                                        )}
                                        eventClick={handleEventClick}
                                        eventDidMount={(info) => {
                                            console.log(
                                                "Event mounted:",
                                                info.event.title,
                                                info.event.start,
                                                info.event.extendedProps
                                            );
                                        }}
                                        dateClick={handleDateClick}
                                        datesSet={handleDatesSet}
                                        height="100%"
                                        eventTimeFormat={{
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            meridiem: false,
                                        }}
                                        dayMaxEvents={3}
                                        eventDisplay="block"
                                        eventBackgroundColor="#1e88e5"
                                        eventBorderColor="#1e88e5"
                                        timeZone="local"
                                        // Add defaultDate prop to reinforce the initial month
                                        defaultDate={calendarDate}
                                        // Disable date navigation within the calendar
                                        navLinks={false}
                                        dayCellClassNames={(arg) => {
                                            const today = new Date();
                                            if (
                                                arg.date < today &&
                                                arg.date.getDate() !==
                                                    today.getDate()
                                            ) {
                                                return "fc-day-past";
                                            }
                                            return dateHasEvent(arg.date)
                                                ? "fc-day-has-event"
                                                : "";
                                        }}
                                    />
                                </LocalizationProvider>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ display: "flex", alignItems: "center" }}
                            >
                                <Event sx={{ mr: 1 }} /> Legend
                            </Typography>
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={6}>
                                    <Box display="flex" alignItems="center">
                                        <Box
                                            width={16}
                                            height={16}
                                            bgcolor="#4caf50"
                                            borderRadius="50%"
                                            mr={1}
                                        />
                                        <Typography variant="body2">
                                            Confirmed Reservation
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={6}>
                                    <Box display="flex" alignItems="center">
                                        <Box
                                            width={16}
                                            height={16}
                                            bgcolor="#ff9800"
                                            borderRadius="50%"
                                            mr={1}
                                        />
                                        <Typography variant="body2">
                                            Pending Reservation
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={6}>
                                    <Box display="flex" alignItems="center">
                                        <Box
                                            width={16}
                                            height={16}
                                            bgcolor="#2196f3"
                                            borderRadius="50%"
                                            mr={1}
                                        />
                                        <Typography variant="body2">
                                            Checked In
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={6}>
                                    <Box display="flex" alignItems="center">
                                        <Box
                                            width={16}
                                            height={16}
                                            bgcolor="#e57373"
                                            borderRadius="50%"
                                            mr={1}
                                        />
                                        <Typography variant="body2">
                                            Blocked Date
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                            <Box mt={2}>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    <InfoOutlined
                                        sx={{
                                            fontSize: 16,
                                            verticalAlign: "middle",
                                            mr: 0.5,
                                        }}
                                    />
                                    Click on a date to select it for blocking or
                                    unblocking.
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ display: "flex", alignItems: "center" }}
                            >
                                <EventNote sx={{ mr: 1 }} /> Upcoming
                                Reservations
                            </Typography>
                            {isLoadingCalendar ? (
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    py={2}
                                >
                                    <CircularProgress size={24} />
                                </Box>
                            ) : !calendarData?.data?.events ||
                              calendarData.data.events.filter(
                                  (e) => !e.isBlocked
                              ).length === 0 ? (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    py={2}
                                >
                                    No upcoming reservations in this period.
                                </Typography>
                            ) : (
                                // In your upcoming reservations section
                                <Box sx={{ maxHeight: 200, overflowY: "auto" }}>
                                    {!calendarData?.data?.events ||
                                    calendarData.data.events.length === 0 ? (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            py={2}
                                        >
                                            No upcoming reservations in this
                                            period.
                                        </Typography>
                                    ) : (
                                        <>
                                            {/* Debug information */}
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                Found{" "}
                                                {
                                                    calendarData.data.events
                                                        .length
                                                }{" "}
                                                event(s)
                                            </Typography>

                                            {calendarData.data.events
                                                .filter((event) => {
                                                    // Don't filter by date initially, just by blocked status
                                                    return !event.isBlocked;
                                                })
                                                .sort(
                                                    (a, b) =>
                                                        new Date(a.start) -
                                                        new Date(b.start)
                                                )
                                                .slice(0, 5)
                                                .map((event) => (
                                                    <Box
                                                        key={event.id}
                                                        sx={{
                                                            p: 1,
                                                            mb: 1,
                                                            borderLeft: `4px solid ${
                                                                event.color ||
                                                                "#2196f3"
                                                            }`,
                                                            bgcolor:
                                                                "background.default",
                                                            borderRadius: 1,
                                                        }}
                                                    >
                                                        <Typography variant="subtitle2">
                                                            {event.title}
                                                        </Typography>
                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                        >
                                                            {formatDate(
                                                                event.start
                                                            )}{" "}
                                                            to{" "}
                                                            {formatDate(
                                                                event.end
                                                            )}
                                                        </Typography>
                                                    </Box>
                                                ))}
                                        </>
                                    )}
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Block Dates Dialog */}
            <Dialog
                open={blockDialogOpen}
                onClose={() => setBlockDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Block Dates</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Select dates to block. Blocked dates will not be
                        available for booking.
                    </DialogContentText>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="Start Date"
                                    value={blockStartDate}
                                    onChange={(newDate) => {
                                        setBlockStartDate(newDate);
                                        if (newDate > blockEndDate) {
                                            setBlockEndDate(
                                                addDays(newDate, 1)
                                            );
                                        }
                                    }}
                                    minDate={new Date()}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            fullWidth
                                            margin="normal"
                                        />
                                    )}
                                />
                            </LocalizationProvider>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="End Date"
                                    value={blockEndDate}
                                    onChange={setBlockEndDate}
                                    minDate={addDays(blockStartDate, 1)}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            fullWidth
                                            margin="normal"
                                        />
                                    )}
                                />
                            </LocalizationProvider>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                label="Block Reason"
                                value={blockReason}
                                onChange={(e) => setBlockReason(e.target.value)}
                                fullWidth
                                margin="normal"
                                placeholder="e.g., Maintenance, Personal use, etc."
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={isRepeating}
                                        onChange={(e) =>
                                            setIsRepeating(e.target.checked)
                                        }
                                        color="primary"
                                    />
                                }
                                label="Repeating Block"
                            />
                        </Grid>

                        {isRepeating && (
                            <>
                                <Grid item xs={12} sm={6}>
                                    <FormControl fullWidth margin="normal">
                                        <InputLabel>Repeat Pattern</InputLabel>
                                        <Select
                                            value={repeatPattern}
                                            onChange={(e) =>
                                                setRepeatPattern(e.target.value)
                                            }
                                            label="Repeat Pattern"
                                        >
                                            <MenuItem value="weekly">
                                                Weekly
                                            </MenuItem>
                                            <MenuItem value="monthly">
                                                Monthly
                                            </MenuItem>
                                            <MenuItem value="yearly">
                                                Yearly
                                            </MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <LocalizationProvider
                                        dateAdapter={AdapterDateFns}
                                    >
                                        <DatePicker
                                            label="Repeat Until"
                                            value={repeatUntil}
                                            onChange={setRepeatUntil}
                                            minDate={addDays(blockEndDate, 1)}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    fullWidth
                                                    margin="normal"
                                                />
                                            )}
                                        />
                                    </LocalizationProvider>
                                </Grid>
                            </>
                        )}
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBlockDialogOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleBlockDates}
                        color="primary"
                        variant="contained"
                        disabled={isBlocking || blockStartDate >= blockEndDate}
                    >
                        {isBlocking ? "Blocking..." : "Block Dates"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Unblock Dates Dialog */}
            <Dialog
                open={unblockDialogOpen}
                onClose={() => setUnblockDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Unblock Dates</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Select dates to unblock. This will only affect dates
                        that were previously blocked manually.
                    </DialogContentText>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="Start Date"
                                    value={unblockStartDate}
                                    onChange={(newDate) => {
                                        setUnblockStartDate(newDate);
                                        if (newDate > unblockEndDate) {
                                            setUnblockEndDate(
                                                addDays(newDate, 1)
                                            );
                                        }
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            fullWidth
                                            margin="normal"
                                        />
                                    )}
                                />
                            </LocalizationProvider>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="End Date"
                                    value={unblockEndDate}
                                    onChange={setUnblockEndDate}
                                    minDate={addDays(unblockStartDate, 1)}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            fullWidth
                                            margin="normal"
                                        />
                                    )}
                                />
                            </LocalizationProvider>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setUnblockDialogOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUnblockDates}
                        color="primary"
                        variant="contained"
                        disabled={
                            isUnblocking || unblockStartDate >= unblockEndDate
                        }
                    >
                        {isUnblocking ? "Unblocking..." : "Unblock Dates"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Event Info Dialog */}
            <Dialog
                open={eventInfoDialogOpen}
                onClose={() => setEventInfoDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    {selectedEvent?.extendedProps?.isBlocked
                        ? "Blocked Period"
                        : "Reservation Details"}
                </DialogTitle>
                <DialogContent>
                    {selectedEvent && (
                        <Box>
                            <Typography variant="h6">
                                {selectedEvent.title}
                            </Typography>
                            <Divider sx={{ my: 1.5 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Start Date
                                    </Typography>
                                    <Typography variant="body1">
                                        {formatDate(selectedEvent.start)}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        End Date
                                    </Typography>
                                    <Typography variant="body1">
                                        {formatDate(selectedEvent.end)}
                                    </Typography>
                                </Grid>

                                {selectedEvent.extendedProps?.isBlocked ? (
                                    <Grid item xs={12}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Reason
                                        </Typography>
                                        <Typography variant="body1">
                                            {selectedEvent.extendedProps
                                                .reason || "No reason provided"}
                                        </Typography>
                                    </Grid>
                                ) : (
                                    selectedEvent.extendedProps
                                        ?.reservation && (
                                        <>
                                            <Grid item xs={12}>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Guest
                                                </Typography>
                                                <Typography variant="body1">
                                                    {
                                                        selectedEvent
                                                            .extendedProps
                                                            .reservation
                                                            .guestName
                                                    }
                                                </Typography>
                                            </Grid>

                                            <Grid item xs={12}>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Reservation Number
                                                </Typography>
                                                <Typography variant="body1">
                                                    {
                                                        selectedEvent
                                                            .extendedProps
                                                            .reservation.number
                                                    }
                                                </Typography>
                                            </Grid>

                                            <Grid item xs={12}>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Status
                                                </Typography>
                                                <Box
                                                    display="flex"
                                                    alignItems="center"
                                                >
                                                    <Box
                                                        width={12}
                                                        height={12}
                                                        borderRadius="50%"
                                                        bgcolor={
                                                            selectedEvent.backgroundColor ||
                                                            selectedEvent.color
                                                        }
                                                        mr={1}
                                                    />
                                                    <Typography
                                                        variant="body1"
                                                        sx={{
                                                            textTransform:
                                                                "capitalize",
                                                        }}
                                                    >
                                                        {
                                                            selectedEvent
                                                                .extendedProps
                                                                .reservation
                                                                .status
                                                        }
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </>
                                    )
                                )}
                            </Grid>

                            {selectedEvent.extendedProps?.isBlocked && (
                                <Button
                                    variant="outlined"
                                    color="primary"
                                    onClick={() => {
                                        setUnblockStartDate(
                                            new Date(selectedEvent.start)
                                        );
                                        setUnblockEndDate(
                                            new Date(selectedEvent.end)
                                        );
                                        setEventInfoDialogOpen(false);
                                        setUnblockDialogOpen(true);
                                    }}
                                    startIcon={<LockOpen />}
                                    sx={{ mt: 2 }}
                                >
                                    Unblock this period
                                </Button>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEventInfoDialogOpen(false)}>
                        Close
                    </Button>
                    {selectedEvent &&
                        !selectedEvent.extendedProps?.isBlocked &&
                        selectedEvent.extendedProps?.reservation && (
                            <Button
                                color="primary"
                                variant="contained"
                                onClick={() => {
                                    // Navigate to reservation details
                                    window.location.href = `/reservations/${selectedEvent.extendedProps.reservation.id}`;
                                }}
                            >
                                View Full Details
                            </Button>
                        )}
                </DialogActions>
            </Dialog>

            {/* Notification Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={handleSnackbarClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    onClose={handleSnackbarClose}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: "100%" }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AvailabilityCalendar;
