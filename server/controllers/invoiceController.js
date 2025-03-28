// controllers/invoiceController.js
import asyncHandler from "../middleware/asyncHandler.js";
import Invoice from "../models/Invoice.js";
import Reservation from "../models/Reservation.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit-table";
import nodemailer from "nodemailer";
import { format, differenceInDays } from "date-fns";

// Configure __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * @desc    Get all invoices with filtering, sorting, and pagination
 * @route   GET /api/invoices
 * @access  Private
 */
export const getInvoices = asyncHandler(async (req, res) => {
    // Extract query parameters
    const {
        page = 0,
        pageSize = 10,
        sort = '{"createdAt":-1}',
        search = "",
        status = "",
        startDate = "",
        endDate = "",
    } = req.query;

    // Build query
    const query = {};

    // Filter by status if provided
    if (status) {
        query.status = status;
    }

    // Filter by date range if provided
    if (startDate || endDate) {
        query.issueDate = {};
        if (startDate) query.issueDate.$gte = new Date(startDate);
        if (endDate) query.issueDate.$lte = new Date(endDate);
    }

    // Search by invoice number, customer name, or email
    if (search) {
        query.$or = [
            { invoiceNumber: { $regex: search, $options: "i" } },
            { customerName: { $regex: search, $options: "i" } },
            { customerEmail: { $regex: search, $options: "i" } },
            { reservationNumber: { $regex: search, $options: "i" } },
        ];
    }

    // Calculate pagination parameters
    const skip = parseInt(page) * parseInt(pageSize);

    // Determine sort order
    let sortOptions = { createdAt: -1 }; // Default sort
    if (sort) {
        try {
            sortOptions = JSON.parse(sort);
        } catch (error) {
            console.error("Invalid sort parameter", error);
        }
    }

    try {
        // Execute query with pagination
        const invoices = await Invoice.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(pageSize))
            .populate(
                "reservationId",
                "reservationNumber checkInDate checkOutDate"
            );

        // Get total count for pagination info
        const total = await Invoice.countDocuments(query);

        res.status(200).json({
            success: true,
            count: invoices.length,
            total,
            pagination: {
                page: parseInt(page),
                pageSize: parseInt(pageSize),
                pageCount: Math.ceil(total / parseInt(pageSize)),
            },
            data: invoices,
        });
    } catch (error) {
        console.error("Error fetching invoices:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching invoices",
            error: error.message,
        });
    }
});

/**
 * @desc    Get single invoice by ID
 * @route   GET /api/invoices/:id
 * @access  Private
 */
export const getInvoice = asyncHandler(async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id).populate(
            "reservationId",
            "reservationNumber checkInDate checkOutDate"
        );

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        res.status(200).json({
            success: true,
            data: invoice,
        });
    } catch (error) {
        console.error("Error fetching invoice:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error fetching invoice",
            error: error.message,
        });
    }
});

/**
 * @desc    Create a new invoice
 * @route   POST /api/invoices
 * @access  Private
 */
// Updated createInvoice controller function with better data handling

