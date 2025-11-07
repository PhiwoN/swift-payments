import { verifyEmployee } from '../middleware/verifyEmployee'
const express = require('express')
const router = express.Router()
const {createTransaction, getTransactions, forwardToSwift} = require('./controllers/transactionController')
const auth = require('../middleware/verifyAuth')

// Protect all transaction routes with employee verification middleware
router.use(auth, verifyEmployee)
router.get('/', auth, verifyEmployee, getTransactions, (req, res) => {
    res.send('Transaction API is working')
})
router.post('/create', verifyAuth, auth, verifyEmployee, createTransaction)
router.get('/user/:userId', verifyAuth, auth, verifyEmployee, getTransactions)
router.put('/forward/:id', verifyAuth, auth, verifyEmployee, forwardToSwift)
router.get('/all', verifyAuth, auth, verifyEmployee, getTransactions)

module.exports = router