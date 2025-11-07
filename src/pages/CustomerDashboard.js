import React, {useEffect, useState} from 'react'
import {getTransactions} from '../api/transactionApi'
import TransactionCard from '../components/TransactionCard'

const CustomerDashboard = () => {
    const [transactions, setTransactions] = useState([])
    const user = JSON.parse(localStorage.getItem('user'))


useEffect(() => {
    if (user) {
        getTransactions(user.id).then((res) => setTransactions(res.data))
    }
}, [user])

return (
    <div className='dashboard'>
        <h2> Welcome, {user?.fullName}</h2>
        <h3>Your Transactions</h3>
        <div className='transactions-list'>
            {transactions.length === 0? (
                <p>No transactions made yet, get starting and come back to track it.</p>
            ) : (
                transactions.map((tx) => <TransactionCard key={tx._id} transaction={tx} />)
            )}
        </div>
    </div>    

)

}

export default CustomerDashboard
