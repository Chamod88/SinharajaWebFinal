import React from "react";
import { Typography, Box, useTheme } from "@mui/material";
import FlexBetween from "./FlexBetween";

const Header = ({ title }) => {
  const theme = useTheme();
  
  return (
    <Box mb="30px">
      <Typography
        variant="h3"
        color={theme.palette.secondary[100]}
        fontWeight="bold"
        sx={{ mb: "5px" }}
      >
        {title}
      </Typography>
    </Box>
  );
};

export default Header;