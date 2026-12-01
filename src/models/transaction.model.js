const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  fromAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
    index: true
  },
    toAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: {
        values: ['pending', 'completed', 'failed', 'refunded'],
        message: 'Status must be either pending, completed or failed'
    },
    default: 'pending'
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount must be a positive number']
    },
    idempotencyKey: {
    type: String,
    required: [true, 'Idempotency key is required'],
    index: true,
    unique: [true, 'Idempotency key must be unique']
  }
}, {
    timestamps: true
})

const transactionModel = mongoose.model('Transaction', transactionSchema);

module.exports = transactionModel;