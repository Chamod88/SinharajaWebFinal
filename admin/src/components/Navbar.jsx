import React, { useState } from "react";
import {
    LightModeOutlined,
    DarkModeOutlined,
    Menu as MenuIcon,
    SettingsOutlined,
    ArrowDropDownOutlined,
    AccountCircle,
    Logout,
} from "@mui/icons-material";
import FlexBetween from "@/components/FlexBetween";
import { useDispatch } from "react-redux";
import { setMode } from "@/state";
import { useNavigate } from "react-router-dom";
import { useLazyLogoutQuery, logoutAction } from "@/state/authSlice";
import {
    AppBar,
    Button,  
    Box,   
    IconButton,
    Menu,
    MenuItem,
    Toolbar,
    Typography, 
    useTheme,
    Divider,
    ListItemIcon,
} from "@mui/material";

const Navbar = ({ user, isSidebarOpen, setIsSidebarOpen }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const theme = useTheme();
    
    // RTK Query lazy logout
    const [triggerLogout] = useLazyLogoutQuery();

    const [anchorEl, setAnchorEl] = useState(null);
    const isOpen = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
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
        handleClose();
    };

    return (
        <AppBar
            sx={{
                position: "static",
                background: "none",
                boxShadow: "none",
            }}
        >
            <Toolbar
                sx={{
                    justifyContent: "space-between",
                }}
            >
                {/* LEFT SIDE */}
                <FlexBetween>
                    <IconButton
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    >
                        <MenuIcon />
                    </IconButton>
                </FlexBetween>

                {/* RIGHT SIDE */}
                <FlexBetween gap="1rem">
                    <IconButton
                        onClick={() => {
                            dispatch(setMode());
                        }}
                    >
                        {theme.palette.mode === "dark" ? (
                            <DarkModeOutlined sx={{ fontSize: "25px" }} />
                        ) : (
                            <LightModeOutlined sx={{ fontSize: "25px" }} />
                        )}
                    </IconButton>
                    <IconButton>
                        <SettingsOutlined sx={{ fontSize: "25px" }} />
                    </IconButton>
                    <FlexBetween>
                        <Button
                            onClick={handleClick}
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                textTransform: "none",
                                gap: "1rem",
                                borderRadius: "24px",
                                padding: "0.5rem 1rem",
                                "&:hover": {
                                    backgroundColor: theme.palette.background.alt,
                                }
                            }}
                        >
                            <AccountCircle 
                                sx={{ 
                                    fontSize: "32px",
                                    color: theme.palette.secondary.main
                                }} 
                            />
                            <Box textAlign="left" sx={{ display: { xs: "none", md: "block" } }}>
                                <Typography
                                    fontSize="0.85rem"
                                    fontWeight="bold"
                                    sx={{
                                        color: theme.palette.secondary[100],
                                    }}
                                >
                                    {user?.name || "Admin User"}
                                </Typography>
                                <Typography
                                    fontSize="0.75rem"
                                    sx={{
                                        color: theme.palette.secondary[200],
                                    }}
                                >
                                    {user?.role || "Administrator"}
                                </Typography>
                            </Box>
                            <ArrowDropDownOutlined
                                sx={{
                                    color: theme.palette.secondary[300],
                                    fontSize: "25px",
                                }}
                            />
                        </Button>
                        <Menu
                            anchorEl={anchorEl}
                            open={isOpen}
                            onClose={handleClose}
                            anchorOrigin={{
                                vertical: "bottom",
                                horizontal: "right",
                            }}
                            transformOrigin={{
                                vertical: "top",
                                horizontal: "right",
                            }}
                            PaperProps={{
                                elevation: 3,
                                sx: {
                                    mt: 1,
                                    width: 200,
                                    borderRadius: "10px",
                                    overflow: "visible",
                                    bgcolor: theme.palette.background.alt,
                                    "& .MuiMenuItem-root": {
                                        px: 2,
                                        py: 1.5,
                                    },
                                }
                            }}
                        >
                            <MenuItem onClick={handleClose}>
                                <ListItemIcon>
                                    <AccountCircle fontSize="small" color="secondary" />
                                </ListItemIcon>
                                Profile
                            </MenuItem>
                            <MenuItem onClick={handleClose}>
                                <ListItemIcon>
                                    <SettingsOutlined fontSize="small" color="secondary" />
                                </ListItemIcon>
                                Settings
                            </MenuItem>
                            <Divider />
                            <MenuItem 
                                onClick={handleLogout}
                                sx={{ 
                                    color: theme.palette.error.main,
                                    "&:hover": {
                                        bgcolor: `${theme.palette.error.main}20`,
                                    }
                                }}
                            >
                                <ListItemIcon>
                                    <Logout fontSize="small" sx={{ color: theme.palette.error.main }} />
                                </ListItemIcon>
                                Logout
                            </MenuItem>
                        </Menu>
                    </FlexBetween>
                </FlexBetween>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;