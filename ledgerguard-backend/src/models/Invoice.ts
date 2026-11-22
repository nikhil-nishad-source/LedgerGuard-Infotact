import mongoose, { Document, Schema } from "mongoose";

export interface IInvoice extends Document {
  clientName: string;
  amount: number;
  status: "pending" | "paid";
  idempotencyKey: string;
}

const invoiceSchema: Schema<IInvoice> = new Schema(
  {
    clientName: { type: String, required: true },
    amount: { type: Number, required: true },

    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },

    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

// Index for sorting invoices by creation date
invoiceSchema.index({ createdAt: -1 });

export default invoiceSchema;