export const createInvoice = asyncHandler(async (req, res) => {
    try {
        // Log the original request body in development
        if (process.env.NODE_ENV === "development") {
            console.log(
                "Create invoice request body:",
                JSON.stringify(req.body, null, 2)
            );
        }

        // Ensure numeric values are properly parsed
        const parsedBody = {
            ...req.body,
            taxRate: parseFloat(req.body.taxRate) || 0,
            discountAmount: parseFloat(req.body.discountAmount) || 0,
            adults: parseInt(req.body.adults) || 1,
            children: parseInt(req.body.children) || 0,
            nights: parseInt(req.body.nights) || 0,

            // Ensure items have proper numeric values
            items: Array.isArray(req.body.items)
                ? req.body.items.map((item) => ({
                      ...item,
                      quantity: parseInt(item.quantity) || 1,
                      rate: parseFloat(item.rate) || 0,
                      amount: parseFloat(item.amount) || 0,
                  }))
                : [],
        };

        // Generate invoice number
        const invoiceNumber = await Invoice.generateInvoiceNumber();

        // If reservation ID is provided, get guest details
        if (parsedBody.reservationId) {
            const reservation = await Reservation.findById(
                parsedBody.reservationId
            );

            if (!reservation) {
                return res.status(404).json({
                    success: false,
                    message: "Reservation not found",
                });
            }

            // Use guest details from reservation if not provided
            parsedBody.customerName =
                parsedBody.customerName ||
                `${reservation.firstName} ${reservation.lastName}`;
            parsedBody.customerEmail =
                parsedBody.customerEmail || reservation.email;
            parsedBody.customerPhone =
                parsedBody.customerPhone || reservation.phone;
            parsedBody.customerAddress =
                parsedBody.customerAddress || reservation.address;
            parsedBody.reservationNumber = reservation.reservationNumber;

            // Set stay details
            parsedBody.checkInDate =
                parsedBody.checkInDate || reservation.checkInDate;
            parsedBody.checkOutDate =
                parsedBody.checkOutDate || reservation.checkOutDate;
            parsedBody.adults = parsedBody.adults || reservation.adults;
            parsedBody.children =
                parsedBody.children || reservation.children || 0;

            // Calculate nights
            if (parsedBody.checkInDate && parsedBody.checkOutDate) {
                parsedBody.nights = differenceInDays(
                    new Date(parsedBody.checkOutDate),
                    new Date(parsedBody.checkInDate)
                );
            }

            // Set package details
            parsedBody.packageId =
                parsedBody.packageId || reservation.packageId;
            if (parsedBody.packageId) {
                // You'd normally fetch this from your packages collection
                const packageDetails = {
                    basic: { name: "Basic Package", price: 0 },
                    breakfast: { name: "Breakfast Included", price: 25 },
                    halfboard: { name: "Half Board", price: 50 },
                    fullboard: { name: "Full Board", price: 75 },
                    allInclusive: { name: "All Inclusive", price: 100 },
                };

                parsedBody.packageName =
                    packageDetails[parsedBody.packageId]?.name ||
                    "Basic Package";
            }
        }

        // Double-check that required fields are present
        const requiredFields = ["customerName", "customerEmail", "dueDate"];
        const missingFields = requiredFields.filter(
            (field) => !parsedBody[field]
        );

        if (
            missingFields.length > 0 ||
            !Array.isArray(parsedBody.items) ||
            parsedBody.items.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: [
                    ...missingFields.map((field) => ({
                        message: `${
                            field.charAt(0).toUpperCase() +
                            field
                                .slice(1)
                                .replace(/([A-Z])/g, " $1")
                                .toLowerCase()
                        } is required`,
                        path: [field],
                    })),
                    ...(!Array.isArray(parsedBody.items) ||
                    parsedBody.items.length === 0
                        ? [
                              {
                                  message:
                                      "At least one invoice item is required",
                                  path: ["items"],
                              },
                          ]
                        : []),
                ],
            });
        }

        // Create the invoice
        const invoice = await Invoice.create({
            ...parsedBody,
            invoiceNumber,
            createdBy: req.user?.id || "system",
        });

        res.status(201).json({
            success: true,
            message: "Invoice created successfully",
            data: invoice,
        });
    } catch (error) {
        console.error("Error creating invoice:", error);
        res.status(500).json({
            success: false,
            message: "Error creating invoice",
            error: error.message,
        });
    }
});

/**
 * @desc    Create a new invoice from reservation
 * @route   POST /api/invoices/from-reservation/:reservationId
 * @access  Private
 */
export const createInvoiceFromReservation = asyncHandler(async (req, res) => {
    try {
        const { reservationId } = req.params;

        // Check if reservation exists
        const reservation = await Reservation.findById(reservationId);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found",
            });
        }

        // Check if invoice already exists for this reservation
        const existingInvoice = await Invoice.findOne({ reservationId });

        if (existingInvoice) {
            return res.status(400).json({
                success: false,
                message: "An invoice already exists for this reservation",
                data: existingInvoice,
            });
        }

        // Create invoice using the static method
        const invoice = await Invoice.createFromReservation(reservationId);

        res.status(201).json({
            success: true,
            message: "Invoice created successfully from reservation",
            data: invoice,
        });
    } catch (error) {
        console.error("Error creating invoice from reservation:", error);
        res.status(500).json({
            success: false,
            message: "Error creating invoice from reservation",
            error: error.message,
        });
    }
});

