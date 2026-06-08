import { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';

const empty = { brand: '', model: '', year: '', plate_number: '', category: 'economy', type: 'both', daily_rate: '', sale_price: '', status: 'available', description: '' };

const statusColor = { available: 'bg-green-100 text-green-700', rented: 'bg-yellow-100 text-yellow-700', sold: 'bg-red-100 text-red-700', maintenance: 'bg-gray-100 text-gray-700' };

export default function Vehicles() {
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(empty);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState('');

    const load = (q = '') => api.get(`/vehicles${q ? `?search=${q}` : ''}`).then(r => setRecords(r.data));
    useEffect(() => { load(); }, []);

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

    function openEdit(r) { setEditing(r.id); setForm({ brand: r.brand, model: r.model, year: r.year || '', plate_number: r.plate_number, category: r.category, type: r.type, daily_rate: r.daily_rate, sale_price: r.sale_price, status: r.status, description: r.description || '' }); setModal(true); }
    function openAdd()   { setEditing(null); setForm(empty); setModal(true); }
    function closeModal(){ setModal(false); setError(''); }

    async function save(e) {
        e.preventDefault(); setError('');
        try {
            editing ? await api.put(`/vehicles/${editing}`, form) : await api.post('/vehicles', form);
            closeModal(); load(search);
        } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    }

    async function remove(id) {
        if (!confirm('Delete this vehicle?')) return;
        await api.delete(`/vehicles/${id}`); load(search);
    }

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🚗 Vehicles</h2>
                <div className="flex gap-2">
                    <input value={search} onChange={e => { setSearch(e.target.value); load(e.target.value); }}
                        placeholder="Search vehicles..."
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                        + Add Vehicle
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600 text-left">
                        <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Brand / Model</th>
                            <th className="px-4 py-3">Plate</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Daily Rate</th>
                            <th className="px-4 py-3">Sale Price</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {records.length === 0 && (
                            <tr><td colSpan={8} className="text-center py-8 text-gray-400">No vehicles found</td></tr>
                        )}
                        {records.map((r, i) => (
                            <tr key={r.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{r.brand} {r.model} <span className="text-gray-400 text-xs">({r.year})</span></td>
                                <td className="px-4 py-3 text-gray-600">{r.plate_number}</td>
                                <td className="px-4 py-3 text-gray-600 capitalize">{r.category}</td>
                                <td className="px-4 py-3 text-gray-600">RWF {Number(r.daily_rate).toLocaleString()}</td>
                                <td className="px-4 py-3 text-gray-600">RWF {Number(r.sale_price).toLocaleString()}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor[r.status]}`}>{r.status}</span>
                                </td>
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
                <Modal title={editing ? 'Edit Vehicle' : 'Add Vehicle'} onClose={closeModal}>
                    {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                    <form onSubmit={save} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            {[['brand','Brand'],['model','Model'],['year','Year'],['plate_number','Plate Number'],['daily_rate','Daily Rate (RWF)'],['sale_price','Sale Price (RWF)']].map(([name,label]) => (
                                <div key={name}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                    <input name={name} value={form[name]} onChange={handle}
                                        required={['brand','model','plate_number'].includes(name)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select name="category" value={form.category} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                    {['economy','luxury','SUV','truck','van'].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select name="type" value={form.type} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                    {['rent','sale','both'].map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select name="status" value={form.status} onChange={handle} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                                    {['available','rented','sold','maintenance'].map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea name="description" value={form.description} onChange={handle} rows={2}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
