import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [resetToken, setResetToken] = useState(''); // shown for testing purposes
    const [loading, setLoading] = useState(false);

    async function submit(e) {
        e.preventDefault();
        setLoading(true); setError(''); setMessage('');
        try {
            const res = await api.post('/auth/forgot-password', { email });
            setMessage('Reset token generated successfully.');
            setResetToken(res.data.resetToken); // In production this would be emailed
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate reset token');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">🔐 Forgot Password</h1>
                    <p className="text-gray-500 text-sm mt-1">Enter your email to get a reset token</p>
                </div>

                {error   && <p className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</p>}
                {message && <p className="bg-green-50 text-green-600 text-sm p-3 rounded-lg mb-4">{message}</p>}

                {/* Show the token so the user can copy it to reset-password page */}
                {resetToken && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                        <p className="text-xs text-yellow-800 font-medium mb-1">Your reset token (copy this):</p>
                        <p className="text-xs text-gray-700 break-all font-mono">{resetToken}</p>
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                            placeholder="your@email.com"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <button type="submit" disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors">
                        {loading ? 'Sending...' : 'Get Reset Token'}
                    </button>
                </form>

                <div className="mt-4 text-center text-sm text-gray-500 space-y-1">
                    <p><Link to="/reset-password" className="text-blue-600 hover:underline">Have a token? Reset Password</Link></p>
                    <p><Link to="/login" className="text-blue-600 hover:underline">Back to Login</Link></p>
                </div>
            </div>
        </div>
    );
}
