import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function ResetPassword() {
    const [form, setForm] = useState({ token: '', newPassword: '', confirm: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        if (form.newPassword !== form.confirm) return setError('Passwords do not match');
        setLoading(true); setError('');
        try {
            await api.post('/auth/reset-password', {
                token: form.token,
                newPassword: form.newPassword
            });
            setSuccess('Password reset successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">🔑 Reset Password</h1>
                    <p className="text-gray-500 text-sm mt-1">Enter your reset token and new password</p>
                </div>

                {error   && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</p>}
                {success && <p className="bg-green-50 text-green-600 text-sm p-3 rounded-lg mb-4">{success}</p>}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reset Token</label>
                        <textarea name="token" value={form.token} onChange={handle} required rows={3}
                            placeholder="Paste your reset token here"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                        <input name="newPassword" type="password" value={form.newPassword} onChange={handle} required
                            placeholder="Enter new password"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                        <input name="confirm" type="password" value={form.confirm} onChange={handle} required
                            placeholder="Confirm new password"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>

                    <button type="submit" disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors">
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </button>
                </form>

                <p className="mt-4 text-center text-sm text-gray-500">
                    <Link to="/login" className="text-blue-600 hover:underline">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}
