import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Vehicles from './pages/Vehicles';
import Promotions from './pages/Promotions';
import Rentals from './pages/Rentals';
import Sales from './pages/Sales';
import Feedback from './pages/Feedback';
import Employees from './pages/Employees';
import Report from './pages/Report';

// PrivateRoute: redirect to login if not authenticated
function PrivateRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center h-screen text-blue-600 text-xl">Loading...</div>;
    return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected routes wrapped in Layout */}
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="customers" element={<Customers />} />
                <Route path="vehicles" element={<Vehicles />} />
                <Route path="promotions" element={<Promotions />} />
                <Route path="rentals" element={<Rentals />} />
                <Route path="sales" element={<Sales />} />
                <Route path="feedback" element={<Feedback />} />
                <Route path="employees" element={<Employees />} />
                <Route path="report" element={<Report />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