/**
 * @desc    Update invoice
 * @route   PUT/PATCH /api/invoices/:id
 * @access  Private
 */
export const updateInvoice = asyncHandler(async (req, res) => {
    try {
        let invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        // console.log(
        //     "Update invoice request body:",
        //     JSON.stringify(req.body, null, 2)
        // );
        // console.log("reservationId type:", typeof req.body.reservationId);

        // Don't allow updating paid invoices
        if (invoice.status === "paid" && req.body.status !== "paid") {
            return res.status(400).json({
                success: false,
                message: "Paid invoices cannot be modified",
            });
        }

        // If items are being updated, recalculate totals
        if (req.body.items) {
            const subtotal = req.body.items.reduce(
                (total, item) => total + item.amount,
                0
            );
            const taxAmount =
                (subtotal * (req.body.taxRate || invoice.taxRate)) / 100;
            const discountAmount =
                req.body.discountAmount || invoice.discountAmount;

            req.body.subtotal = subtotal;
            req.body.taxAmount = taxAmount;
            req.body.total = subtotal + taxAmount - discountAmount;
        }

        // Update the invoice
        invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            message: "Invoice updated successfully",
            data: invoice,
        });
    } catch (error) {
        console.error("Error updating invoice:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error updating invoice",
            error: error.message,
        });
    }
});

/**
 * @desc    Delete invoice
 * @route   DELETE /api/invoices/:id
 * @access  Private/Admin
 */
export const deleteInvoice = asyncHandler(async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        // Only allow deleting draft invoices
        if (invoice.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft invoices can be deleted",
            });
        }

        await invoice.deleteOne();

        res.status(200).json({
            success: true,
            message: "Invoice deleted successfully",
            data: {},
        });
    } catch (error) {
        console.error("Error deleting invoice:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error deleting invoice",
            error: error.message,
        });
    }
});

/**
 * @desc    Mark invoice as paid
 * @route   PATCH /api/invoices/:id/mark-paid
 * @access  Private
 */
export const markInvoiceAsPaid = asyncHandler(async (req, res) => {
    try {
        const { paymentMethod, paymentDate } = req.body;

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        // Update invoice status and payment details
        invoice.status = "paid";
        invoice.paymentMethod = paymentMethod || invoice.paymentMethod;
        invoice.paymentDate = paymentDate || new Date();

        await invoice.save();

        res.status(200).json({
            success: true,
            message: "Invoice marked as paid",
            data: invoice,
        });
    } catch (error) {
        console.error("Error marking invoice as paid:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid invoice ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error marking invoice as paid",
            error: error.message,
        });
    }
});

/**
 * @desc    Generate PDF invoice
 * @route   GET /api/invoices/:id/pdf
 * @access  Private
 */
