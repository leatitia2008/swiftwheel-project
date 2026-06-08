import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

// Stat card component
function StatCard({ label, value, color, icon }) {
    return (
        <div className={`bg-white rounded-xl shadow p-6 border-l-4 ${color}`}>
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-gray-500 text-sm">{label}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{value ?? '—'}</p>
                </div>
                <span className="text-4xl">{icon}</span>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/reports/summary')
            .then(r => setStats(r.data))
            .catch(() => setError('Failed to load dashboard data'));
    }, []);

    return (
        <div className="p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Welcome back, {user?.full_name} 👋</h2>
                <p className="text-gray-500 text-sm">SwiftWheels Enterprise — Huye City</p>
            </div>

            {error && <p className="text-red-500 mb-4">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <StatCard label="Total Customers"    value={stats?.total_customers}    color="border-blue-500"   icon="👥" />
                <StatCard label="Total Vehicles"     value={stats?.total_vehicles}     color="border-green-500"  icon="🚗" />
                <StatCard label="Available Vehicles" value={stats?.available_vehicles} color="border-teal-500"   icon="✅" />
                <StatCard label="Active Rentals"     value={stats?.active_rentals}     color="border-yellow-500" icon="📋" />
                <StatCard label="Rental Revenue"     value={`RWF ${Number(stats?.total_revenue || 0).toLocaleString()}`} color="border-purple-500" icon="💰" />
                <StatCard label="Sales Revenue"      value={`RWF ${Number(stats?.total_sales    || 0).toLocaleString()}`} color="border-red-500"    icon="🏷️" />
            </div>
        </div>
    );
}
