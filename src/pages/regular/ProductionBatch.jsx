import React, { useState, useEffect } from 'react';
import RegularDashboard from './RegularDashboard';
import api from '../../utils/api';
import { generateProductionBatchPDF } from '../../utils/productionBatchPdfGenerator';
import ProductionBatchDetailModal from '../../components/regularBilling/ProductionBatchDetailModal';
import { Factory, RefreshCw, BarChart3, Calculator, ClipboardList, Pencil, Plus, Trash2, FileText, Save, Search, Eye } from 'lucide-react';

const QUICK_JEWELRY_ITEMS = [
  'Payal / Anklet',
  'Ghungroo / Chatti',
  'Sakli / Chain',
  'Chum-Chum Val',
  'Kada / Val',
  'Silver Ring',
  'Bichhiya',
  'Murti / Idol',
  'Silver Coin'
];

export default function ProductionBatch() {
  const [activeTab, setActiveTab] = useState('calculator'); // 'calculator' | 'history'
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState([]);
  const [stats, setStats] = useState({
    totalBatches: 0,
    totalRawMaterialKg: 0,
    totalInvestedCost: 0,
    totalRevenueEarned: 0,
    totalNetRemainingProfit: 0,
    totalPiecesProduced: 0
  });

  // Search & Filters for History
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Selected Batch for Details Modal
  const [selectedBatch, setSelectedBatch] = useState(null);

  // Edit Mode state
  const [editingBatchId, setEditingBatchId] = useState(null);

  // Form State for Calculator / Batch Creator
  const [formData, setFormData] = useState({
    batchNumber: '',
    batchName: '',
    date: new Date().toISOString().split('T')[0],
    rawMaterialWeight: '',
    rawMaterialUnit: 'kg', // 'kg' | 'gm'
    rawMaterialCost: '', // Y amount
    rawMaterialRate: '',
    touch: '100',
    supplierName: '',
    otherExpenses: '',
    wastageWeight: '',
    status: 'in_production',
    notes: ''
  });

  // Items State (Jewelry pieces made from this raw material)
  const [items, setItems] = useState([
    {
      itemName: 'Payal / Anklet',
      pieces: 10,
      weightPerPiece: 50,
      totalWeight: 500,
      salePricePerPiece: 4500,
      totalSaleAmount: 45000,
      piecesSold: 10,
      revenueEarned: 45000,
      notes: ''
    }
  ]);

  useEffect(() => {
    fetchStats();
    fetchBatches();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/production-batches/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching batch stats:', err);
    }
  };

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await api.get('/production-batches');
      if (res.data.success) {
        setBatches(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching batches:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auto calculate Rate when weight or cost changes
  useEffect(() => {
    const weight = parseFloat(formData.rawMaterialWeight) || 0;
    const cost = parseFloat(formData.rawMaterialCost) || 0;
    if (weight > 0 && cost > 0) {
      const calculatedRate = (cost / weight).toFixed(2);
      setFormData(prev => ({ ...prev, rawMaterialRate: calculatedRate }));
    }
  }, [formData.rawMaterialWeight, formData.rawMaterialCost, formData.rawMaterialUnit]);

  // Handlers for Items
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };

    const pieces = parseInt(field === 'pieces' ? value : item.pieces, 10) || 0;
    const wtPerPiece = parseFloat(field === 'weightPerPiece' ? value : item.weightPerPiece) || 0;
    const pricePerPiece = parseFloat(field === 'salePricePerPiece' ? value : item.salePricePerPiece) || 0;
    
    // Auto calculate totalWeight
    if (field === 'pieces' || field === 'weightPerPiece') {
      item.totalWeight = (pieces * wtPerPiece).toFixed(2);
    }

    // Auto calculate totalSaleAmount
    if (field === 'pieces' || field === 'salePricePerPiece') {
      item.totalSaleAmount = (pieces * pricePerPiece).toFixed(2);
    }

    // Handle piecesSold & revenueEarned
    if (field === 'piecesSold' || field === 'salePricePerPiece' || field === 'pieces') {
      const sold = field === 'piecesSold' ? (value !== '' ? parseInt(value, 10) : pieces) : (item.piecesSold !== undefined && item.piecesSold !== '' ? parseInt(item.piecesSold, 10) : pieces);
      item.piecesSold = sold;
      item.revenueEarned = (sold * pricePerPiece).toFixed(2);
    }

    updated[index] = item;
    setItems(updated);
  };

  const addItemRow = (itemName = '') => {
    setItems([
      ...items,
      {
        itemName: itemName || '',
        pieces: 1,
        weightPerPiece: '',
        totalWeight: '',
        salePricePerPiece: '',
        totalSaleAmount: '',
        piecesSold: 1,
        revenueEarned: '',
        notes: ''
      }
    ]);
  };

  const removeItemRow = (index) => {
    if (items.length <= 1) {
      alert('At least one jewelry piece is required');
      return;
    }
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  // Live Metric Calculations
  const rawMaterialWeight = parseFloat(formData.rawMaterialWeight) || 0;
  const rawMaterialUnit = formData.rawMaterialUnit;
  const rawMaterialGrams = rawMaterialUnit === 'kg' ? rawMaterialWeight * 1000 : rawMaterialWeight;
  const rawMaterialCost = parseFloat(formData.rawMaterialCost) || 0;
  const otherExpenses = parseFloat(formData.otherExpenses) || 0;
  const wastageWeight = parseFloat(formData.wastageWeight) || 0;

  let liveTotalPieces = 0;
  let liveFinishedWeight = 0;
  let liveTotalRevenue = 0;

  items.forEach(it => {
    const pcs = parseInt(it.pieces, 10) || 0;
    const totWt = parseFloat(it.totalWeight) || (pcs * (parseFloat(it.weightPerPiece) || 0));
    const pcsSold = it.piecesSold !== undefined && it.piecesSold !== '' ? parseInt(it.piecesSold, 10) : pcs;
    const rev = parseFloat(it.revenueEarned) || (pcsSold * (parseFloat(it.salePricePerPiece) || 0));

    liveTotalPieces += pcs;
    liveFinishedWeight += totWt;
    liveTotalRevenue += rev;
  });

  // Core formula: Total Earned after making pieces minus Y amount
  const liveNetRemainingProfit = liveTotalRevenue - rawMaterialCost - otherExpenses;
  const liveProfitMargin = rawMaterialCost > 0 ? (liveNetRemainingProfit / rawMaterialCost) * 100 : 0;
  const liveRemainingMaterial = rawMaterialGrams - liveFinishedWeight - wastageWeight;
  const isProfitable = liveNetRemainingProfit >= 0;

  // Submit Handler
  const handleSaveBatch = async (e) => {
    e.preventDefault();

    if (!formData.rawMaterialWeight || parseFloat(formData.rawMaterialWeight) <= 0) {
      alert('Please enter valid raw material weight (X)');
      return;
    }
    if (!formData.rawMaterialCost || parseFloat(formData.rawMaterialCost) <= 0) {
      alert('Please enter raw material purchase cost (Y)');
      return;
    }
    if (items.some(i => !i.itemName || !i.pieces || !i.salePricePerPiece)) {
      alert('Please fill Item Name, Pieces, and Sale Price for all jewelry pieces');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        items
      };

      let res;
      if (editingBatchId) {
        res = await api.put(`/production-batches/${editingBatchId}`, payload);
      } else {
        res = await api.post('/production-batches', payload);
      }

      if (res.data.success) {
        alert(editingBatchId ? 'Production Batch updated successfully!' : 'Production Batch saved successfully!');
        resetForm();
        fetchBatches();
        fetchStats();
        setActiveTab('history');
      }
    } catch (err) {
      console.error('Error saving production batch:', err);
      alert('Failed to save batch: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEditBatch = (batch) => {
    setEditingBatchId(batch.id);
    setFormData({
      batchNumber: batch.batchNumber,
      batchName: batch.batchName || '',
      date: batch.date,
      rawMaterialWeight: batch.rawMaterialWeight,
      rawMaterialUnit: batch.rawMaterialUnit || 'kg',
      rawMaterialCost: batch.rawMaterialCost,
      rawMaterialRate: batch.rawMaterialRate || '',
      touch: String(batch.touch || 100),
      supplierName: batch.supplierName || '',
      otherExpenses: batch.otherExpenses || '',
      wastageWeight: batch.wastageWeight || '',
      status: batch.status,
      notes: batch.notes || ''
    });

    if (batch.items && batch.items.length > 0) {
      setItems(batch.items.map(i => ({
        itemName: i.itemName,
        pieces: i.pieces,
        weightPerPiece: i.weightPerPiece,
        totalWeight: i.totalWeight,
        salePricePerPiece: i.salePricePerPiece,
        totalSaleAmount: i.totalSaleAmount,
        piecesSold: i.piecesSold !== undefined ? i.piecesSold : i.pieces,
        revenueEarned: i.revenueEarned !== undefined ? i.revenueEarned : i.totalSaleAmount,
        notes: i.notes || ''
      })));
    }

    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteBatch = async (id) => {
    if (!window.confirm('Are you sure you want to delete this production batch? This cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      const res = await api.delete(`/production-batches/${id}`);
      if (res.data.success) {
        alert('Production batch deleted successfully');
        fetchBatches();
        fetchStats();
      }
    } catch (err) {
      console.error('Error deleting batch:', err);
      alert('Failed to delete batch: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingBatchId(null);
    setFormData({
      batchNumber: '',
      batchName: '',
      date: new Date().toISOString().split('T')[0],
      rawMaterialWeight: '',
      rawMaterialUnit: 'kg',
      rawMaterialCost: '',
      rawMaterialRate: '',
      touch: '100',
      supplierName: '',
      otherExpenses: '',
      wastageWeight: '',
      status: 'in_production',
      notes: ''
    });
    setItems([
      {
        itemName: 'Payal / Anklet',
        pieces: 10,
        weightPerPiece: 50,
        totalWeight: 500,
        salePricePerPiece: 4500,
        totalSaleAmount: 45000,
        piecesSold: 10,
        revenueEarned: 45000,
        notes: ''
      }
    ]);
  };

  const handleExportExcel = () => {
    window.open(`${api.defaults.baseURL}/production-batches/export-excel`, '_blank');
  };

  // Filtered batches for history tab
  const filteredBatches = batches.filter(b => {
    const matchesSearch = 
      (b.batchNumber && b.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.batchName && b.batchName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.supplierName && b.supplierName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <RegularDashboard>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-3xl"><Factory className="w-4 h-4 inline-block" /></span>
              <h1 className="text-2xl font-bold text-gray-900">Production Batch & Costing</h1>
              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full border border-purple-200">
                Raw Material → Jewelry → Profit
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-1">
              Purchase X kg raw material for Y amount, make jewelry pieces, sell them, and calculate remaining profit.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                fetchStats();
                fetchBatches();
              }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
            >
              <span><RefreshCw className="w-4 h-4 inline-block" /></span> Refresh
            </button>
            <button
              onClick={handleExportExcel}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <span><BarChart3 className="w-4 h-4 inline-block" /></span> Export Excel
            </button>
          </div>
        </div>

        {/* Global Summary Statistics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500 font-medium">Total Batches</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{stats.totalBatches}</p>
            <span className="text-[11px] text-purple-600 font-medium">Production runs</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500 font-medium">Total Raw Material (X)</p>
            <p className="text-xl font-bold text-purple-700 mt-1">{stats.totalRawMaterialKg.toFixed(2)} kg</p>
            <span className="text-[11px] text-gray-500 font-medium">Purchased metal</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500 font-medium">Material Cost Invested (Y)</p>
            <p className="text-xl font-bold text-red-600 mt-1">₹{stats.totalInvestedCost.toLocaleString('en-IN')}</p>
            <span className="text-[11px] text-red-500 font-medium">Total cost paid</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500 font-medium">Total Earned (Revenue)</p>
            <p className="text-xl font-bold text-blue-600 mt-1">₹{stats.totalRevenueEarned.toLocaleString('en-IN')}</p>
            <span className="text-[11px] text-blue-500 font-medium">{stats.totalPiecesProduced} pieces sold</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm col-span-2 md:col-span-1">
            <p className="text-xs text-gray-500 font-medium">Net Remaining Profit</p>
            <p className={`text-xl font-bold mt-1 ${stats.totalNetRemainingProfit >= 0 ? 'text-green-600' : 'text-amber-600'}`}>
              ₹{stats.totalNetRemainingProfit.toLocaleString('en-IN')}
            </p>
            <span className="text-[11px] text-green-600 font-medium">Earned minus Y amount</span>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-6 py-3 font-semibold text-sm transition border-b-2 flex items-center gap-2 ${
              activeTab === 'calculator'
                ? 'text-purple-700 border-purple-700 bg-purple-50/50 rounded-t-lg'
                : 'text-gray-500 border-transparent hover:text-gray-800'
            }`}
          >
            <span><Calculator className="w-4 h-4 inline-block" /></span> {editingBatchId ? 'Edit Production Batch' : 'Batch Calculator & New Production'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 font-semibold text-sm transition border-b-2 flex items-center gap-2 ${
              activeTab === 'history'
                ? 'text-purple-700 border-purple-700 bg-purple-50/50 rounded-t-lg'
                : 'text-gray-500 border-transparent hover:text-gray-800'
            }`}
          >
            <span><ClipboardList className="w-4 h-4 inline-block" /></span> Production Batches History ({batches.length})
          </button>
        </div>

        {/* TAB 1: INTERACTIVE CALCULATOR & BATCH CREATOR */}
        {activeTab === 'calculator' && (
          <form onSubmit={handleSaveBatch} className="space-y-6">
            {editingBatchId && (
              <div className="bg-purple-100 text-purple-900 px-4 py-3 rounded-xl flex justify-between items-center text-xs font-semibold">
                <span><Pencil className="w-4 h-4 inline-block" /> Currently editing Batch #{formData.batchNumber}. Any changes will update existing records.</span>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-white text-purple-800 px-3 py-1 rounded-lg border border-purple-200 hover:bg-purple-50"
                >
                  Cancel Edit
                </button>
              </div>
            )}

            {/* STEP 1: RAW MATERIAL PURCHASE (X kg @ Y amount) */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold">1</span>
                  <h2 className="text-base font-bold text-gray-900">
                    Raw Material Purchase Input (Purchase X kg in Y Amount)
                  </h2>
                </div>
                <span className="text-xs text-gray-500">Silver Ingot / Bullion / Kach</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Raw Material Weight (X) */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Raw Material Weight (X) <span className="text-red-500">*</span>
                  </label>
                  <div className="flex rounded-xl overflow-hidden border border-gray-300 focus-within:ring-2 focus-within:ring-purple-500">
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="e.g. 5.00"
                      value={formData.rawMaterialWeight}
                      onChange={(e) => setFormData({ ...formData, rawMaterialWeight: e.target.value })}
                      className="w-full px-3 py-2 text-sm outline-none font-semibold text-gray-900"
                    />
                    <select
                      value={formData.rawMaterialUnit}
                      onChange={(e) => setFormData({ ...formData, rawMaterialUnit: e.target.value })}
                      className="bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 border-l border-gray-300 outline-none"
                    >
                      <option value="kg">kg</option>
                      <option value="gm">gm</option>
                    </select>
                  </div>
                  {rawMaterialWeight > 0 && (
                    <p className="text-[11px] text-gray-500 mt-1">
                      {rawMaterialUnit === 'kg' ? `= ${(rawMaterialWeight * 1000).toFixed(1)} grams` : `= ${(rawMaterialWeight / 1000).toFixed(3)} kg`}
                    </p>
                  )}
                </div>

                {/* Purchase Cost (Y Amount) */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Purchase Cost (Y Amount ₹) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="e.g. 450000"
                      value={formData.rawMaterialCost}
                      onChange={(e) => setFormData({ ...formData, rawMaterialCost: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  {formData.rawMaterialRate && (
                    <p className="text-[11px] text-purple-700 font-semibold mt-1">
                      Bhav: ₹{parseFloat(formData.rawMaterialRate).toFixed(2)}/{formData.rawMaterialUnit}
                    </p>
                  )}
                </div>

                {/* Batch Name / Description */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Batch Name / Lot Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5kg Payal Production Lot"
                    value={formData.batchName}
                    onChange={(e) => setFormData({ ...formData, batchName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Date of Purchase / Batch
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Secondary Parameters: Touch, Supplier, Wastage, Other Expenses */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Touch / Purity %
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 100 or 92.5"
                    value={formData.touch}
                    onChange={(e) => setFormData({ ...formData, touch: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Bullen / Supplier Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Riddhi Bullion"
                    value={formData.supplierName}
                    onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Melting / Making Wastage (g)
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 25.50"
                    value={formData.wastageWeight}
                    onChange={(e) => setFormData({ ...formData, wastageWeight: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Other Making / Labor Expense (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 5000"
                    value={formData.otherExpenses}
                    onChange={(e) => setFormData({ ...formData, otherExpenses: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* STEP 2: JEWELRY PIECES PRODUCED (Make pieces and sell) */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Jewelry Pieces Produced from Material & Sales
                    </h2>
                    <p className="text-xs text-gray-500">
                      Record jewelry items made from this raw material and the sale amount earned for each.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addItemRow('')}
                  className="px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-xl border border-purple-200 transition flex items-center gap-1.5"
                >
                  <span><Plus className="w-4 h-4 inline-block" /></span> Add Custom Item
                </button>
              </div>

              {/* Quick Select Item Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-gray-400 font-medium mr-1">Quick Add:</span>
                {QUICK_JEWELRY_ITEMS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => addItemRow(item)}
                    className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs rounded-lg transition"
                  >
                    + {item}
                  </button>
                ))}
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="min-w-full divide-y divide-gray-200 text-xs">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="py-2.5 px-3 text-left font-semibold">Item Description</th>
                      <th className="py-2.5 px-3 text-center font-semibold w-24">Pieces Made</th>
                      <th className="py-2.5 px-3 text-right font-semibold w-28">Wt/Piece (g)</th>
                      <th className="py-2.5 px-3 text-right font-semibold w-28">Total Wt (g)</th>
                      <th className="py-2.5 px-3 text-right font-semibold w-32">Sale Price/Pc (₹)</th>
                      <th className="py-2.5 px-3 text-center font-semibold w-24">Pieces Sold</th>
                      <th className="py-2.5 px-3 text-right font-semibold w-36">Earned Amount (₹)</th>
                      <th className="py-2.5 px-2 text-center font-semibold w-12">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition">
                        {/* Item Name */}
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="e.g. Silver Payal"
                            value={item.itemName}
                            onChange={(e) => handleItemChange(idx, 'itemName', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-900 outline-none focus:ring-1 focus:ring-purple-500"
                          />
                        </td>

                        {/* Pieces Made */}
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            min="1"
                            required
                            value={item.pieces}
                            onChange={(e) => handleItemChange(idx, 'pieces', e.target.value)}
                            className="w-full text-center px-2 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-900 outline-none focus:ring-1 focus:ring-purple-500"
                          />
                        </td>

                        {/* Weight per Piece */}
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            step="any"
                            placeholder="e.g. 50"
                            value={item.weightPerPiece}
                            onChange={(e) => handleItemChange(idx, 'weightPerPiece', e.target.value)}
                            className="w-full text-right px-2 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-900 outline-none focus:ring-1 focus:ring-purple-500"
                          />
                        </td>

                        {/* Total Weight */}
                        <td className="py-2 px-3 text-right font-medium text-gray-700">
                          {parseFloat(item.totalWeight || 0).toFixed(2)} g
                        </td>

                        {/* Sale Price per Piece */}
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            step="any"
                            required
                            placeholder="₹ per piece"
                            value={item.salePricePerPiece}
                            onChange={(e) => handleItemChange(idx, 'salePricePerPiece', e.target.value)}
                            className="w-full text-right px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-900 outline-none focus:ring-1 focus:ring-purple-500"
                          />
                        </td>

                        {/* Pieces Sold */}
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            min="0"
                            max={item.pieces}
                            value={item.piecesSold !== undefined ? item.piecesSold : item.pieces}
                            onChange={(e) => handleItemChange(idx, 'piecesSold', e.target.value)}
                            className="w-full text-center px-2 py-1.5 border border-blue-200 bg-blue-50/50 rounded-lg text-xs font-semibold text-blue-900 outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </td>

                        {/* Total Earned Amount */}
                        <td className="py-2 px-3 text-right font-bold text-gray-900 text-sm">
                          ₹{parseFloat(item.revenueEarned || item.totalSaleAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Delete Row */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded-lg transition"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4 inline-block" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {/* Table Footer Totals */}
                  <tfoot className="bg-gray-50 border-t border-gray-200 font-bold text-gray-800">
                    <tr>
                      <td className="py-2.5 px-3 text-left">Total Produced:</td>
                      <td className="py-2.5 px-3 text-center text-purple-700">{liveTotalPieces} pcs</td>
                      <td className="py-2.5 px-3"></td>
                      <td className="py-2.5 px-3 text-right text-gray-700">{liveFinishedWeight.toFixed(2)} g</td>
                      <td className="py-2.5 px-3"></td>
                      <td className="py-2.5 px-3 text-center text-blue-700">All</td>
                      <td className="py-2.5 px-3 text-right text-base text-blue-700">
                        ₹{liveTotalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* STEP 3: LIVE COST REDUCTION & REMAINING PROFIT SUMMARY (THE CORE FORMULA) */}
            <div className="bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 shadow-xl border border-purple-800/40">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/10 pb-4 mb-6">
                <div>
                  <span className="text-xs font-bold text-purple-300 uppercase tracking-widest">
                    Live Real-Time Cost Reduction & Remaining Calculation
                  </span>
                  <h3 className="text-xl font-extrabold text-white mt-0.5">
                    Total Earned from Pieces Sold minus Raw Material Cost (Y)
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">Status:</span>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="bg-white/10 border border-white/20 text-white text-xs rounded-xl px-3 py-1.5 outline-none font-semibold"
                  >
                    <option value="in_production" className="text-gray-900">In Production</option>
                    <option value="partially_sold" className="text-gray-900">Partially Sold</option>
                    <option value="completed" className="text-gray-900">Completed</option>
                  </select>
                </div>
              </div>

              {/* Highlight Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {/* 1. Raw Material Cost (Y) */}
                <div className="bg-white/5 p-4 rounded-xl border border-red-500/30 backdrop-blur-sm">
                  <p className="text-xs text-red-300 font-semibold flex items-center justify-between">
                    <span>1. Raw Material Cost (Y)</span>
                    <span className="text-red-400">Deduction</span>
                  </p>
                  <p className="text-2xl font-black text-red-400 mt-1">
                    - ₹{rawMaterialCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    For {rawMaterialWeight || 0} {rawMaterialUnit} purchased
                  </p>
                </div>

                {/* 2. Total Earned from Pieces */}
                <div className="bg-white/5 p-4 rounded-xl border border-blue-500/30 backdrop-blur-sm">
                  <p className="text-xs text-blue-300 font-semibold flex items-center justify-between">
                    <span>2. Total Amount Earned</span>
                    <span className="text-blue-400">Revenue</span>
                  </p>
                  <p className="text-2xl font-black text-blue-300 mt-1">
                    + ₹{liveTotalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    From {liveTotalPieces} jewelry pieces sold
                  </p>
                </div>

                {/* 3. Net Remaining (Profit) */}
                <div className={`p-4 rounded-xl border backdrop-blur-sm ${isProfitable ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-amber-500/10 border-amber-500/50'}`}>
                  <p className={`text-xs font-semibold flex items-center justify-between ${isProfitable ? 'text-emerald-300' : 'text-amber-300'}`}>
                    <span>3. Net Remaining {isProfitable ? 'Profit' : 'Deficit'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 font-bold uppercase">
                      {isProfitable ? 'PROFIT' : 'BREAK-EVEN'}
                    </span>
                  </p>
                  <p className={`text-2xl font-black mt-1 ${isProfitable ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {isProfitable ? '+' : ''}₹{liveNetRemainingProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-gray-300 mt-1">
                    Profit Margin: <span className="font-bold">{liveProfitMargin.toFixed(2)}%</span>
                  </p>
                </div>

                {/* 4. Material Yield / Leftover Scrap */}
                <div className="bg-white/5 p-4 rounded-xl border border-purple-500/30 backdrop-blur-sm">
                  <p className="text-xs text-purple-300 font-semibold flex items-center justify-between">
                    <span>4. Material Balance (Scrap)</span>
                    <span className="text-purple-400">Yield</span>
                  </p>
                  <p className={`text-2xl font-black mt-1 ${liveRemainingMaterial >= 0 ? 'text-purple-300' : 'text-red-400'}`}>
                    {liveRemainingMaterial.toFixed(2)} g
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Finished: {liveFinishedWeight.toFixed(1)}g | Loss: {wastageWeight}g
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-gray-300 text-xs font-semibold rounded-xl transition"
                  >
                    <RefreshCw className="w-4 h-4 inline-block" /> Clear / Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const dummyBatch = {
                        ...formData,
                        batchNumber: formData.batchNumber || 'PREVIEW',
                        totalPieces: liveTotalPieces,
                        totalFinishedWeight: liveFinishedWeight,
                        remainingWeight: liveRemainingMaterial,
                        totalRevenue: liveTotalRevenue,
                        netRemainingProfit: liveNetRemainingProfit,
                        profitMargin: liveProfitMargin,
                        items
                      };
                      generateProductionBatchPDF(dummyBatch);
                    }}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow"
                  >
                    <span><FileText className="w-4 h-4 inline-block" /></span> Preview / Print PDF
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-xl transition transform active:scale-95 disabled:opacity-50 flex items-center gap-2"
                >
                  <span><Save className="w-4 h-4 inline-block" /></span>
                  <span>{loading ? 'Saving...' : editingBatchId ? 'Update Production Batch' : 'Save Production Batch'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: PRODUCTION BATCHES HISTORY */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
            {/* Search and Filters Bar */}
            <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 border-b border-gray-100 pb-4">
              <div className="relative flex-1 max-w-md">
                <span className="absolute left-3 top-2.5 text-gray-400 text-sm"><Search className="w-4 h-4 inline-block" /></span>
                <input
                  type="text"
                  placeholder="Search by batch #, title, or supplier..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-xl outline-none font-semibold text-gray-700 bg-gray-50"
                >
                  <option value="all">All Statuses</option>
                  <option value="in_production">In Production</option>
                  <option value="partially_sold">Partially Sold</option>
                  <option value="completed">Completed</option>
                </select>

                <button
                  onClick={() => {
                    resetForm();
                    setActiveTab('calculator');
                  }}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5"
                >
                  <span><Plus className="w-4 h-4 inline-block" /></span> New Batch
                </button>
              </div>
            </div>

            {/* Batches Table */}
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="min-w-full divide-y divide-gray-200 text-xs">
                <thead className="bg-gray-50 text-gray-700 font-semibold">
                  <tr>
                    <th className="py-3 px-3 text-left">Batch No. & Title</th>
                    <th className="py-3 px-3 text-left">Date</th>
                    <th className="py-3 px-3 text-left">Supplier</th>
                    <th className="py-3 px-3 text-right">Raw Material (X)</th>
                    <th className="py-3 px-3 text-right">Raw Cost (₹ Y)</th>
                    <th className="py-3 px-3 text-center">Pieces</th>
                    <th className="py-3 px-3 text-right">Total Earned</th>
                    <th className="py-3 px-3 text-right">Remaining Profit</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan="10" className="py-8 text-center text-gray-500">
                        Loading production batches...
                      </td>
                    </tr>
                  ) : filteredBatches.length > 0 ? (
                    filteredBatches.map((b) => {
                      const netProfit = parseFloat(b.netRemainingProfit || 0);
                      const isProfit = netProfit >= 0;
                      return (
                        <tr key={b.id} className="hover:bg-gray-50/70 transition">
                          <td className="py-3 px-3 font-semibold text-gray-900">
                            <span className="text-purple-700 block">{b.batchNumber}</span>
                            <span className="text-gray-500 font-normal text-[11px]">{b.batchName || '-'}</span>
                          </td>
                          <td className="py-3 px-3 text-gray-600 whitespace-nowrap">
                            {new Date(b.date).toLocaleDateString('en-GB')}
                          </td>
                          <td className="py-3 px-3 text-gray-700 font-medium">
                            {b.supplierName || 'In-house'}
                          </td>
                          <td className="py-3 px-3 text-right font-medium text-gray-900">
                            {parseFloat(b.rawMaterialWeight).toFixed(2)} {b.rawMaterialUnit}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-red-600">
                            ₹{parseFloat(b.rawMaterialCost).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-3 text-center font-bold text-gray-800">
                            {b.totalPieces} pcs
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-blue-600">
                            ₹{parseFloat(b.totalRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-3 text-right font-bold whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-lg text-xs ${isProfit ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-amber-100 text-amber-800 border border-amber-200'}`}>
                              {isProfit ? '+' : ''}₹{netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                              b.status === 'completed'
                                ? 'bg-green-50 text-green-700 border border-green-200'
                                : b.status === 'partially_sold'
                                ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {b.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => setSelectedBatch(b)}
                                className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4 inline-block" />
                              </button>
                              <button
                                onClick={() => handleEditBatch(b)}
                                className="p-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition"
                                title="Edit Batch"
                              >
                                <Pencil className="w-4 h-4 inline-block" />
                              </button>
                              <button
                                onClick={() => generateProductionBatchPDF(b)}
                                className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                                title="Download PDF"
                              >
                                <FileText className="w-4 h-4 inline-block" />
                              </button>
                              <button
                                onClick={() => handleDeleteBatch(b.id)}
                                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"
                                title="Delete Batch"
                              >
                                <Trash2 className="w-4 h-4 inline-block" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="10" className="py-8 text-center text-gray-500">
                        No production batches recorded yet. Use the Calculator tab to create your first batch!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedBatch && (
        <ProductionBatchDetailModal
          batch={selectedBatch}
          onClose={() => setSelectedBatch(null)}
          onEdit={(b) => handleEditBatch(b)}
        />
      )}
    </RegularDashboard>
  );
}

