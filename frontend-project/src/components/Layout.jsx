import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

// Sidebar nav links
const navItems = [
    { to: '/',          label: '🏠 Dashboard' },
    { to: '/customers', label: '👥 Customers' },
    { to: '/vehicles',  label: '🚗 Vehicles' },
    { to: '/rentals',   label: '📋 Rentals' },
    { to: '/sales',     label: '💰 Sales' },
    { to: '/promotions',label: '🏷️ Promotions' },
    { to: '/feedback',  label: '💬 Feedback' },
    { to: '/employees', label: '👤 Employees' },
    { to: '/report',    label: '📊 Report' },
];

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-blue-900 text-white flex flex-col shadow-lg">
                <div className="p-5 border-b border-blue-700">
                    <h1 className="text-xl font-bold">🚀 SwiftWheels</h1>
                    <p className="text-blue-300 text-sm">Huye City</p>
                </div>

                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {navItems.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            className={({ isActive }) =>
                                `block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    isActive ? 'bg-blue-600 text-white' : 'text-blue-200 hover:bg-blue-800'
                                }`
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                {/* User info + logout */}
                <div className="p-4 border-t border-blue-700">
                    <p className="text-xs text-blue-300">{user?.full_name}</p>
                    <p className="text-xs text-blue-400 mb-2">{user?.role}</p>
                    <button
                        onClick={handleLogout}
                        className="w-full bg-red-600 hover:bg-red-700 text-white text-sm py-2 rounded-lg transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
}
