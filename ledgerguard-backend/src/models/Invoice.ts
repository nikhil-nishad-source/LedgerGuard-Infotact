import mongoose, { Document, Schema } from 'mongoose';

export interface IInvoice extends Document {
  clientName: string;
  amount: number;
  status: string;
  idempotencyKey: string;
}

const invoiceSchema: Schema<IInvoice> = new Schema(
  {
    clientName: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, default: 'paid' },
    idempotencyKey: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export default invoiceSchema;