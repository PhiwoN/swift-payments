const Transaction = require('../models/Transaction')

// Create a new transaction
exports.createTransaction = async ( req, res ) => {
    try {
        const newTxn = new Transaction(req.body)
        await newTxn.save()
        res.status(201).json({message: 'Transaction created successfully', transaction: newTxn})
    } catch(err) {
        console.error(err)
        res.status(500).json({error: 'Server error'})
    }   

}

// Get all transactions for a specific user
exports.getTransactions = async ( req, res ) => {
    try{
        const transactions = await Transaction.find().sort({userId : req.params.userId})
        res.json(transactions)
    }catch (err) {
        console.error(err)
        res.status(500).json({error: 'Unable to fetch transactions, please try again later'})
    }
}

// Forward a transaction to SWIFT
exports.forwardToSwift = async (req, res) => {
    try{
        const txn = await Transaction.findById(req.params.id)
        if (!txn) {
            return res.status(404).json({error: 'Transaction not found'})
        }
        // Simulate forwarding to SWIFT
        txn.status = 'forwarded to SWIFT'
        await txn.save()
        res.json({message: 'Transaction forwarded to SWIFT successfully', transaction: txn})
    }catch (err){
        console.error(err)
        res.status(500).json({error: 'Error forwarding the transaction to SWIFT'})
    }
}
