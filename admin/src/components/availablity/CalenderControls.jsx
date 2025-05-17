import React from "react";
import { Box, Button, ButtonGroup, Tooltip, useTheme } from "@mui/material";
import { 
  ChevronLeft, 
  ChevronRight, 
  Today, 
  CalendarViewMonth, 
  CalendarViewWeek, 
  CalendarViewDay 
} from "@mui/icons-material";
import { format } from "date-fns";
import FlexBetween from "@/components/FlexBetween";

const CalendarControls = ({
  currentDate,
  handlePreviousMonth,
  handleNextMonth,
  handleTodayClick,
  viewMode,
  setViewMode
}) => {
  const theme = useTheme();
  
  return (
    <FlexBetween my={2}>
      <Box>
        <ButtonGroup variant="outlined" size="small">
          <Tooltip title="Previous Month">
            <Button 
              onClick={handlePreviousMonth}
              sx={{
                color: theme.palette.grey[500],
                borderColor: theme.palette.grey[300],
                '&:hover': {
                  backgroundColor: `${theme.palette.secondary.main}15`,
                  borderColor: theme.palette.secondary.main,
                  color: theme.palette.secondary.main
                }
              }}
            >
              <ChevronLeft />
            </Button>
          </Tooltip>
          
          <Tooltip title="Today">
            <Button 
              onClick={handleTodayClick}
              sx={{
                color: theme.palette.grey[500],
                borderColor: theme.palette.grey[300],
                '&:hover': {
                  backgroundColor: `${theme.palette.secondary.main}15`,
                  borderColor: theme.palette.secondary.main,
                  color: theme.palette.secondary.main
                }
              }}
            >
              <Today sx={{ mr: 0.5 }} />
              Today
            </Button>
          </Tooltip>
          
          <Tooltip title="Next Month">
            <Button 
              onClick={handleNextMonth}
              sx={{
                color: theme.palette.grey[500],
                borderColor: theme.palette.grey[300],
                '&:hover': {
                  backgroundColor: `${theme.palette.secondary.main}15`,
                  borderColor: theme.palette.secondary.main,
                  color: theme.palette.secondary.main
                }
              }}
            >
              <ChevronRight />
            </Button>
          </Tooltip>
        </ButtonGroup>
      </Box>
      
      <Box sx={{ 
        fontWeight: 'bold', 
        color: theme.palette.grey[700],
        fontSize: '1.1rem'
      }}>
        {format(currentDate, "MMMM yyyy")}
      </Box>
      
      <Box>
        <ButtonGroup variant="outlined" size="small">
          <Tooltip title="Month View">
            <Button 
              onClick={() => setViewMode("month")}
              variant={viewMode === "month" ? "contained" : "outlined"}
              sx={{
                ...(viewMode === "month" 
                  ? {
                      backgroundColor: theme.palette.secondary.main,
                      color: theme.palette.grey[100],
                      '&:hover': {
                        backgroundColor: theme.palette.secondary.dark
                      }
                    } 
                  : {
                      color: theme.palette.grey[500],
                      borderColor: theme.palette.grey[300],
                      '&:hover': {
                        backgroundColor: `${theme.palette.secondary.main}15`,
                        borderColor: theme.palette.secondary.main,
                        color: theme.palette.secondary.main
                      }
                    })
              }}
            >
              <CalendarViewMonth />
            </Button>
          </Tooltip>
          
          <Tooltip title="Week View">
            <Button 
              onClick={() => setViewMode("week")}
              variant={viewMode === "week" ? "contained" : "outlined"}
              sx={{
                ...(viewMode === "week" 
                  ? {
                      backgroundColor: theme.palette.secondary.main,
                      color: theme.palette.grey[100],
                      '&:hover': {
                        backgroundColor: theme.palette.secondary.dark
                      }
                    } 
                  : {
                      color: theme.palette.grey[500],
                      borderColor: theme.palette.grey[300],
                      '&:hover': {
                        backgroundColor: `${theme.palette.secondary.main}15`,
                        borderColor: theme.palette.secondary.main,
                        color: theme.palette.secondary.main
                      }
                    })
              }}
            >
              <CalendarViewWeek />
            </Button>
          </Tooltip>
          
          <Tooltip title="Day View">
            <Button 
              onClick={() => setViewMode("day")}
              variant={viewMode === "day" ? "contained" : "outlined"}
              sx={{
                ...(viewMode === "day" 
                  ? {
                      backgroundColor: theme.palette.secondary.main,
                      color: theme.palette.grey[100],
                      '&:hover': {
                        backgroundColor: theme.palette.secondary.dark
                      }
                    } 
                  : {
                      color: theme.palette.grey[500],
                      borderColor: theme.palette.grey[300],
                      '&:hover': {
                        backgroundColor: `${theme.palette.secondary.main}15`,
                        borderColor: theme.palette.secondary.main,
                        color: theme.palette.secondary.main
                      }
                    })
              }}
            >
              <CalendarViewDay />
            </Button>
          </Tooltip>
        </ButtonGroup>
      </Box>
    </FlexBetween>
  );
};

export default CalendarControls;