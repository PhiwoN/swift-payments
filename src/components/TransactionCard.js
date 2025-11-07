import React from 'react'

// Component to display individual transaction details
const TransactionCard = ({ data}) => {
    const {amount, currency, beneficiaryName, status, createdAt} = data

    //user interface
    return(
        <div className='txn-card'>
            <p><strong>{beneficiaryName}</strong></p>
            <p>{currency} {amount}</p>
            <p>Status: {status}</p>
            <small>Created: {new Date(createdAt.toLocaleString())}</small>
        </div>
    )

}

export default TransactionCard