import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import WholesaleDashboard from './WholesaleDashboard';
import { BarChart3, FileText } from 'lucide-react';

const BullenLedger = () => {
  const { bullenName } = useParams();
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLedger();
  }, [bullenName]);

  const fetchLedger = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/wholesale-bullen/ledger/${encodeURIComponent(bullenName)}`);
      setEntries(response.data.data || []);
    } catch (error) {
      console.error('Error fetching ledger:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    const dataToExport = entries.map(entry => {
      const saleTypeDisplay = entry.saleType === 'kach_to_kach' 
        ? 'Kachi to Kachi' 
        : (entry.saleType === 'gut' ? 'Gut' : 'Kach');

      const base = {
        'Date': new Date(entry.date).toLocaleDateString(),
        'Transaction Type': entry.transactionType === 'sale' ? 'Sale' : entry.transactionType === 'purchase' ? 'Purchase' : 'Badal',
        'Sale Type': saleTypeDisplay
      };

      if (entry.transactionType === 'badal') {
        const badalDisplay = entry.badal 
          ? `${parseFloat(entry.badal)} ${entry.badalUnit === 'rs' ? '₹' : 'g'}` 
          : '-';

        if (entry.saleType === 'gut') {
          return {
            ...base,
            'From No': entry.formNo || '-',
            'Weight (g)': entry.weight ? parseFloat(entry.weight).toFixed(3) : '-',
            'Badal': badalDisplay,
            'Total Weight (g)': entry.totalWeight ? parseFloat(entry.totalWeight).toFixed(3) : (entry.weight && entry.badal ? (parseFloat(entry.weight) + parseFloat(entry.badal)).toFixed(3) : '-'),
            'Raw Silver (g)': entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-',
            'Touch': entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
            'Total Silver (g)': entry.totalSilver ? parseFloat(entry.totalSilver).toFixed(3) : '-',
            'Description': entry.description || '-'
          };
        } else if (entry.saleType === 'kach_to_kach') {
          return {
            ...base,
            'Give From No': entry.formNo || '-',
            'Give Raw Silver (g)': entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-',
            'Give Touch (%)': entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
            'Give Fine Weight (g)': entry.weight ? parseFloat(entry.weight).toFixed(3) : (entry.fine ? parseFloat(entry.fine).toFixed(3) : '-'),
            'Badal': badalDisplay,
            'Taken From No': entry.takenFormNo || '-',
            'Taken Silver Wt (g)': entry.takenSilverWeight ? parseFloat(entry.takenSilverWeight).toFixed(3) : '-',
            'Taken Touch (%)': entry.takenTouch ? parseFloat(entry.takenTouch).toFixed(2) : '-',
            'Taken Total (g)': entry.takenTotal ? parseFloat(entry.takenTotal).toFixed(3) : '-',
            'Description': entry.description || '-'
          };
        } else {
          return {
            ...base,
            'From No': entry.formNo || '-',
            'Raw Silver (g)': entry.weight ? parseFloat(entry.weight).toFixed(3) : (entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-'),
            'Touch': entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
            'Fine (g)': entry.fine ? parseFloat(entry.fine).toFixed(3) : '-',
            'Badal': badalDisplay,
            'Gut Return (g)': entry.gutReturn ? parseFloat(entry.gutReturn).toFixed(3) : '-',
            'Description': entry.description || '-'
          };
        }
      } else {
        return {
          ...base,
          'From No': entry.formNo || '-',
          'Weight (g)': parseFloat(entry.weight).toFixed(3),
          'Touch': entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
          'Fine (g)': entry.fine ? parseFloat(entry.fine).toFixed(3) : '-',
          'Bhav': parseFloat(entry.bhav).toFixed(2),
          'Total Amount': parseFloat(entry.totalAmount).toFixed(2),
          'Description': entry.description || '-'
        };
      }
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Wholesale Bullen Ledger');
    XLSX.writeFile(workbook, `Wholesale_${bullenName}_Ledger_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 14;

    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('SBA SILVERS', pageWidth / 2, y, { align: 'center' });
    y += 7;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Wholesale Bullen Ledger: ${bullenName} | Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, y, { align: 'center' });
    y += 6;

    const head = [['Date', 'Type', 'From No', 'Weight (g)', 'Total Wt', 'Touch', 'Fine (g)', 'Bhav', 'Badal', 'Raw Silver', 'Total Silver', 'Gut Return', 'Total Amount', 'Taken Info', 'Description']];

    const body = entries.map(entry => {
      const badalDisplay = entry.badal 
        ? `${parseFloat(entry.badal)} ${entry.badalUnit === 'rs' ? '₹' : 'g'}` 
        : '-';

      let takenInfo = '-';
      if (entry.saleType === 'kach_to_kach') {
        takenInfo = `From #${entry.takenFormNo || '-'}: ${entry.takenSilverWeight ? parseFloat(entry.takenSilverWeight).toFixed(3) : '0'}g @ ${entry.takenTouch || 0}% = ${entry.takenTotal ? parseFloat(entry.takenTotal).toFixed(3) : '0'}g`;
      }

      return [
        new Date(entry.date).toLocaleDateString(),
        getTransactionLabel(entry),
        entry.formNo || '-',
        entry.weight ? parseFloat(entry.weight).toFixed(3) : '-',
        entry.totalWeight ? parseFloat(entry.totalWeight).toFixed(3) : (entry.transactionType === 'badal' && entry.saleType === 'gut' && entry.weight && entry.badal ? (parseFloat(entry.weight) + parseFloat(entry.badal)).toFixed(3) : '-'),
        entry.touch ? parseFloat(entry.touch).toFixed(2) : '-',
        entry.fine ? parseFloat(entry.fine).toFixed(3) : '-',
        entry.bhav ? `Rs.${parseFloat(entry.bhav).toFixed(2)}` : '-',
        badalDisplay,
        entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-',
        entry.totalSilver ? parseFloat(entry.totalSilver).toFixed(3) : '-',
        entry.gutReturn ? parseFloat(entry.gutReturn).toFixed(3) : '-',
        entry.totalAmount ? `Rs.${parseFloat(entry.totalAmount).toFixed(2)}` : '-',
        takenInfo,
        entry.description || '-'
      ];
    });

    autoTable(doc, {
      startY: y,
      head: head,
      body: body,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.5,
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [30, 41, 59]
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      margin: { left: 8, right: 8 }
    });

    doc.save(`SBA_Wholesale_${bullenName}_Ledger_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const getTransactionLabel = (entry) => {
    if (entry.saleType === 'kach_to_kach') {
      return 'Kachi to Kachi Badal';
    }
    const saleTypeLabel = entry.saleType === 'gut' ? 'Gut' : 'Kachi';
    if (entry.transactionType === 'sale') {
      return `${saleTypeLabel} Sale`;
    }
    if (entry.transactionType === 'purchase') {
      return `${saleTypeLabel} Purchase`;
    }
    if (entry.transactionType === 'badal') {
      return `${saleTypeLabel} Badal`;
    }
    return '';
  };

  const getTransactionColor = (entry) => {
    if (entry.transactionType === 'sale') {
      return entry.saleType === 'gut' 
        ? 'bg-green-100 text-green-800'
        : 'bg-emerald-100 text-emerald-800';
    }
    if (entry.transactionType === 'purchase') {
      return entry.saleType === 'gut'
        ? 'bg-blue-100 text-blue-800'
        : 'bg-indigo-100 text-indigo-800';
    }
    if (entry.transactionType === 'badal') {
      if (entry.saleType === 'kach_to_kach') {
        return 'bg-pink-100 text-pink-800';
      }
      return entry.saleType === 'gut'
        ? 'bg-purple-100 text-purple-800'
        : 'bg-violet-100 text-violet-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <WholesaleDashboard>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <button
              onClick={() => navigate('/wholesale-billing/bullen-list')}
              className="text-purple-600 hover:text-purple-800 mb-2 flex items-center gap-1"
            >
              ← Back to Bullen List
            </button>
            <h2 className="text-2xl font-bold">Ledger: {bullenName}</h2>
            <p className="text-gray-600">All transactions for this bullen</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportToExcel}
              className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 text-sm font-medium"
            >
              <BarChart3 className="w-4 h-4 inline-block" /> Export to Excel
            </button>
            <button
              onClick={exportToPDF}
              className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 text-sm font-medium"
            >
              <FileText className="w-4 h-4 inline-block" /> Export to PDF
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-8">Loading...</p>
        ) : entries.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No transactions found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2 text-left">Date</th>
                  <th className="border p-2 text-left">Type</th>
                  <th className="border p-2 text-left">From No</th>
                  <th className="border p-2 text-right">Weight (g)</th>
                  <th className="border p-2 text-right">Total Wt (g)</th>
                  <th className="border p-2 text-right">Touch</th>
                  <th className="border p-2 text-right">Fine (g)</th>
                  <th className="border p-2 text-right">Bhav</th>
                  <th className="border p-2 text-right">Badal</th>
                  <th className="border p-2 text-right">Raw Silver (g)</th>
                  <th className="border p-2 text-right">Total Silver (g)</th>
                  <th className="border p-2 text-right">Gut Return (g)</th>
                  <th className="border p-2 text-right">Total Amount</th>
                  <th className="border p-2 text-left">Taken Info</th>
                  <th className="border p-2 text-left">Description</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="border p-2 whitespace-nowrap">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="border p-2 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getTransactionColor(entry)}`}>
                        {getTransactionLabel(entry)}
                      </span>
                    </td>
                    <td className="border p-2">{entry.formNo || '-'}</td>
                    <td className="border p-2 text-right">{entry.weight ? parseFloat(entry.weight).toFixed(3) : '-'}</td>
                    <td className="border p-2 text-right font-medium text-teal-700">
                      {entry.totalWeight ? parseFloat(entry.totalWeight).toFixed(3) : (entry.transactionType === 'badal' && entry.saleType === 'gut' && entry.weight && entry.badal ? (parseFloat(entry.weight) + parseFloat(entry.badal)).toFixed(3) : '-')}
                    </td>
                    <td className="border p-2 text-right">{entry.touch ? parseFloat(entry.touch).toFixed(2) : '-'}</td>
                    <td className="border p-2 text-right">{entry.fine ? parseFloat(entry.fine).toFixed(3) : '-'}</td>
                    <td className="border p-2 text-right">{entry.bhav ? `₹${parseFloat(entry.bhav).toFixed(2)}` : '-'}</td>
                    <td className="border p-2 text-right font-medium">
                      {entry.badal ? `${parseFloat(entry.badal)} ${entry.badalUnit === 'rs' ? '₹' : 'g'}` : '-'}
                    </td>
                    <td className="border p-2 text-right">{entry.rawSilver ? parseFloat(entry.rawSilver).toFixed(3) : '-'}</td>
                    <td className="border p-2 text-right font-semibold">{entry.totalSilver ? parseFloat(entry.totalSilver).toFixed(3) : '-'}</td>
                    <td className="border p-2 text-right">{entry.gutReturn ? parseFloat(entry.gutReturn).toFixed(3) : '-'}</td>
                    <td className="border p-2 text-right font-semibold">{entry.totalAmount ? `₹${parseFloat(entry.totalAmount).toFixed(2)}` : '-'}</td>
                    <td className="border p-2 text-xs">
                      {entry.saleType === 'kach_to_kach' && (entry.takenFormNo || entry.takenSilverWeight) ? (
                        <span className="text-indigo-700 font-medium">
                          #{entry.takenFormNo || '-'}: {entry.takenSilverWeight ? parseFloat(entry.takenSilverWeight).toFixed(3) : '0'}g @ {entry.takenTouch || 0}% = {entry.takenTotal ? parseFloat(entry.takenTotal).toFixed(3) : '0'}g
                        </span>
                      ) : '-'}
                    </td>
                    <td className="border p-2">{entry.description || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </WholesaleDashboard>
  );
};

export default BullenLedger;
