import mongoose from 'mongoose';
import Package from './Package.js';
import AddOn from './AddOn.js';
const { Schema, model } = mongoose;

const InvoiceItemSchema = new Schema({
  type: {
    type: String,
    enum: ['accommodation', 'package', 'addon', 'tax', 'discount', 'other'],
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  rate: {
    type: Number,
    required: true,
    min: 0
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  // For packages
  packageId: {
    type: String,
    trim: true
  },
  packageName: {
    type: String,
    trim: true
  },
  // For add-ons
  addonId: {
    type: String,
    trim: true
  },
  addonName: {
    type: String,
    trim: true
  },
  // Date range for accommodation or time-based items
  startDate: Date,
  endDate: Date,
  // Number of nights for accommodation
  nights: Number
});

const InvoiceSchema = new Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true
    },
    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation'
    },
    reservationNumber: {
      type: String,
      trim: true
    },
    customerName: {
      type: String,
      required: true,
      trim: true
    },
    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    customerPhone: {
      type: String,
      trim: true
    },
    customerAddress: {
      type: String,
      trim: true
    },
    issueDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    dueDate: {
      type: Date,
      required: true
    },
    // Booking details
    checkInDate: {
      type: Date
    },
    checkOutDate: {
      type: Date
    },
    nights: {
      type: Number,
      min: 0
    },
    adults: {
      type: Number,
      min: 1
    },
    children: {
      type: Number,
      min: 0,
      default: 0
    },
    // Package details
    packageId: {
      type: String,
      trim: true
    },
    packageName: {
      type: String,
      trim: true
    },
    // Items in the invoice
    items: [InvoiceItemSchema],
    // Total calculations
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    taxRate: {
      type: Number,
      default: 0
    },
    taxAmount: {
      type: Number,
      default: 0
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    notes: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
      default: 'draft'
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'creditCard', 'bankTransfer', 'paypal', 'other'],
      default: 'cash'
    },
    paymentDate: {
      type: Date
    },
    createdBy: {
      type: String,
      default: 'system'
    }
  },
  {
    timestamps: true
  }
);

// Auto-calculate nights if checkIn and checkOut are provided
InvoiceSchema.pre('validate', function(next) {
  if (this.checkInDate && this.checkOutDate) {
    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);
    this.nights = Math.max(0, Math.floor((checkOut - checkIn) / (1000 * 60 * 60 * 24)));
  }
  next();
});

// Auto-generate subtotal, tax amount, and total before saving
InvoiceSchema.pre('save', function(next) {
  // Calculate subtotal
  this.subtotal = this.items.reduce((total, item) => total + item.amount, 0);
  
  // Calculate tax amount
  this.taxAmount = this.subtotal * (this.taxRate / 100);
  
  // Calculate total
  this.total = this.subtotal + this.taxAmount - this.discountAmount;
  
  next();
});

// Static method to generate a unique invoice number
InvoiceSchema.statics.generateInvoiceNumber = async function() {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  
  // Find the latest invoice to determine the next sequence number
  const latestInvoice = await this.findOne({}, {}, { sort: { 'createdAt': -1 } });
  let nextNumber = 1;
  
  if (latestInvoice && latestInvoice.invoiceNumber) {
    // Extract the sequence number from the latest invoice number
    const matches = latestInvoice.invoiceNumber.match(/(\d+)$/);
    if (matches && matches[1]) {
      nextNumber = parseInt(matches[1], 10) + 1;
    }
  }
  
  // Format: INV-YYMM-SEQUENCE
  return `INV-${year}${month}-${nextNumber.toString().padStart(4, '0')}`;
};

// Static method to create an invoice from reservation
InvoiceSchema.statics.createFromReservation = async function(reservationId) {
  const Reservation = mongoose.model('Reservation');
  const reservation = await Reservation.findById(reservationId);
  
  if (!reservation) {
    throw new Error('Reservation not found');
  }
  
  // Calculate nights
  const checkIn = new Date(reservation.checkInDate);
  const checkOut = new Date(reservation.checkOutDate);
  const nights = Math.max(0, Math.floor((checkOut - checkIn) / (1000 * 60 * 60 * 24)));
  
  // Create invoice items array
  const items = [];
  
  items.push({
    type: 'accommodation',
    description: `Dome Villa Stay (${nights} nights)`,
    quantity: nights,
    rate: accommodationRate,
    amount: accommodationRate * nights,
    startDate: reservation.checkInDate,
    endDate: reservation.checkOutDate,
    nights
  });
  
  // Add package if selected
  if (reservation.packageId) {
    try {
      // Fetch the actual package from the database
      const packageDetails = await Package.findOne({ 
        $or: [
          { _id: reservation.packageId },
          { packageId: reservation.packageId }
        ]
      });
      
      if (packageDetails) {
        items.push({
          type: 'package',
          description: `${packageDetails.title} (${nights} nights)`,
          quantity: nights,
          rate: packageDetails.price,
          amount: packageDetails.price * nights,
          packageId: packageDetails.packageId,
          packageName: packageDetails.title,
          startDate: reservation.checkInDate,
          endDate: reservation.checkOutDate,
          nights
        });
      } else {
        // Fallback if package not found
        console.warn(`Package not found for ID: ${reservation.packageId}`);
      }
    } catch (error) {
      console.error('Error fetching package details:', error);
    }
  }
  
  // Add add-ons if selected
  if (reservation.addOns && reservation.addOns.length > 0) {
    try {
      // Fetch all addons in one query
      const addons = await AddOn.find({
        name: { $in: reservation.addOns }
      });
      
      // Create a map for quick lookup
      const addonMap = new Map();
      addons.forEach(addon => {
        addonMap.set(addon.name, addon);
      });
      
      // Add each addon to the invoice
      for (const addonId of reservation.addOns) {
        const addon = addonMap.get(addonId);
        
        if (addon) {
          items.push({
            type: 'addon',
            description: addon.name,
            quantity: 1,
            rate: addon.price,
            amount: addon.price,
            addonId: addon._id.toString(),
            addonName: addon.name
          });
        } else {
          // Fallback if addon not found
          console.warn(`Add-on not found for ID: ${addonId}`);
        }
      }
    } catch (error) {
      console.error('Error fetching add-on details:', error);
    }
  }
  
  // Create the invoice
  return await this.create({
    reservationId: reservation._id,
    reservationNumber: reservation.reservationNumber,
    customerName: `${reservation.firstName} ${reservation.lastName}`,
    customerEmail: reservation.email,
    customerPhone: reservation.phone,
    customerAddress: reservation.address,
    issueDate: new Date(),
    dueDate: new Date(checkIn), // Due date is the check-in date
    checkInDate: reservation.checkInDate,
    checkOutDate: reservation.checkOutDate,
    nights,
    adults: reservation.adults,
    children: reservation.children || 0,
    packageId: reservation.packageId,
    packageName: reservation.packageName,
    items,
    subtotal: items.reduce((total, item) => total + item.amount, 0),
    status: 'draft'
  });
};

const Invoice = model('Invoice', InvoiceSchema);

export default Invoice;