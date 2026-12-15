import React from 'react';
import { generateProductionBatchPDF } from '../../utils/productionBatchPdfGenerator';
import { Factory, X, Gem, Sparkles, CircleDollarSign, Scale, Pencil, FileText } from 'lucide-react';

export default function ProductionBatchDetailModal({ batch, onClose, onEdit }) {
  if (!batch) return null;

  const rawWeight = parseFloat(batch.rawMaterialWeight || 0);
  const rawUnit = batch.rawMaterialUnit || 'kg';
  const rawCost = parseFloat(batch.rawMaterialCost || 0);
  const rawRate = parseFloat(batch.rawMaterialRate || 0);
  const totalRevenue = parseFloat(batch.totalRevenue || 0);
  const otherExpenses = parseFloat(batch.otherExpenses || 0);
  const netProfit = parseFloat(batch.netRemainingProfit || 0);
  const profitMargin = parseFloat(batch.profitMargin || 0);
  const isProfitable = netProfit >= 0;

  const rawGrams = rawUnit === 'kg' ? rawWeight * 1000 : rawWeight;
  const finishedWeight = parseFloat(batch.totalFinishedWeight || 0);
  const wastageWeight = parseFloat(batch.wastageWeight || 0);
  const remainingWeight = parseFloat(batch.remainingWeight || 0);

  const statusBadge = {
    completed: 'bg-green-100 text-green-800 border-green-200',
    partially_sold: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    in_production: 'bg-blue-100 text-blue-800 border-blue-200'
  }[batch.status] || 'bg-gray-100 text-gray-800 border-gray-200';

  const statusLabel = {
    completed: 'Completed',
    partially_sold: 'Partially Sold',
    in_production: 'In Production'
  }[batch.status] || batch.status;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-fadeIn">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-purple-800 to-indigo-900 text-white p-5 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-2xl"><Factory className="w-4 h-4 inline-block" /></span>
              <h2 className="text-xl font-bold">
                Batch #{batch.batchNumber} {batch.batchName ? `— ${batch.batchName}` : ''}
              </h2>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${statusBadge}`}>
                {statusLabel}
              </span>
            </div>
            <p className="text-purple-200 text-xs mt-1">
              Recorded on {new Date(batch.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              {batch.supplierName ? ` • Supplier: ${batch.supplierName}` : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-300 text-2xl font-bold p-1 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-4 h-4 inline-block" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Top Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-purple-50 p-3.5 rounded-xl border border-purple-200">
              <p className="text-xs text-purple-700 font-medium">Raw Material (X)</p>
              <p className="text-lg font-bold text-purple-950 mt-0.5">
                {rawWeight} {rawUnit}
              </p>
              <p className="text-[11px] text-purple-600">
                {rawUnit === 'kg' ? `${rawGrams.toFixed(1)}g total` : `${(rawWeight / 1000).toFixed(3)} kg`}
              </p>
            </div>

            <div className="bg-red-50 p-3.5 rounded-xl border border-red-200">
              <p className="text-xs text-red-700 font-medium">Purchase Cost (Y)</p>
              <p className="text-lg font-bold text-red-950 mt-0.5">
                ₹{rawCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[11px] text-red-600">
                Rate: ₹{rawRate.toFixed(2)}/{rawUnit}
              </p>
            </div>

            <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-200">
              <p className="text-xs text-blue-700 font-medium">Total Earned</p>
              <p className="text-lg font-bold text-blue-950 mt-0.5">
                ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[11px] text-blue-600">
                {batch.totalPieces || 0} pieces made
              </p>
            </div>

            <div className={`p-3.5 rounded-xl border ${isProfitable ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
              <p className={`text-xs font-medium ${isProfitable ? 'text-green-700' : 'text-amber-700'}`}>
                {isProfitable ? 'Remaining Profit' : 'Deficit / Pending'}
              </p>
              <p className={`text-lg font-bold mt-0.5 ${isProfitable ? 'text-green-800' : 'text-amber-800'}`}>
                {isProfitable ? '+' : ''}₹{netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p className={`text-[11px] font-semibold ${isProfitable ? 'text-green-600' : 'text-amber-600'}`}>
                ROI: {profitMargin.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* Raw Material Details Box */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <h3 className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
              <span><Gem className="w-4 h-4 inline-block" /></span> Raw Material Purchase Parameters
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-gray-500">Weight Purchased:</span>
                <p className="font-semibold text-gray-900">{rawWeight} {rawUnit} ({rawGrams.toFixed(2)} grams)</p>
              </div>
              <div>
                <span className="text-gray-500">Total Paid (Y):</span>
                <p className="font-semibold text-gray-900">₹{rawCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div>
                <span className="text-gray-500">Purity / Touch:</span>
                <p className="font-semibold text-gray-900">{batch.touch || 100}% Fine</p>
              </div>
              <div>
                <span className="text-gray-500">Supplier:</span>
                <p className="font-semibold text-gray-900">{batch.supplierName || 'Not specified'}</p>
              </div>
            </div>
          </div>

          {/* Jewelry Pieces Produced Table */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <span><Sparkles className="w-4 h-4 inline-block" /></span> Pieces of Jewelry Produced & Sold ({batch.items?.length || 0})
              </h3>
              <span className="text-xs text-gray-500 font-medium">
                Total Pieces: {batch.totalPieces || 0} • Finished Weight: {finishedWeight.toFixed(2)}g
              </span>
            </div>

            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="py-2.5 px-3 text-left font-semibold">#</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Item Description</th>
                    <th className="py-2.5 px-3 text-center font-semibold">Pieces</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Wt/Pc (g)</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Total Wt (g)</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Sale Price/Pc (₹)</th>
                    <th className="py-2.5 px-3 text-center font-semibold">Pieces Sold</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Earned (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {batch.items && batch.items.length > 0 ? (
                    batch.items.map((item, idx) => (
                      <tr key={item.id || idx} className="hover:bg-gray-50 transition">
                        <td className="py-2 px-3 text-gray-500">{idx + 1}</td>
                        <td className="py-2 px-3 font-medium text-gray-900">
                          {item.itemName}
                          {item.notes ? <span className="block text-[11px] text-gray-400">{item.notes}</span> : null}
                        </td>
                        <td className="py-2 px-3 text-center font-semibold text-gray-800">{item.pieces}</td>
                        <td className="py-2 px-3 text-right text-gray-600">{parseFloat(item.weightPerPiece || 0).toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-gray-700 font-medium">{parseFloat(item.totalWeight || 0).toFixed(2)}</td>
                        <td className="py-2 px-3 text-right text-gray-600">₹{parseFloat(item.salePricePerPiece || 0).toFixed(2)}</td>
                        <td className="py-2 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                            {item.piecesSold !== undefined ? item.piecesSold : item.pieces} / {item.pieces}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-gray-900">
                          ₹{parseFloat(item.revenueEarned || item.totalSaleAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-gray-500">
                        No pieces added to this batch yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Core Calculation Breakdown & Yield */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Financial Cost Reduction Breakdown */}
            <div className="bg-gradient-to-br from-gray-50 to-emerald-50 rounded-xl p-4 border border-emerald-200">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                <CircleDollarSign className="w-4 h-4 inline-block" /> Profit / Cost Reduction Summary
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-gray-700">
                  <span>Total Amount Earned from Pieces Sold:</span>
                  <span className="font-semibold text-gray-900">
                    + ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center text-red-700">
                  <span>Less: Raw Material Purchase Cost (Y):</span>
                  <span className="font-semibold">
                    - ₹{rawCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {otherExpenses > 0 && (
                  <div className="flex justify-between items-center text-amber-700">
                    <span>Less: Other Making / Overhead Charges:</span>
                    <span className="font-semibold">
                      - ₹{otherExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                <div className="border-t border-emerald-200 pt-2 flex justify-between items-center">
                  <span className="font-bold text-gray-900 text-sm">
                    {isProfitable ? 'Net Remaining Profit:' : 'Remaining to Break-even:'}
                  </span>
                  <span className={`text-base font-extrabold ${isProfitable ? 'text-green-700' : 'text-red-700'}`}>
                    {isProfitable ? '+' : ''}₹{netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Material Yield & Scrap Breakdown */}
            <div className="bg-gradient-to-br from-gray-50 to-indigo-50 rounded-xl p-4 border border-indigo-200">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                <Scale className="w-4 h-4 inline-block" /> Material Weight & Scrap Balance
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-gray-700">
                  <span>Initial Raw Material ({rawWeight} {rawUnit}):</span>
                  <span className="font-semibold text-gray-900">{rawGrams.toFixed(2)} g</span>
                </div>
                <div className="flex justify-between items-center text-indigo-700">
                  <span>Used in Finished Jewelry Pieces:</span>
                  <span className="font-semibold">- {finishedWeight.toFixed(2)} g</span>
                </div>
                <div className="flex justify-between items-center text-amber-700">
                  <span>Wastage / Melting Loss:</span>
                  <span className="font-semibold">- {wastageWeight.toFixed(2)} g</span>
                </div>
                <div className="border-t border-indigo-200 pt-2 flex justify-between items-center">
                  <span className="font-bold text-gray-900 text-sm">Remaining Scrap / Material:</span>
                  <span className={`text-base font-extrabold ${remainingWeight >= 0 ? 'text-indigo-800' : 'text-red-700'}`}>
                    {remainingWeight.toFixed(2)} g
                  </span>
                </div>
              </div>
            </div>
          </div>

          {batch.notes && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
              <span className="font-bold">Notes:</span> {batch.notes}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between items-center">
          <div className="text-xs text-gray-500">
            Batch ID: #{batch.id}
          </div>
          <div className="flex gap-3">
            {onEdit && (
              <button
                onClick={() => {
                  onEdit(batch);
                  onClose();
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow transition flex items-center gap-1.5"
              >
                <span><Pencil className="w-4 h-4 inline-block" /></span> Edit Batch
              </button>
            )}
            <button
              onClick={() => generateProductionBatchPDF(batch)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow transition flex items-center gap-1.5"
            >
              <span><FileText className="w-4 h-4 inline-block" /></span> Download PDF
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

