const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    memberName: {
      type: String,
      required: true,
      trim: true,
    },
    memberEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    fineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      required: true,
      index: true,
    },
    bookTitle: {
      type: String,
      default: "Library Volume",
      trim: true,
    },
    fineDescription: {
      type: String,
      default: "Overdue Book Fine",
      trim: true,
    },
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Debit Card", "Credit Card", "Net Banking"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Success", "Failed"],
      default: "Pending",
    },
    isDemo: {
      type: Boolean,
      default: true,
    },
    failureReason: {
      type: String,
      default: null,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure at most one successful payment can ever be recorded for a single fine
paymentSchema.index(
  { fineId: 1 },
  {
    unique: true,
    partialFilterExpression: { paymentStatus: "Success" },
  }
);

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
