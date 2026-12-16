import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import { generateProductCustomerLedgerPDF } from '../../utils/customerLedgerPdfGenerator';
import { X, FileText } from 'lucide-react';

export default function CustomerLedgerModal({ customer, onClose }) {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState({
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        fetchLedger();
    }, [dateFilter]);

    const fetchLedger = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(dateFilter);
            const response = await api.get(`/product-billing/customers/${customer.id}/ledger?${params}`);
            if (response.data.success) {
                setTransactions(response.data.data.transactions);
            }
        } catch (error) {
            console.error('Error fetching ledger:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-gradient-to-r from-teal-600 to-indigo-600 text-white p-6 rounded-t-xl">
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-bold">Product Customer Ledger</h2>
                                <p className="text-sm opacity-90">{customer.name} - {customer.phone}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => generateProductCustomerLedgerPDF(transactions, customer)}
                                    className="bg-white text-indigo-700 hover:bg-indigo-50 px-3 py-1.5 rounded-lg font-semibold text-sm inline-flex items-center gap-1.5 shadow-sm transition"
                                >
                                    <FileText className="w-4 h-4" />
                                    <span>Download PDF</span>
                                </button>
                                <button
                                    onClick={onClose}
                                    className="text-white hover:bg-white/20 rounded-full p-2 transition"
                                >
                                    <X className="w-4 h-4 inline-block" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                        {/* Customer Balance */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-lg shadow-lg">
                                <p className="text-sm opacity-90">Current Labor Balance</p>
                                <p className="text-4xl font-bold">₹{parseFloat(customer.balanceLabor || 0).toLocaleString()}</p>
                            </div>
                            <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
                                <p className="text-sm opacity-90">Current Silver Balance</p>
                                <p className="text-4xl font-bold">{parseFloat(customer.balanceSilver || 0).toFixed(3)} g</p>
                            </div>
                        </div>

                        {/* Date Filter */}
                        <div className="bg-white border rounded-lg p-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={dateFilter.startDate}
                                        onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
                                        className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">End Date</label>
                                    <input
                                        type="date"
                                        value={dateFilter.endDate}
                                        onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
                                        className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div className="flex items-end">
                                    <button
                                        onClick={() => setDateFilter({ startDate: '', endDate: '' })}
                                        className="w-full px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                                    >
                                        Clear Filter
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Transactions Table */}
                        <div className="border rounded-lg overflow-hidden">
                            {loading ? (
                                <div className="p-8 text-center">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent"></div>
                                </div>
                            ) : transactions.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No transactions found</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                    Date
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                    Desc
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase text-orange-700 bg-orange-50 border-1 border-orange-100">
                                                    Silver Debit
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase text-green-700 bg-green-50 border-1 border-green-100">
                                                    Silver Credit
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase bg-gray-100">
                                                    Bal Silver
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase text-purple-700 bg-purple-50 border-1 border-purple-100">
                                                    Amt Debit
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase text-blue-700 bg-blue-50 border-1 border-blue-100">
                                                    Amt Credit
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase bg-gray-100">
                                                    Bal Amount
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {transactions.map((txn, index) => {
                                                // Silver Logic
                                                const sWeight = parseFloat(txn.silverWeight || 0);
                                                // In Product Billing (Sale=Credit, Payment=Debit) logic is inverted from Standard (Sale=Debit, Payment=Credit) usually?
                                                // Wait, Sale (Credit/JAMA) -> Silver Weight POSITIVE. Payment (Debit/KHARCHA) -> Silver Weight NEGATIVE.
                                                // So:
                                                // Credit (Increase Bal) = Positive
                                                // Debit (Decrease Bal) = Negative

                                                const sCredit = sWeight > 0 ? sWeight : 0; // POSITIVE ADDS TO BALANCE (JAMA)
                                                const sDebit = sWeight < 0 ? Math.abs(sWeight) : 0; // NEGATIVE REDUCES BALANCE (KHARCHA)

                                                // Wait, user said Sale = Credit/JAMA/Increase. Correct.
                                                // Payment = Debit/Kharcha/Decrease. Correct.

                                                // BUT in standard ledger UI:
                                                // Debit usually means "You Gave" / "Bill". Credit usually means "You Received" / "Payment".
                                                // Here "Credit" (JAMA) is Sale. "Debit" (KHARCHA) is Payment.
                                                // Let's align headers to Jama/Kharch for clarity.

                                                // Amount Logic
                                                const amt = parseFloat(txn.amount || 0);
                                                const aCredit = amt > 0 ? amt : 0; // Sale
                                                const aDebit = amt < 0 ? Math.abs(amt) : 0; // Payment

                                                return (
                                                    <motion.tr
                                                        key={index}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: index * 0.05 }}
                                                        className="hover:bg-gray-50"
                                                    >
                                                        <td className="px-4 py-3">
                                                            {new Date(txn.transactionDate).toLocaleDateString('en-GB')}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`px-2 py-1 rounded text-xs font-medium uppercase ${txn.type === 'sale' ? 'bg-green-100 text-green-800' :
                                                                'bg-red-100 text-red-800'
                                                                }`}>
                                                                {txn.type.replace('_', ' ')}
                                                            </span>
                                                            {txn.notes && <div className="text-xs text-gray-500 mt-1">{txn.notes}</div>}
                                                            {txn.pieces > 0 && (
                                                                <span className="inline-block bg-blue-50 text-blue-700 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-blue-200 mt-1">
                                                                    {txn.pieces} pcs settled
                                                                </span>
                                                            )}
                                                            {txn.sale?.voucherNumber && <div className="text-xs text-blue-500">#{txn.sale.voucherNumber}</div>}
                                                        </td>

                                                        {/* Silver Columns: Swapped Headers to match Logic */}
                                                        <td className="px-4 py-3 text-right text-orange-700 font-medium bg-orange-50 bg-opacity-30">
                                                            {/* DEBIT / KHARCHA / PAYMENT (Reduction) */}
                                                            {sDebit > 0 ? sDebit.toFixed(3) : '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-green-700 font-medium bg-green-50 bg-opacity-30">
                                                            {/* CREDIT / JAMA / SALE (Addition) */}
                                                            {sCredit > 0 ? sCredit.toFixed(3) : '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold bg-gray-50">
                                                            {parseFloat(txn.balanceSilverAfter || 0).toFixed(3)} g
                                                        </td>

                                                        {/* Amount Columns */}
                                                        <td className="px-4 py-3 text-right text-purple-700 font-medium bg-purple-50 bg-opacity-30">
                                                            {/* DEBIT / KHARCHA / PAYMENT */}
                                                            {aDebit > 0 ? `₹${aDebit.toFixed(2)}` : '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-blue-700 font-medium bg-blue-50 bg-opacity-30">
                                                            {/* CREDIT / JAMA / SALE */}
                                                            {aCredit > 0 ? `₹${aCredit.toFixed(2)}` : '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold bg-gray-50">
                                                            ₹{parseFloat(txn.balanceLaborAfter || 0).toLocaleString()}
                                                        </td>
                                                    </motion.tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
