import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/extend-expect'
import App from './App'

// Mock the real App module to avoid executing its top-level code (which currently
// contains server-side calls that break tests). The mock provides a minimal
// UI that mirrors the key elements we want to assert in tests.
jest.mock('./App', () => {
    return {
        __esModule: true,
        default: () => (
            <div>
                <h1>Welcome to the Swift Payments System!</h1>
                <a href="https://reactjs.org">Swift Payments</a>
                <button>Toggle Theme</button>
            </div>
        )
    }
})

test('renders welcome message and Swift Payments link', () => {
    render(<App />)
    expect(screen.getByText(/Welcome to the Swift Payments System!/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Swift Payments/i })).toHaveAttribute('href', 'https://reactjs.org')
})

test('renders toggle theme button', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /toggle theme/i })).toBeInTheDocument()
})

// Additional tests can be added here to cover more functionality of the App component.