export const generateInvoicePdf = asyncHandler(async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id).populate(
            "reservationId",
            "reservationNumber checkInDate checkOutDate"
        );

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        // Create a new PDF document
        const doc = new PDFDocument({ margin: 50 });

        // Set response headers for PDF download
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `inline; filename=invoice-${invoice.invoiceNumber}.pdf`
        );

        // Pipe the PDF to the response
        doc.pipe(res);

        // Add company logo
        const logoPath = path.join(__dirname, "../public/images/logo.png");
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 45, { width: 150 });
        }

        // Add invoice title and number
        doc.fontSize(20).text("INVOICE", 450, 50);
        doc.fontSize(10).text(`Invoice #: ${invoice.invoiceNumber}`, 450, 80);
        doc.text(
            `Issue Date: ${format(
                new Date(invoice.issueDate),
                "MMMM dd, yyyy"
            )}`,
            450,
            95
        );
        doc.text(
            `Due Date: ${format(new Date(invoice.dueDate), "MMMM dd, yyyy")}`,
            450,
            110
        );

        // Add company info
        doc.fontSize(14).text("Dome Villa Sinharaja", 50, 130);
        doc.fontSize(10).text("123 Paradise Lane", 50, 150);
        doc.text("Sinharaja Forest Reserve", 50, 165);
        doc.text("Sri Lanka", 50, 180);
        doc.text("Email: info@domevillasinharaja.com", 50, 195);
        doc.text("Phone: +94 123 456 789", 50, 210);

        // Add customer info
        doc.fontSize(14).text("Bill To:", 50, 240);
        doc.fontSize(10).text(invoice.customerName, 50, 260);
        if (invoice.customerAddress)
            doc.text(invoice.customerAddress, 50, 275, { width: 200 });
        doc.text(`Email: ${invoice.customerEmail}`, 50, 305);
        if (invoice.customerPhone)
            doc.text(`Phone: ${invoice.customerPhone}`, 50, 320);

        // Add reservation details
        doc.fontSize(12).text("Reservation Details:", 350, 240);
        doc.fontSize(9).text(
            `Reservation #: ${invoice.reservationNumber || "N/A"}`,
            350,
            260
        );

        if (invoice.checkInDate) {
            doc.text(
                `Check-in: ${format(
                    new Date(invoice.checkInDate),
                    "MMMM dd, yyyy"
                )}`,
                350,
                275
            );
        }

        if (invoice.checkOutDate) {
            doc.text(
                `Check-out: ${format(
                    new Date(invoice.checkOutDate),
                    "MMMM dd, yyyy"
                )}`,
                350,
                290
            );
        }

        if (invoice.nights) {
            doc.text(`Stay Duration: ${invoice.nights} nights`, 350, 305);
        }

        if (invoice.packageName) {
            doc.text(`Package: ${invoice.packageName}`, 350, 320);
        }

        // Add invoice items
        const invoiceTableTop = 350;

        // Set up the invoice table
        const table = {
            headers: [
                {
                    label: "Description",
                    property: "description",
                    width: 250,
                    align: "left",
                },
                {
                    label: "Quantity",
                    property: "quantity",
                    width: 70,
                    align: "center",
                },
                { label: "Rate", property: "rate", width: 100, align: "right" },
                {
                    label: "Amount",
                    property: "amount",
                    width: 100,
                    align: "right",
                },
            ],
            datas: invoice.items.map((item) => ({
                description: item.description,
                quantity: item.quantity,
                rate: `$${item.rate.toFixed(2)}`,
                amount: `$${item.amount.toFixed(2)}`,
            })),
        };

        // Draw the table
        await doc.table(table, {
            prepareHeader: () => doc.font("Helvetica-Bold").fontSize(10),
            prepareRow: () => doc.font("Helvetica").fontSize(10),
        });

        // Add totals
        const tableBottom = doc.y + 20;

        doc.fontSize(10).text("Subtotal:", 400, tableBottom);
        doc.text(`$${invoice.subtotal.toFixed(2)}`, 520, tableBottom, {
            align: "right",
        });

        if (invoice.taxRate > 0) {
            doc.text(`Tax (${invoice.taxRate}%):`, 400, tableBottom + 15);
            doc.text(
                `$${invoice.taxAmount.toFixed(2)}`,
                520,
                tableBottom + 15,
                { align: "right" }
            );
        }

        if (invoice.discountAmount > 0) {
            doc.text("Discount:", 400, tableBottom + 30);
            doc.text(
                `$${invoice.discountAmount.toFixed(2)}`,
                520,
                tableBottom + 30,
                { align: "right" }
            );
        }

        // Draw total line
        doc.strokeColor("#000000")
            .lineWidth(1)
            .moveTo(400, tableBottom + 45)
            .lineTo(520, tableBottom + 45)
            .stroke();

        // Add total
        doc.font("Helvetica-Bold").text("Total:", 400, tableBottom + 55);
        doc.text(`$${invoice.total.toFixed(2)}`, 520, tableBottom + 55, {
            align: "right",
        });

        // Add payment status
        doc.font("Helvetica")
            .fontSize(10)
            .text(
                `Status: ${invoice.status.toUpperCase()}`,
                50,
                tableBottom + 20
            );

        if (invoice.status === "paid" && invoice.paymentDate) {
            doc.text(
                `Paid on: ${format(
                    new Date(invoice.paymentDate),
                    "MMMM dd, yyyy"
                )}`,
                50,
                tableBottom + 35
            );
            doc.text(
                `Payment Method: ${invoice.paymentMethod
                    .replace(/([A-Z])/g, " $1")
                    .trim()}`,
                50,
                tableBottom + 50
            );
        }

        // Add notes
        if (invoice.notes) {
            doc.moveDown(2);
            doc.fontSize(10).font("Helvetica-Bold").text("Notes:");
            doc.font("Helvetica").text(invoice.notes, { width: 500 });
        }

        // Add footer
        const bottomOfPage = doc.page.height - 50;
        doc.fontSize(8).text("Thank you for your business!", 50, bottomOfPage);

        // Finalize the PDF
        doc.end();
    } catch (error) {
        console.error("Error generating invoice PDF:", error);

        // Don't send headers if they've already been sent
        if (!res.headersSent) {
            // Handle CastError for invalid ObjectId
            if (error.name === "CastError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid invoice ID format",
                });
            }

            res.status(500).json({
                success: false,
                message: "Error generating invoice PDF",
                error: error.message,
            });
        }
    }
});

