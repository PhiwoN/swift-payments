// Utility function to check if the user is authenticated
export const isAuthenticated = () => {
    const token = localStorage.getItem('authToken')
    return !!token
}

