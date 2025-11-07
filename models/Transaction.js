const mongoose = require('mongoose')
const { use } = require('react')
const { Schema } = mongoose

const TransactionSchema = new Schema({
    transactionId: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    amount: { type: Number, required: true , min: 50},
    currency: { type: String, required: true, enum: ['ZAR', 'USD', 'EUR'], default: 'ZAR' },
    type: { type: String, required: true, enum: ['deposit', 'withdrawal', 'transfer'] },
    beneficiaryName: {type: String, required: true, trim: true },
    beneficiaryAccount: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    swiftCode: { type: String, required: true, match: /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/ },
    reference: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }

})

//Hiding internal fields from JSON output
TransactionSchema.set("toJSON", {
    transform: (doc, ret, options) => {
        delete ret.__v,
        delete ret._id
        return ret  
    }
})

//Exporting transaction model
module.exports = mongoose.model('Transaction', TransactionSchema)