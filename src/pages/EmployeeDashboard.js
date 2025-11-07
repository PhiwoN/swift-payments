import React, { useEffect, useState } from 'react'
import { forwardTransaction } from '../api/transactionApi'
import API from '../api/axios'

const EmployeeDashboard = () => {
    const [transactions, setTransactions] = useState([])

    useEffect(() => {
        // Temporary demo data while the API responds
        setTransactions([
            { id: 1, beneficiaryName: 'Alice', amount: 1000, currency: 'USD', status: 'Pending' },
            { id: 2, beneficiaryName: 'Bob', amount: 2000, currency: 'EUR', status: 'Pending' },
        ])

        // Fetch transactions assigned to the employee
        API.get('/transactions/all')
            .then((res) => {
                if (res && res.data) setTransactions(res.data)
            })
            .catch((err) => {
                // keep demo data on error and optionally log
                // console.error('Failed to load transactions', err)
            })
    }, [])

    // Handle the forwarding of a transaction
    const handleForward = async (id) => {
        try {
            await forwardTransaction(id)
            setTransactions((prev) =>
                prev.map((txn) =>
                    // support backend using either _id or id
                    (txn._id === id || txn.id === id) ? { ...txn, status: 'Forwarded' } : txn
                )
            )
        } catch (err) {
            console.error('Failed to forward transaction', err)  
        }
    }

    //Handle logging out in the dashboard
    const handleLogout = () => {
        localStorage.removeItem('token')
        window.location.href = '/employee/login'
    }

    // user interface
    return (
        <div className='dashboard'>
            <h2>Employee Transaction Dashboard</h2>
            <button onClick={handleLogout} className="logout-button">Logout</button>
            <h3>Transactions to Verify</h3>

            {transactions.length === 0 ? (
                <p>No transactions assigned.</p>
            ) : (
                transactions.map((txn) => (
                    <div key={txn._id || txn.id} className='transaction-card'>
                        <p>
                            <b>{txn.beneficiaryName || 'Unknown'}</b> - {txn.currency} {txn.amount}
                        </p>
                        <p>Status: {txn.status}</p>
                        <button
                            onClick={() => handleForward(txn._id || txn.id)}
                            disabled={txn.status !== 'Pending'}
                        >
                            Forward to Swift
                        </button>
                    </div>
                ))
            )}
        </div>
    )
}

export default EmployeeDashboard

