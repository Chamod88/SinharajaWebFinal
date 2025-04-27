import React, { useEffect, useState } from "react";
import {
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    useTheme,
    Collapse,
} from "@mui/material";
import {
    SettingsOutlined,
    ChevronLeft,
    ChevronRightOutlined,
    HomeOutlined,
    ShoppingCartOutlined,
    Groups2Outlined,
    ReceiptLongOutlined,
    PointOfSaleOutlined,
    TrendingUpOutlined,
    ExpandLess,
    ExpandMore,
    CollectionsOutlined,
    LuggageOutlined,
    EventAvailableOutlined,
    AddOutlined,
    AccountCircle,
     Logout 
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import FlexBetween from "./FlexBetween";
import { useDispatch } from "react-redux";
import Logo from "@/assets/logo/logo.PNG";
import { useLazyLogoutQuery, logoutAction } from "@/state/authSlice";
// Define the navigation structure with collapsible sections
const navSections = [
    {
        header: null,
        items: [
            {
                text: "Dashboard",
                icon: <HomeOutlined />,
                path: "dashboard",
            },
        ],
    },
    {
        header: "Reservations",
        items: [
            {
                text: "New Reservation",
                icon: <AddOutlined />,
                path: "new-reservation",
            },
            {
                text: "All Reservations",
                icon: <Groups2Outlined />,
                path: "all-reservations",
            },
            {
                text: "Availability",
                icon: <EventAvailableOutlined />,
                path: "availablity",
            },
        ],
    },
    {
        header: "Invoices",
        items: [
            {
                text: "New Invoice",
                icon: <PointOfSaleOutlined />,
                path: "new-invoice",
            },
            {
                text: "All Invoices",
                icon: <ReceiptLongOutlined />,
                path: "invoices",
            },
        ],
    },
    {
        header: "Packages",
        items: [
            {
                text: "New Package",
                icon: <ShoppingCartOutlined />,
                path: "new-package",
            },
            {
                text: "Manage Packages",
                icon: <LuggageOutlined />,
                path: "packages",
            },
        ],
    },
    {
        header: "Add-ons",
        items: [
            {
                text: "Manage Add-ons",
                icon: <TrendingUpOutlined />,
                path: "add-ons",
            },
        ],
    },
    {
        header: "Gallery",
        items: [
            {
                text: "Manage Gallery",
                icon: <CollectionsOutlined />,
                path: "gallery",
            },
        ],
    },
];

const Sidebar = ({
    user,
    drawerWidth,
    isSidebarOpen,
    setIsSidebarOpen,
    isNonMobile,
}) => {
    const { pathname } = useLocation();
    const [active, setActive] = useState("");
    const navigate = useNavigate();
    const theme = useTheme();
    const dispatch = useDispatch();

    // State to track which sections are expanded
    const [expandedSections, setExpandedSections] = useState({});
    const [triggerLogout] = useLazyLogoutQuery();

    // Initialize expanded state based on active path
    useEffect(() => {
        const currentPath = pathname.substring(1);
        setActive(currentPath);

        // Auto-expand section containing active item
        const newExpandedState = {};
        navSections.forEach((section) => {
            if (section.header) {
                const containsActive = section.items.some(
                    (item) =>
                        item.path === currentPath ||
                        currentPath.startsWith(item.path + "/")
                );
                if (containsActive) {
                    newExpandedState[section.header] = true;
                }
            }
        });
        setExpandedSections(newExpandedState);
    }, [pathname]);

    // Toggle section expansion
    const handleToggleSection = (header) => {
        setExpandedSections((prev) => ({
            ...prev,
            [header]: !prev[header],
        }));
    };

    const handleLogout = async () => {
        try {
            // Call the logout API endpoint
            await triggerLogout().unwrap();
            // Dispatch the local logout action to clear state
            dispatch(logoutAction());
            // Redirect to login page
            navigate('/login');
        } catch (error) {
            console.error("Logout failed:", error);
            // Even if API call fails, still perform local logout
            dispatch(logoutAction());
            navigate('/login');
        }
    };

    return (
        <Box component="nav">
            {isSidebarOpen && (
                <Drawer
                    open={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    variant="persistent"
                    anchor="left"
                    sx={{
                        width: drawerWidth,
                        "& .MuiDrawer-paper": {
                            color: theme.palette.secondary[200],
                            backgroundColor: theme.palette.background.alt,
                            boxSizing: "border-box",
                            borderWidth: isNonMobile ? "0" : "2px",
                            width: drawerWidth,
                            overflowY: "auto",
                            "&::-webkit-scrollbar": {
                                display: "none",
                            },
                            scrollbarWidth: "none", // Firefox
                            msOverflowStyle: "none", // IE and Edge
                        },
                    }}
                >
                    <Box width="100%">
                        <Box m="1.5rem 2rem 2rem 2rem">
                            <FlexBetween color={theme.palette.secondary.main}>
                                <Box
                                    display="flex"
                                    alignItems="center"
                                    gap="0.5rem"
                                >
                                    <Box
                                        component="img"
                                        src={Logo}
                                        alt="Logo"
                                        sx={{
                                            height: "60px",
                                            width: "auto",
                                            objectFit: "cover",
                                        }}
                                    />
                                </Box>
                                {!isNonMobile && (
                                    <IconButton
                                        onClick={() => setIsSidebarOpen(false)}
                                    >
                                        <ChevronLeft />
                                    </IconButton>
                                )}
                            </FlexBetween>
                        </Box>
                        <List>
                            {navSections.map((section, sectionIndex) => (
                                <React.Fragment
                                    key={
                                        section.header ||
                                        `section-${sectionIndex}`
                                    }
                                >
                                    {section.header && (
                                        <ListItemButton
                                            onClick={() =>
                                                handleToggleSection(
                                                    section.header
                                                )
                                            }
                                            sx={{
                                                pl: 3,
                                                py: 1.5,
                                            }}
                                        >
                                            <ListItemText
                                                primary={section.header}
                                                primaryTypographyProps={{
                                                    fontWeight: "bold",
                                                    variant: "subtitle1",
                                                }}
                                            />
                                            {expandedSections[
                                                section.header
                                            ] ? (
                                                <ExpandLess />
                                            ) : (
                                                <ExpandMore />
                                            )}
                                        </ListItemButton>
                                    )}

                                    <Collapse
                                        in={
                                            section.header
                                                ? expandedSections[
                                                      section.header
                                                  ]
                                                : true
                                        }
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List component="div" disablePadding>
                                            {section.items.map((item) => {
                                                const isActive =
                                                    active === item.path ||
                                                    active.startsWith(
                                                        item.path + "/"
                                                    );

                                                return (
                                                    <ListItem
                                                        key={item.text}
                                                        disablePadding
                                                    >
                                                        <ListItemButton
                                                            selected={isActive}
                                                            onClick={() => {
                                                                navigate(
                                                                    `/${item.path}`
                                                                );
                                                                setActive(
                                                                    item.path
                                                                );
                                                            }}
                                                            sx={{
                                                                pl: section.header
                                                                    ? 4
                                                                    : 3,
                                                                "&.Mui-selected":
                                                                    {
                                                                        backgroundColor:
                                                                            theme
                                                                                .palette
                                                                                .secondary[300],
                                                                        color: theme
                                                                            .palette
                                                                            .primary[600],
                                                                        "&:hover":
                                                                            {
                                                                                backgroundColor:
                                                                                    theme
                                                                                        .palette
                                                                                        .secondary[300],
                                                                                color: theme
                                                                                    .palette
                                                                                    .primary[600],
                                                                            },
                                                                    },
                                                                "&:hover": {
                                                                    backgroundColor:
                                                                        isActive
                                                                            ? theme
                                                                                  .palette
                                                                                  .secondary[300]
                                                                            : theme
                                                                                  .palette
                                                                                  .secondary[100] +
                                                                              "20",
                                                                    color: isActive
                                                                        ? theme
                                                                              .palette
                                                                              .primary[600]
                                                                        : theme
                                                                              .palette
                                                                              .secondary[100],
                                                                },
                                                                color: isActive
                                                                    ? theme
                                                                          .palette
                                                                          .primary[600]
                                                                    : theme
                                                                          .palette
                                                                          .secondary[200],
                                                            }}
                                                        >
                                                            <ListItemIcon
                                                                sx={{
                                                                    color: isActive
                                                                        ? theme
                                                                              .palette
                                                                              .primary[600]
                                                                        : theme
                                                                              .palette
                                                                              .secondary[200],
                                                                    minWidth:
                                                                        "36px", // Make icons more compact
                                                                }}
                                                            >
                                                                {item.icon}
                                                            </ListItemIcon>
                                                            <ListItemText
                                                                primary={
                                                                    item.text
                                                                }
                                                            />
                                                            {isActive && (
                                                                <ChevronRightOutlined
                                                                    sx={{
                                                                        ml: "auto",
                                                                    }}
                                                                />
                                                            )}
                                                        </ListItemButton>
                                                    </ListItem>
                                                );
                                            })}
                                        </List>
                                    </Collapse>
                                </React.Fragment>
                            ))}
                        </List>
                    </Box>

                    <Box mt="auto" pb={2}>
                        <Divider />
                        <FlexBetween
                            textTransform="none"
                            gap="1rem"
                            m="1.5rem 2rem 0.5rem 3rem"
                        >
                            <AccountCircle
                                sx={{
                                    fontSize: "40px",
                                    color: theme.palette.secondary.main,
                                }}
                            />
                            <Box textAlign="left">
                                <Typography
                                    fontSize="0.9rem"
                                    fontWeight="bold"
                                    sx={{
                                        color: theme.palette.secondary[100],
                                    }}
                                >
                                    {user?.name || "Admin "}
                                </Typography>
                            </Box>
                            <IconButton
                                onClick={handleLogout}
                                sx={{
                                    color: theme.palette.error.main,
                                    "&:hover": {
                                        bgcolor: `${theme.palette.error.main}20`,
                                    },
                                }}
                            >
                                <Logout />
                            </IconButton>
                        </FlexBetween>
                    </Box>
                </Drawer>
            )}
        </Box>
    );
};

export default Sidebar;
