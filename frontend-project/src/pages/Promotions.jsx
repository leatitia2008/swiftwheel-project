import { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';

const empty = { title: '', description: '', discount_value: '', start_date: '', end_date: '', vehicle_id: '', status: 'active' };

export default function Promotions() {
    const [records, setRecords] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(empty);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState('');

    const load = (q = '') => api.get(`/promotions${q ? `?search=${q}` : ''}`).then(r => setRecords(r.data));
    useEffect(() => {
        load();
        api.get('/vehicles').then(r => setVehicles(r.data));
    }, []);

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

    function openEdit(r) {
        setEditing(r.id);
        setForm({ title: r.title, description: r.description || '', discount_value: r.discount_value, start_date: r.start_date?.slice(0,10), end_date: r.end_date?.slice(0,10), vehicle_id: r.vehicle_id || '', status: r.status });
        setModal(true);
    }
    function openAdd()   { setEditing(null); setForm(empty); setModal(true); }
    function closeModal(){ setModal(false); setError(''); }

    async function save(e) {
        e.preventDefault(); setError('');
        try {
            editing ? await api.put(`/promotions/${editing}`, form) : await api.post('/promotions', form);
            closeModal(); load(search);
        } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    }

    async function remove(id) {
        if (!confirm('Delete this promotion?')) return;
        await api.delete(`/promotions/${id}`); load(search);
    }

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🏷️ Promotions</h2>
                <div className="flex gap-2">
                    <input value={search} onChange={e => { setSearch(e.target.value); load(e.target.value); }}
                        placeholder="Search promotions..."
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600 text-left">
                        <tr>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Discount</th>
                            <th className="px-4 py-3">Vehicle</th>
                            <th className="px-4 py-3">Start</th>
                            <th className="px-4 py-3">End</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {records.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">No promotions found</td></tr>}
                        {records.map(r => (
                            <tr key={r.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 font-medium text-gray-800">{r.title}</td>
                                <td className="px-4 py-3 text-green-600 font-semibold">{r.discount_value}%</td>
                                <td className="px-4 py-3 text-gray-600">{r.brand ? `${r.brand} ${r.model}` : 'All Vehicles'}</td>
                                <td className="px-4 py-3 text-gray-600">{r.start_date?.slice(0,10)}</td>
                                <td className="px-4 py-3 text-gray-600">{r.end_date?.slice(0,10)}</td>
                                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${r.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.status}</span></td>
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
                <Modal title={editing ? 'Edit Promotion' : 'Add Promotion'} onClose={closeModal}>
                    {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                    <form onSubmit={save} className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input name="title" value={form.title} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea name="description" value={form.description} onChange={handle} rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                                <input name="discount_value" type="number" min="0" max="100" step="0.01" value={form.discount_value} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Apply To Vehicle</label>
                                <select name="vehicle_id" value={form.vehicle_id} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="">All Vehicles</option>
                                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate_number})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <input name="start_date" type="date" value={form.start_date} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                <input name="end_date" type="date" value={form.end_date} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select name="status" value={form.status} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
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
