import React from "react";
import { Box, Step, StepLabel, Stepper, styled } from "@mui/material";
import {
    PersonAddOutlined,
    CalendarMonthOutlined,
    LuggageOutlined,
    ReceiptLongOutlined,
} from "@mui/icons-material";

// Create custom styled components with shouldForwardProp
const CustomStepLabel = styled(StepLabel, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'completed'
})(({ theme, active, completed }) => ({
    cursor: "pointer",
    "& .MuiStepLabel-label": {
        color: active || completed ? theme.palette.secondary[300] : undefined,
        fontWeight: active ? "bold" : undefined,
    },
}));

const StepIconBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'completed'
})(({ theme, active, completed }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    borderRadius: "50%",
    backgroundColor: active || completed 
        ? theme.palette.secondary[300]
        : theme.palette.grey[300],
    color: active || completed ? "white" : theme.palette.grey[700],
}));

const ReservationStepper = ({
    steps,
    activeStep,
    setActiveStep,
    isStepValid,
}) => {
    const getStepIcon = (step) => {
        switch (step) {
            case 0:
                return <PersonAddOutlined />;
            case 1:
                return <CalendarMonthOutlined />;
            case 2:
                return <LuggageOutlined />;
            case 3:
                return <ReceiptLongOutlined />;
            default:
                return null;
        }
    };

    const handleStepClick = (index) => {
        if (index < activeStep || isStepValid()) {
            setActiveStep(index);
        }
    };

    return (
        <Stepper
            activeStep={activeStep}
            sx={{
                mb: 4,
                pt: 2,
            }}
        >
            {steps.map((label, index) => {
                const isActive = activeStep === index;
                const isCompleted = activeStep > index;

                return (
                    <Step key={label}>
                        <CustomStepLabel
                            active={isActive}
                            completed={isCompleted}
                            onClick={() => handleStepClick(index)}
                            StepIconComponent={() => (
                                <StepIconBox
                                    active={isActive}
                                    completed={isCompleted}
                                >
                                    {getStepIcon(index)}
                                </StepIconBox>
                            )}
                        >
                            {label}
                        </CustomStepLabel>
                    </Step>
                );
            })}
        </Stepper>
    );
};

export default ReservationStepper;