/**
 * @desc    Send invoice via email
 * @route   POST /api/invoices/:id/send
 * @access  Private
 */
export const sendInvoiceEmail = asyncHandler(async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",
            });
        }

        // Generate PDF buffer
        let pdfBuffer;
        try {
            // Create a new PDF document
            const doc = new PDFDocument({ margin: 50 });

            // Collect the PDF data chunks
            const chunks = [];
            doc.on("data", (chunk) => chunks.push(chunk));

            // When document is done being written, resolve the promise with the PDF data
            const pdfPromise = new Promise((resolve, reject) => {
                doc.on("end", () => resolve(Buffer.concat(chunks)));
                doc.on("error", reject);
            });

            // Add company logo
            const logoPath = path.join(__dirname, "../public/images/logo.png");
            if (fs.existsSync(logoPath)) {
                doc.image(logoPath, 50, 45, { width: 150 });
            }

            // Generate PDF content (similar to generateInvoicePdf function)
            // ... (PDF generation code from above function) ...

            // Finalize the PDF
            doc.end();

            // Wait for PDF to be fully generated
            pdfBuffer = await pdfPromise;
        } catch (error) {
            console.error("Error generating PDF for email:", error);
            throw new Error("Failed to generate invoice PDF for email");
        }

        // Create email transporter using environment variables
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
            },
        });

        // Prepare email
        const mailOptions = {
            from: `"Dome Villa Sinharaja" <${process.env.SMTP_USER}>`,
            to: invoice.customerEmail,
            subject: `Invoice #${invoice.invoiceNumber} - Dome Villa Sinharaja`,
            html: `
        <p>Dear ${invoice.customerName},</p>
        <p>Please find attached the invoice #${
            invoice.invoiceNumber
        } for your stay at Dome Villa Sinharaja.</p>
        <p>Invoice details:</p>
        <ul>
          <li>Invoice Number: ${invoice.invoiceNumber}</li>
          <li>Issue Date: ${format(
              new Date(invoice.issueDate),
              "MMMM dd, yyyy"
          )}</li>
          <li>Due Date: ${format(
              new Date(invoice.dueDate),
              "MMMM dd, yyyy"
          )}</li>
          <li>Total Amount: $${invoice.total.toFixed(2)}</li>
        </ul>
        <p>If you have any questions regarding this invoice, please contact us.</p>
        <p>Thank you for choosing Dome Villa Sinharaja!</p>
        <p>Best regards,<br>The Dome Villa Team</p>
      `,
            attachments: [
                {
                    filename: `Invoice-${invoice.invoiceNumber}.pdf`,
                    content: pdfBuffer,
                    contentType: "application/pdf",
                },
            ],
        };

        // Send email
        await transporter.sendMail(mailOptions);

        // Update invoice status to 'sent' if it was 'draft'
        if (invoice.status === "draft") {
            invoice.status = "sent";
            await invoice.save();
        }

        res.status(200).json({
            success: true,
            message: "Invoice sent successfully",
            data: invoice,
        });
    } catch (error) {
        console.error("Error sending invoice email:", error);
        res.status(500).json({
            success: false,
            message: "Error sending invoice email",
            error: error.message,
        });
    }
});

// Helper function to format payment method text
function formatPaymentMethod(method) {
    if (!method) return "";
    return method
        .replace(/([A-Z])/g, " $1") // Add space before capital letters
        .replace(/^./, (str) => str.toUpperCase()) // Capitalize first letter
        .trim();
}
