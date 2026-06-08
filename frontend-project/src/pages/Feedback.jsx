import { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';

const empty = { customer_id: '', message: '', rating: '5' };

export default function Feedback() {
    const [records, setRecords] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(empty);
    const [error, setError] = useState('');

    const load = () => api.get('/feedback').then(r => setRecords(r.data));
    useEffect(() => {
        load();
        api.get('/customers').then(r => setCustomers(r.data));
    }, []);

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });
    function closeModal() { setModal(false); setError(''); setForm(empty); }

    async function save(e) {
        e.preventDefault(); setError('');
        try {
            await api.post('/feedback', form);
            closeModal(); load();
        } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    }

    async function remove(id) {
        if (!confirm('Delete this feedback?')) return;
        await api.delete(`/feedback/${id}`); load();
    }

    // Convert rating number to stars
    const stars = n => '⭐'.repeat(Number(n));

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">💬 Customer Feedback</h2>
                <button onClick={() => setModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Feedback</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {records.length === 0 && <p className="text-gray-400 col-span-3 text-center py-8">No feedback recorded</p>}
                {records.map(r => (
                    <div key={r.id} className="bg-white rounded-xl shadow p-5">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-800">{r.customer_name}</h3>
                            <button onClick={() => remove(r.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{r.message}</p>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">{stars(r.rating)}</span>
                            <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                ))}
            </div>

            {modal && (
                <Modal title="Record Customer Feedback" onClose={closeModal}>
                    {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                    <form onSubmit={save} className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                            <select name="customer_id" value={form.customer_id} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                <option value="">Select customer</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.full_name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                            <textarea name="message" value={form.message} onChange={handle} required rows={3}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
                            <select name="rating" value={form.rating} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} {stars(n)}</option>)}
                            </select>
                        </div>
                        <div className="flex gap-2 pt-2">
                            <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium">Save</button>
                            <button type="button" onClick={closeModal} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm">Cancel</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}
