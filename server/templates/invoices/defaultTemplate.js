// templates/invoices/defaultTemplate.js
import { format } from "date-fns";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { formatCurrency } from "./utils.js";

// Configure __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate default template for invoice
 * @param {PDFDocument} doc - PDFKit document
 * @param {Object} invoice - Invoice data
 */
export const generate = async (doc, invoice) => {
  // Set up colors
  const primaryColor = "#4361ee";
  const secondaryColor = "#3f37c9";
  const accentColor = "#f72585";
  const textColor = "#333333";
  const lightGray = "#f5f5f5";
  
  // Add logo
  const logoPath = path.join(__dirname, '../../public/images/logo.png');
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 50, 45, { width: 150 });
  }
  
  // Add decorative header box
  doc.rect(400, 30, 150, 80)
     .fill(primaryColor);
  
  // Add invoice title and number
  doc.fontSize(24).fillColor('white').text('INVOICE', 415, 45);
  doc.fontSize(10).text(`#${invoice.invoiceNumber}`, 415, 75);

  // Add issue and due dates
  doc.roundedRect(400, 120, 150, 50, 5)
     .fillAndStroke(lightGray, primaryColor);
  
  doc.fillColor(textColor)
     .fontSize(8).text('ISSUE DATE', 415, 130)
     .fontSize(10).text(format(new Date(invoice.issueDate), 'MMMM dd, yyyy'), 415, 145);
     
  doc.fillColor(textColor)
     .fontSize(8).text('DUE DATE', 480, 130)
     .fontSize(10).text(format(new Date(invoice.dueDate), 'MMMM dd, yyyy'), 480, 145);
  
  // Add company info
  doc.fontSize(16).fillColor(primaryColor).text('Dome Villa Sinharaja', 50, 130);
  doc.fontSize(10).fillColor(textColor);
  doc.text('123 Paradise Lane', 50, 155);
  doc.text('Sinharaja Forest Reserve', 50, 170);
  doc.text('Sri Lanka', 50, 185);
  doc.text('Email: info@domevillasinharaja.com', 50, 200);
  doc.text('Phone: +94 123 456 789', 50, 215);
  
  // Add customer info
  doc.strokeColor(primaryColor).lineWidth(1)
     .moveTo(50, 240).lineTo(300, 240).stroke();
     
  doc.fontSize(12).fillColor(primaryColor).text('BILLED TO:', 50, 250);
  doc.fontSize(12).fillColor(textColor).text(invoice.customerName, 50, 270);
  if (invoice.customerAddress) doc.text(invoice.customerAddress, 50, 285, { width: 200 });
  doc.text(`Email: ${invoice.customerEmail}`, 50, 315);
  if (invoice.customerPhone) doc.text(`Phone: ${invoice.customerPhone}`, 50, 330);
  
  // Add reservation details
  doc.strokeColor(primaryColor).lineWidth(1)
     .moveTo(350, 240).lineTo(550, 240).stroke();
     
  doc.fontSize(12).fillColor(primaryColor).text('RESERVATION DETAILS:', 350, 250);
  doc.fontSize(9).fillColor(textColor).text(`Reservation #: ${invoice.reservationNumber || 'N/A'}`, 350, 270);
  
  if (invoice.checkInDate) {
    doc.text(`Check-in: ${format(new Date(invoice.checkInDate), 'MMMM dd, yyyy')}`, 350, 285);
  }
  
  if (invoice.checkOutDate) {
    doc.text(`Check-out: ${format(new Date(invoice.checkOutDate), 'MMMM dd, yyyy')}`, 350, 300);
  }
  
  if (invoice.nights) {
    doc.text(`Stay Duration: ${invoice.nights} nights`, 350, 315);
  }
  
  if (invoice.packageName) {
    doc.text(`Package: ${invoice.packageName}`, 350, 330);
  }
  
  // Add invoice items table with styled header
  const tableTop = 370;
  
  // Draw table header background
  doc.rect(50, tableTop - 20, 500, 20).fill(primaryColor);
  
  // Set up the invoice table
  const table = {
    headers: [
      { label: "Description", property: 'description', width: 250, align: 'left' },
      { label: "Quantity", property: 'quantity', width: 70, align: 'center' },
      { label: "Rate", property: 'rate', width: 90, align: 'right' },
      { label: "Amount", property: 'amount', width: 90, align: 'right' }
    ],
    datas: invoice.items.map(item => ({
      description: item.description,
      quantity: item.quantity,
      rate: `$${item.rate.toFixed(2)}`,
      amount: `$${item.amount.toFixed(2)}`
    })),
  };
  
  // Draw the table
  await doc.table(table, { 
    prepareHeader: () => doc.font('Helvetica-Bold').fontSize(10).fillColor('white'),
    prepareRow: () => doc.font('Helvetica').fontSize(10).fillColor(textColor)
  });
  
  // Calculate where the table ends
  const tableBottom = doc.y + 20;
  
  // Style for the totals section
  doc.rect(350, tableBottom, 200, 100)
     .fillAndStroke(lightGray, primaryColor);
  
  // Add totals section
  doc.fontSize(10).fillColor(textColor);
  doc.text('Subtotal:', 370, tableBottom + 15);
  doc.text(`$${invoice.subtotal.toFixed(2)}`, 500, tableBottom + 15, { align: 'right' });
  
  if (invoice.taxRate > 0) {
    doc.text(`Tax (${invoice.taxRate}%):`, 370, tableBottom + 35);
    doc.text(`$${invoice.taxAmount.toFixed(2)}`, 500, tableBottom + 35, { align: 'right' });
  }
  
  if (invoice.discountAmount > 0) {
    doc.text('Discount:', 370, tableBottom + 55);
    doc.text(`$${invoice.discountAmount.toFixed(2)}`, 500, tableBottom + 55, { align: 'right' });
  }
  
  // Draw total separator
  doc.strokeColor(accentColor).lineWidth(2)
     .moveTo(370, tableBottom + 75)
     .lineTo(530, tableBottom + 75)
     .stroke();
  
  // Add total
  doc.fontSize(14).fillColor(primaryColor).text('TOTAL:', 370, tableBottom + 80);
  doc.fontSize(14).text(`$${invoice.total.toFixed(2)}`, 500, tableBottom + 80, { align: 'right' });
  
  // Add payment status
  let statusColor = textColor;
  switch(invoice.status) {
    case 'paid': statusColor = '#34D399'; break;
    case 'overdue': statusColor = '#F87171'; break;
    default: statusColor = primaryColor;
  }
  
  doc.rect(50, tableBottom, 120, 30)
     .fillAndStroke(statusColor, statusColor);
  
  doc.font('Helvetica-Bold')
     .fontSize(14)
     .fillColor('white')
     .text(`STATUS: ${invoice.status.toUpperCase()}`, 60, tableBottom + 10);
  
  if (invoice.status === 'paid' && invoice.paymentDate) {
    doc.font('Helvetica')
       .fontSize(10)
       .fillColor(textColor)
       .text(`Paid on: ${format(new Date(invoice.paymentDate), 'MMMM dd, yyyy')}`, 50, tableBottom + 45);
    doc.text(`Payment Method: ${invoice.paymentMethod.replace(/([A-Z])/g, ' $1').trim()}`, 50, tableBottom + 60);
  }
  
  // Add notes
  if (invoice.notes) {
    doc.moveDown(2);
    doc.fontSize(12).fillColor(primaryColor).font('Helvetica-Bold').text('Notes:');
    doc.font('Helvetica').fillColor(textColor).text(invoice.notes, { width: 500 });
  }
  
  // Add footer
  const bottomOfPage = doc.page.height - 50;
  doc.fontSize(8).fillColor(textColor)
     .text('Thank you for your business!', { align: 'center' });
  
  // Add page numbers if multiple pages
  const pageCount = doc.bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    doc.fontSize(8).fillColor('#aaaaaa')
       .text(`Page ${i + 1} of ${pageCount}`, 50, bottomOfPage);
  }
};

export default { generate };