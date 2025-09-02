import mongoose, { Schema, Document } from "mongoose";
import { IRental } from "./interfaces/IRental";

export interface RentalDocument extends Omit<IRental, "_id">, Document {}

const RentalSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isArchived: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
    },
    orderDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    period: {
      type: String,
      required: true,
      default: "AM",
    },
    customerCompany: {
      type: String,
      required: true,
      trim: true,
    },
    customerPIC: {
      type: String,
      required: true,
      trim: true,
    },
    handoverPerson: {
      type: String,
      required: true,
      trim: true,
    },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },
    rentalCategory: {
      type: String,
      required: true,
      enum: ["Construction Vehicle", "Machinery", "Others"],
    },
    rentalItem: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    rentalPeriod: {
      type: Number,
      required: true,
    },
    orderStatus: {
      type: String,
      required: true,
      enum: [
        "Order received",
        "Estimation in progress",
        "Estimation confirmed",
        "Contract in Progress",
        "Contract done",
        "Order Done",
      ],
      default: "Order received",
    },
    rentalStatus: {
      type: String,
      required: true,
      enum: [
        "Todo",
        "Vehicle under preparation",
        "Vehicle allocation done",
        "Vehicle inspection in progress",
        "Vehicle inspection done",
        "Driver allocation done",
        "Handover place confirmed",
      ],
      default: "Todo",
    },
    position: {
      type: Number,
      required: true,
      default: 0,
      index: true,
    },
    attachments: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String, required: true },
        size: { type: Number, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
RentalSchema.index({ userId: 1 });
RentalSchema.index({ orderDate: -1 });
RentalSchema.index({ orderStatus: 1 });
RentalSchema.index({ rentalStatus: 1 });
RentalSchema.index({ customerCompany: 1 });
RentalSchema.index({ rentalCategory: 1 });
RentalSchema.index({ position: 1 });

// Calculate rental period before saving
RentalSchema.pre<RentalDocument>("save", function (next) {
  if (this.startDate && this.endDate) {
    const startTime = new Date(this.startDate).getTime();
    const endTime = new Date(this.endDate).getTime();
    this.rentalPeriod = Math.ceil((endTime - startTime) / (1000 * 3600 * 24));
  }
  next();
});

export default mongoose.model<RentalDocument>("Rental", RentalSchema);
