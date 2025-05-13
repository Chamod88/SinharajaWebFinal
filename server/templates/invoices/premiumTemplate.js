// templates/invoices/premiumTemplate.js
import { format } from "date-fns";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { formatCurrency } from "./utils.js";

// Configure __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate premium template for invoice
 * @param {PDFDocument} doc - PDFKit document
 * @param {Object} invoice - Invoice data
 */
export const generate = async (doc, invoice) => {
    // Set up colors
    const primaryColor = "#8a5a44"; // warm brown
    const secondaryColor = "#e8b796"; // light terracotta
    const textColor = "#333333"; // dark gray
    const lightGray = "#f5f5f5"; // background gray

    // Page dimensions for calculations
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = 50;
    const contentWidth = pageWidth - margin * 2;

    // Header section with background image effect
    doc.rect(0, 0, pageWidth, 180).fill("#605b56");

    // Add semi-transparent overlay for text readability
    doc.rect(0, 0, pageWidth, 180).fillOpacity(0.7).fill("#000000");

    // Add company name and INVOICE text
    doc.fillOpacity(1) // Reset opacity
        .fontSize(42)
        .font("Helvetica-Bold")
        .fillColor("white")
        .text("INVOICE", margin, 60);

    doc.fontSize(16)
        .font("Helvetica")
        .fillColor(secondaryColor)
        .text("DOME VILLA SINHARAJA", margin, 110);

    // Company details in header
    doc.fontSize(10)
        .fillColor("white")
        .text("12th miles post, Sinharaja Udyanaya, Yattapatha", margin, 130)
        .text("info@domevillasinharaja.com", margin, 145)
        .text("+94 772266557", margin, 160);

    // Add logo in top right
    const logoPath = path.join(__dirname, "../../public/images/logo.png");
    if (fs.existsSync(logoPath)) {
        doc.image(logoPath, pageWidth - margin - 100, 50, { width: 100 });
    }

    // Issue date in top right
    doc.fontSize(10).text(
        `Date: ${format(new Date(invoice.issueDate), "MMMM dd, yyyy")}`,
        pageWidth - margin - 150,
        160,
        { align: "right", width: 150 }
    );

    // Customer name section
    doc.fontSize(16)
        .font("Helvetica-Bold")
        .fillColor(textColor)
        .text(invoice.customerName.toUpperCase(), margin, 200);

    // Invoice number and details bar
    doc.rect(0, 240, pageWidth, 40).fill(lightGray);

    doc.fontSize(12)
        .fillColor(primaryColor)
        .text(`INVOICE #${invoice.invoiceNumber}`, margin, 252);

    // Reservation details in two columns
    const colWidth = (contentWidth - 50) / 2;
    const detailsY = 300;

    // Left column - reservation details
    doc.fontSize(10)
        .fillColor(textColor)
        .font("Helvetica-Bold")
        .text("• Email:", margin, detailsY)
        .text("• Reservation:", margin, detailsY + 15)


    doc.font("Helvetica")
        .text(invoice.customerEmail, margin + 80, detailsY)
        .text(invoice.reservationNumber || "N/A", margin + 80, detailsY + 15)


    // Right column - check-in/out details
    const rightColX = margin + colWidth + 50;

    doc.font("Helvetica-Bold")
        .text("• Arrival Date:", rightColX, detailsY)
        .text("• Departure Date:", rightColX, detailsY + 15)


    doc.font("Helvetica")
        .text(
            invoice.checkInDate
                ? format(new Date(invoice.checkInDate), "MMMM dd, yyyy")
                : "N/A",
            rightColX + 100,
            detailsY
        )
        .text(
            invoice.checkOutDate
                ? format(new Date(invoice.checkOutDate), "MMMM dd, yyyy")
                : "N/A",
            rightColX + 100,
            detailsY + 15
        )

    // Divider line
    doc.moveTo(margin, detailsY + 70)
        .lineTo(pageWidth - margin, detailsY + 70)
        .stroke(lightGray);

    // Table headers with adjusted widths and positions
    const tableTop = detailsY + 90;
    const tableHeaders = [
        { name: "Description", x: margin, width: 200 },
        { name: "Quantity", x: margin + 210, width: 60, align: "center" },
        { name: "Rate", x: margin + 280, width: 80, align: "right" },
        { name: "Comment", x: margin + 370, width: 80 },
        { name: "Amount", x: margin + 460, width: 80, align: "right" },
    ];

    // Draw table headers
    doc.font("Helvetica-Bold").fontSize(10).fillColor(textColor);

    tableHeaders.forEach((header) => {
        doc.text(header.name, header.x, tableTop, {
            width: header.width,
            align: header.align || "left",
        });
    });

    // Header underline
    doc.moveTo(margin, tableTop + 15)
        .lineTo(pageWidth - margin, tableTop + 15)
        .stroke();

    // Table rows
    let yPos = tableTop + 25;
    invoice.items.forEach((item) => {
        const rowHeight = 20;

        doc.font("Helvetica").fontSize(10).fillColor(textColor);

        // Description
        doc.text(item.description, tableHeaders[0].x, yPos, {
            width: tableHeaders[0].width,
        });

        // Quantity
        doc.text(item.quantity.toString(), tableHeaders[1].x, yPos, {
            width: tableHeaders[1].width,
            align: "center",
        });

        // Rate
        doc.text(formatCurrency(item.rate), tableHeaders[2].x, yPos, {
            width: tableHeaders[2].width,
            align: "right",
        });

        // Comment - could include item.type or other details
        let comment = "";
        if (item.type === "accommodation")
            comment = `Dome ${invoice.nights} night(s)`;
        else if (item.type === "package") comment = "Package";
        else if (item.type === "addon") comment = "Add-on";

        doc.text(comment, tableHeaders[3].x, yPos, {
            width: tableHeaders[3].width,
        });

        // Amount
        doc.text(formatCurrency(item.amount), tableHeaders[4].x, yPos, {
            width: tableHeaders[4].width,
            align: "right",
        });

        yPos += rowHeight;
    });

    // Bottom section for totals - align right side
    const totalsX = tableHeaders[4].x - 100;
    const totalsLabelWidth = 100;
    const totalsValueWidth = tableHeaders[4].width;

    // Add some space after the last item
    yPos += 15;

    // Subtotal line
    doc.font("Helvetica")
        .text("Subtotal", totalsX, yPos, {
            width: totalsLabelWidth,
            align: "right",
        })
        .text(formatCurrency(invoice.subtotal), tableHeaders[4].x, yPos, {
            width: totalsValueWidth,
            align: "right",
        });

    yPos += 15;

    // Tax line (if applicable)
    if (invoice.taxRate > 0) {
        doc.text(`Tax (${invoice.taxRate}%)`, totalsX, yPos, {
            width: totalsLabelWidth,
            align: "right",
        }).text(formatCurrency(invoice.taxAmount), tableHeaders[4].x, yPos, {
            width: totalsValueWidth,
            align: "right",
        });

        yPos += 15;
    }

    // Discount line (if applicable)
    if (invoice.discountAmount > 0) {
        doc.text("Discount", totalsX, yPos, {
            width: totalsLabelWidth,
            align: "right",
        }).text(
            `-${formatCurrency(invoice.discountAmount)}`,
            tableHeaders[4].x,
            yPos,
            { width: totalsValueWidth, align: "right" }
        );

        yPos += 15;
    }

    // Total line with emphasis
    doc.rect(
        totalsX - 10,
        yPos - 5,
        totalsLabelWidth + totalsValueWidth + 20,
        25
    ).fill(lightGray);

    doc.font("Helvetica-Bold")
        .fontSize(12)
        .fillColor(textColor)
        .text("GRAND TOTAL", totalsX, yPos, {
            width: totalsLabelWidth,
            align: "right",
        })
        .text(formatCurrency(invoice.total), tableHeaders[4].x, yPos, {
            width: totalsValueWidth,
            align: "right",
        });

    // Add notes (if any)
    if (invoice.notes) {
        yPos += 50;

        doc.font("Helvetica")
            .fontSize(10)
            .fillColor(textColor)
            .text(invoice.notes, margin, yPos, { width: contentWidth });
    }

    // Calculate a safe position for the footer to avoid page overflow
    const safeFooterY = Math.min(pageHeight - 80, yPos + 150);

    // Create a colored band for the message
    doc.rect(0, safeFooterY, pageWidth, 50).fill(secondaryColor);

    doc.fontSize(14)
        .font("Helvetica-Bold")
        .fillColor("white")
        .text("WE HOPE YOU HAD A GREAT STAY!", margin, safeFooterY + 10, {
            width: contentWidth,
            align: "center",
        });

    // Add small print at the very bottom
    doc.fontSize(8)
        .font("Helvetica")
        .fillColor(textColor)
        .text(
            "Thank you for choosing Dome Villa Sinharaja for your stay. We look forward to welcoming you again!",
            margin,
            safeFooterY + 27,
            { width: contentWidth, align: "center" }
        );
};

export default { generate };