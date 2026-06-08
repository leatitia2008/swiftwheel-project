import { useEffect, useState } from 'react';
import api from '../api';
import Modal from '../components/Modal';

const empty = { full_name: '', email: '', phone: '', national_id: '', address: '' };

export default function Customers() {
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(empty);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState('');

    const load = (q = '') => api.get(`/customers${q ? `?search=${q}` : ''}`).then(r => setRecords(r.data));

    useEffect(() => { load(); }, []);

    const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

    function openEdit(r) { setEditing(r.id); setForm({ full_name: r.full_name, email: r.email, phone: r.phone || '', national_id: r.national_id || '', address: r.address || '' }); setModal(true); }
    function openAdd()   { setEditing(null); setForm(empty); setModal(true); }
    function closeModal(){ setModal(false); setError(''); }

    async function save(e) {
        e.preventDefault(); setError('');
        try {
            editing ? await api.put(`/customers/${editing}`, form) : await api.post('/customers', form);
            closeModal(); load(search);
        } catch (err) { setError(err.response?.data?.message || 'Save failed'); }
    }

    async function remove(id) {
        if (!confirm('Delete this customer?')) return;
        await api.delete(`/customers/${id}`); load(search);
    }

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-gray-800">👥 Customers</h2>
                <div className="flex gap-2">
                    <input value={search} onChange={e => { setSearch(e.target.value); load(e.target.value); }}
                        placeholder="Search customers..."
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                        + Add Customer
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600 text-left">
                        <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Full Name</th>
                            <th className="px-4 py-3">Email</th>
                            <th className="px-4 py-3">Phone</th>
                            <th className="px-4 py-3">National ID</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {records.length === 0 && (
                            <tr><td colSpan={6} className="text-center py-8 text-gray-400">No customers found</td></tr>
                        )}
                        {records.map((r, i) => (
                            <tr key={r.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                                <td className="px-4 py-3 font-medium text-gray-800">{r.full_name}</td>
                                <td className="px-4 py-3 text-gray-600">{r.email}</td>
                                <td className="px-4 py-3 text-gray-600">{r.phone}</td>
                                <td className="px-4 py-3 text-gray-600">{r.national_id}</td>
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
                <Modal title={editing ? 'Edit Customer' : 'Add Customer'} onClose={closeModal}>
                    {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                    <form onSubmit={save} className="space-y-3">
                        {[['full_name','Full Name','text'],['email','Email','email'],['phone','Phone','text'],['national_id','National ID','text'],['address','Address','text']].map(([name,label,type]) => (
                            <div key={name}>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                <input name={name} type={type} value={form[name]} onChange={handle}
                                    required={name === 'full_name' || name === 'email'}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            </div>
                        ))}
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
