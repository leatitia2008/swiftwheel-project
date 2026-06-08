import { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';

const empty = { customer_id: '', vehicle_id: '', sale_price: '', sale_date: '', notes: '' };

export default function Sales() {
    const [records, setRecords] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(empty);
    const [error, setError] = useState('');

    const load = () => api.get('/sales').then(r => setRecords(r.data));
    useEffect(() => {
        load();
        api.get('/customers').then(r => setCustomers(r.data));
        // Only vehicles available for sale
        api.get('/vehicles?status=available').then(r => setVehicles(r.data));
    }, []);

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });
    function closeModal() { setModal(false); setError(''); setForm(empty); }

    async function save(e) {
        e.preventDefault(); setError('');
        try {
            await api.post('/sales', form);
            closeModal(); load();
        } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    }

    async function remove(id) {
        if (!confirm('Delete this sale record?')) return;
        await api.delete(`/sales/${id}`); load();
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">💰 Sales</h2>
                <button onClick={() => setModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Record Sale</button>
            </div>

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600 text-left">
                        <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Vehicle</th>
                            <th className="px-4 py-3">Plate</th>
                            <th className="px-4 py-3">Sale Price (RWF)</th>
                            <th className="px-4 py-3">Sale Date</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {records.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400">No sales recorded</td></tr>}
                        {records.map((r, i) => (
                            <tr key={r.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{r.customer_name}</td>
                                <td className="px-4 py-3 text-gray-600">{r.brand} {r.model}</td>
                                <td className="px-4 py-3 text-gray-600">{r.plate_number}</td>
                                <td className="px-4 py-3 font-semibold text-green-700">{Number(r.sale_price).toLocaleString()}</td>
                                <td className="px-4 py-3 text-gray-600">{r.sale_date?.slice(0,10)}</td>
                                <td className="px-4 py-3">
                                    <button onClick={() => remove(r.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {modal && (
                <Modal title="Record Vehicle Sale" onClose={closeModal}>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sale Price (RWF)</label>
                                <input name="sale_price" type="number" value={form.sale_price} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sale Date</label>
                                <input name="sale_date" type="date" value={form.sale_date} onChange={handle} required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
