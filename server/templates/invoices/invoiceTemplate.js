// templates/invoices/invoiceTemplate.js
import PDFDocument from "pdfkit-table";
import { format } from "date-fns";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import defaultTemplate from "./defaultTemplate.js";
import premiumTemplate from "./premiumTemplate.js";
import { formatCurrency, calculateTableBottom } from "./utils.js";

// Configure __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate an invoice PDF
 * @param {Object} invoice - Invoice data
 * @param {string} templateName - Template name ("default" or "premium")
 * @param {PDFDocument} doc - PDFKit document to use (or creates a new one if not provided)
 * @returns {PDFDocument} The generated PDF document
 */
export const generateInvoicePdf = async (invoice, templateName = "default", doc = null) => {
  // Create a new PDF document if not provided
  if (!doc) {
    doc = new PDFDocument({ margin: 50 });
  }
  
  // Select template based on name
  const template = templateName === "premium" ? premiumTemplate : defaultTemplate;
  
  // Apply the selected template
  await template.generate(doc, invoice);
  
  return doc;
};

/**
 * Generate a buffer from the invoice PDF
 * @param {Object} invoice - Invoice data
 * @param {string} templateName - Template name
 * @returns {Promise<Buffer>} PDF buffer
 */
export const generateInvoicePdfBuffer = async (invoice, templateName = "default") => {
  const doc = new PDFDocument({ margin: 50 });
  
  // Collect the PDF data chunks
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  
  // Return a promise that resolves with the PDF buffer
  const bufferPromise = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  
  // Generate the PDF
  await generateInvoicePdf(invoice, templateName, doc);
  
  // End the document
  doc.end();
  
  // Return the buffer
  return bufferPromise;
};

export default {
  generateInvoicePdf,
  generateInvoicePdfBuffer
};