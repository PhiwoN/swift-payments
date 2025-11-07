import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import EmployeeLogin from "./src/pages/EmployeeLogin";
import EmployeeDashboard from "./src/pages/EmployeeDashboard";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/employee-login" element={<EmployeeLogin />} />
                <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
            </Routes>
        </Router>
    );
}

export default App;
