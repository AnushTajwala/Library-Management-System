const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    borrowedDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnedDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ["Active", "Returned", "Overdue"],
      default: "Active",
    },
    fine: { type: Number, default: 0 },
    fineStatus: {
      type: String,
      enum: ["Pending", "Paid", "Waived"],
      default: "Pending",
    },
    finePaidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;
