import { useEffect, useState } from 'react';
import api from '../api';

export default function Report() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        api.get('/reports/customer-promotions')
            .then(r => setData(r.data))
            .finally(() => setLoading(false));
    }, []);

    // Client-side search/filter on the report data
    const filtered = data.filter(row =>
        row.customer_name.toLowerCase().includes(search.toLowerCase()) ||
        row.vehicle_brand.toLowerCase().includes(search.toLowerCase()) ||
        row.vehicle_model.toLowerCase().includes(search.toLowerCase()) ||
        row.promotion_title.toLowerCase().includes(search.toLowerCase())
    );

    // Print the report
    function printReport() { window.print(); }

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">📊 Customer & Promotions Report</h2>
                    <p className="text-gray-500 text-sm">Customers, vehicles they are interested in, and applicable promotions</p>
                </div>
                <div className="flex gap-2">
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search report..."
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={printReport} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium print:hidden">
                        🖨️ Print
                    </button>
                </div>
            </div>

            {loading && <p className="text-center text-gray-400 py-8">Loading report...</p>}

            {!loading && (
                <div className="bg-white rounded-xl shadow overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-blue-900 text-white text-left">
                            <tr>
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Customer Name</th>
                                <th className="px-4 py-3">Vehicle Brand</th>
                                <th className="px-4 py-3">Vehicle Model</th>
                                <th className="px-4 py-3">Promotion Title</th>
                                <th className="px-4 py-3">Discount Value</th>
                                <th className="px-4 py-3">Performance (RWF)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filtered.length === 0 && (
                                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No report data found</td></tr>
                            )}
                            {filtered.map((row, i) => (
                                <tr key={i} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                                    <td className="px-4 py-3 font-medium text-gray-800">{row.customer_name}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.vehicle_brand}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.vehicle_model}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-xs ${row.promotion_title !== 'No Promotion' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                            {row.promotion_title}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-green-600">
                                        {row.discount_value > 0 ? `${row.discount_value}%` : '—'}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-blue-700">
                                        {Number(row.performance).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Summary footer */}
                    {filtered.length > 0 && (
                        <div className="px-4 py-3 bg-gray-50 border-t flex gap-6 text-sm text-gray-600">
                            <span>Total Records: <strong>{filtered.length}</strong></span>
                            <span>Total Performance: <strong className="text-blue-700">
                                RWF {filtered.reduce((s, r) => s + Number(r.performance), 0).toLocaleString()}
                            </strong></span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
