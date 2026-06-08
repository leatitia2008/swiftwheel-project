import { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';

const empty = { customer_id: '', vehicle_id: '', start_date: '', end_date: '', daily_rate: '', status: 'reserved', notes: '' };
const statusColor = { reserved: 'bg-blue-100 text-blue-700', active: 'bg-green-100 text-green-700', completed: 'bg-gray-100 text-gray-700', cancelled: 'bg-red-100 text-red-700' };

export default function Rentals() {
    const [records, setRecords] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(empty);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState('');

    const load = (q = '') => api.get(`/rentals${q ? `?search=${q}` : ''}`).then(r => setRecords(r.data));
    useEffect(() => {
        load();
        api.get('/customers').then(r => setCustomers(r.data));
        api.get('/vehicles?status=available').then(r => setVehicles(r.data));
    }, []);

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

    function openEdit(r) {
        setEditing(r.id);
        setForm({ customer_id: r.customer_id, vehicle_id: r.vehicle_id, start_date: r.start_date?.slice(0,10), end_date: r.end_date?.slice(0,10), daily_rate: r.daily_rate, status: r.status, notes: r.notes || '' });
        setModal(true);
    }
    function openAdd()   { setEditing(null); setForm(empty); setModal(true); }
    function closeModal(){ setModal(false); setError(''); }

    async function save(e) {
        e.preventDefault(); setError('');
        try {
            editing ? await api.put(`/rentals/${editing}`, form) : await api.post('/rentals', form);
            closeModal(); load(search);
        } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    }

    async function remove(id) {
        if (!confirm('Delete this rental?')) return;
        await api.delete(`/rentals/${id}`); load(search);
    }

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-gray-800">📋 Rentals</h2>
                <div className="flex gap-2">
                    <input value={search} onChange={e => { setSearch(e.target.value); load(e.target.value); }}
                        placeholder="Search rentals..."
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600 text-left">
                        <tr>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Vehicle</th>
                            <th className="px-4 py-3">Start</th>
                            <th className="px-4 py-3">End</th>
                            <th className="px-4 py-3">Total (RWF)</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {records.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">No rentals found</td></tr>}
                        {records.map(r => (
                            <tr key={r.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 font-medium text-gray-800">{r.customer_name}</td>
                                <td className="px-4 py-3 text-gray-600">{r.brand} {r.model}</td>
                                <td className="px-4 py-3 text-gray-600">{r.start_date?.slice(0,10)}</td>
                                <td className="px-4 py-3 text-gray-600">{r.end_date?.slice(0,10)}</td>
                                <td className="px-4 py-3 font-semibold text-gray-800">{Number(r.total_amount).toLocaleString()}</td>
                                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs capitalize ${statusColor[r.status]}`}>{r.status}</span></td>
                                <td className="px-4 py-3 flex gap-2">
                                    <button onClick={() => openEdit(r)} className="text-blue-600 hover:underline text-xs">Edit</button>
                                    <button onClick={() => remove(r.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {modal && (
                <Modal title={editing ? 'Edit Rental' : 'New Rental'} onClose={closeModal}>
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
                            <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
                            <select name="vehicle_id" value={form.vehicle_id} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                <option value="">Select vehicle</option>
                                {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate_number})</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <input name="start_date" type="date" value={form.start_date} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                <input name="end_date" type="date" value={form.end_date} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Daily Rate (RWF)</label>
                                <input name="daily_rate" type="number" value={form.daily_rate} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select name="status" value={form.status} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                    {['reserved','active','completed','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                            <textarea name="notes" value={form.notes} onChange={handle} rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
