import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import FlexBetween from "@/components/FlexBetween";

const InvoiceItemsCard = ({
  invoiceData,
  handleChange,
  handleItemChange,
  handleAddItem,
  handleRemoveItem,
  formatCurrency,
  theme
}) => {
  return (
    <Grid item xs={12} sx={{ mb: 3 }}>
      <Card>
        <CardContent>
          <FlexBetween mb={2}>
            <Typography variant="h6">Invoice Items</Typography>
            <Button
              variant="contained"
              size="small"
              color="primary"
              startIcon={<Add />}
              onClick={handleAddItem}
            >
              Add Item
            </Button>
          </FlexBetween>
          <Divider sx={{ mb: 2 }} />

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: theme.palette.background.alt }}>
                  <TableCell width="40%">Description</TableCell>
                  <TableCell width="15%">Type</TableCell>
                  <TableCell width="10%" align="center">Quantity</TableCell>
                  <TableCell width="15%" align="right">Rate</TableCell>
                  <TableCell width="15%" align="right">Amount</TableCell>
                  <TableCell width="5%" align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoiceData.items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <TextField
                        fullWidth
                        size="small"
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                        placeholder="Item description"
                      />
                    </TableCell>
                    <TableCell>
                      <Select
                        fullWidth
                        size="small"
                        value={item.type}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "type",
                            e.target.value
                          )
                        }
                      >
                        <MenuItem value="accommodation">Accommodation</MenuItem>
                        <MenuItem value="package">Package</MenuItem>
                        <MenuItem value="addon">Add-on</MenuItem>
                        <MenuItem value="tax">Tax</MenuItem>
                        <MenuItem value="discount">Discount</MenuItem>
                        <MenuItem value="other">Other</MenuItem>
                      </Select>
                    </TableCell>
                    <TableCell align="center">
                      <TextField
                        type="number"
                        size="small"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "quantity",
                            Number(e.target.value)
                          )
                        }
                        InputProps={{
                          inputProps: {
                            min: 1,
                            step: 1,
                          },
                        }}
                        sx={{ width: 80 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <TextField
                        type="number"
                        size="small"
                        value={item.rate}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "rate",
                            Number(e.target.value)
                          )
                        }
                        InputProps={{
                          inputProps: {
                            min: 0,
                            step: 0.01,
                          },
                          startAdornment: (
                            <InputAdornment position="start">
                              LKR
                            </InputAdornment>
                          ),
                        }}
                        sx={{ width: 120 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      {formatCurrency(item.amount)}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveItem(index)}
                        disabled={invoiceData.items.length === 1}
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Totals Section */}
          <Box
            sx={{
              mt: 3,
              ml: "auto",
              width: {
                xs: "100%",
                sm: "50%",
                md: "40%",
              },
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body1" align="right">
                  Subtotal:
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" align="right" fontWeight="bold">
                  {formatCurrency(invoiceData.subtotal)}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <TextField
                  label="Tax Rate (%)"
                  type="number"
                  name="taxRate"
                  value={invoiceData.taxRate}
                  onChange={handleChange}
                  InputProps={{
                    inputProps: {
                      min: 0,
                      max: 100,
                      step: 0.1,
                    },
                  }}
                  size="small"
                />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" align="right">
                  {formatCurrency(invoiceData.taxAmount)}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <TextField
                  label="Discount"
                  type="number"
                  name="discountAmount"
                  value={invoiceData.discountAmount}
                  onChange={handleChange}
                  InputProps={{
                    inputProps: {
                      min: 0,
                      step: 0.01,
                    },
                    startAdornment: (
                      <InputAdornment position="start">
                        LKR
                      </InputAdornment>
                    ),
                  }}
                  size="small"
                />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" align="right" color="error">
                  -{formatCurrency(invoiceData.discountAmount)}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={6}>
                <Typography variant="h6" align="right">
                  Total:
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="h6" align="right" fontWeight="bold">
                  {formatCurrency(invoiceData.total)}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default InvoiceItemsCard;