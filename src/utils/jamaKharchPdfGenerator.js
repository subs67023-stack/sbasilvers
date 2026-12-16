import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { addUnifiedPdfHeader } from './pdfHeader';
import { formatDate } from './dateUtils';

export const generateJamaKharchCashPDF = (transactions = [], title = 'CASH JAMA / KHARCH REPORT', fileName = 'cash-report.pdf') => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const yPos = addUnifiedPdfHeader(doc, title, `Generated on: ${formatDate(new Date())}`);

    let balance = 0;
    let totalJama = 0;
    let totalKharch = 0;

    // Sort oldest -> newest for accurate running balance
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));

    const rows = sorted.map((t, idx) => {
      const val = parseFloat(t.amount || 0);
      const isJama = t.type === 'JAMA';
      if (isJama) {
        balance += val;
        totalJama += val;
      } else {
        balance -= val;
        totalKharch += val;
      }
      return [
        String(idx + 1),
        formatDate(t.date),
        t.name || '-',
        t.description || '-',
        isJama ? `Rs. ${val.toFixed(2)}` : '-',
        !isJama ? `Rs. ${val.toFixed(2)}` : '-',
        `Rs. ${balance.toFixed(2)}`
      ];
    });

    autoTable(doc, {
      startY: yPos,
      margin: { left: 12, right: 12 },
      head: [['#', 'Date', 'Name', 'Description', 'Jama (Credit)', 'Kharch (Debit)', 'Balance']],
      body: rows.length > 0 ? rows : [['-', '-', 'No transactions found', '-', '-', '-', '-']],
      foot: [[
        '', '', 'TOTAL', '',
        `Rs. ${totalJama.toFixed(2)}`,
        `Rs. ${totalKharch.toFixed(2)}`,
        `Rs. ${balance.toFixed(2)}`
      ]],
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2.5 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        1: { halign: 'center', cellWidth: 24 },
        4: { halign: 'right', textColor: [22, 163, 74] },
        5: { halign: 'right', textColor: [220, 38, 38] },
        6: { halign: 'right', fontStyle: 'bold' }
      }
    });

    doc.save(fileName);
    return true;
  } catch (error) {
    console.error('Error generating Cash Jama/Kharch PDF:', error);
    alert('Failed to generate PDF: ' + error.message);
    return false;
  }
};

export const generateJamaKharchSilverPDF = (transactions = [], title = 'SILVER JAMA / KHARCH REPORT', fileName = 'silver-report.pdf') => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const yPos = addUnifiedPdfHeader(doc, title, `Generated on: ${formatDate(new Date())}`);

    let balance = 0;
    let totalJama = 0;
    let totalKharch = 0;

    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));

    const rows = sorted.map((t, idx) => {
      const fine = parseFloat(t.totalSilver || t.silverWeight || 0);
      const isJama = t.type === 'JAMA';
      if (isJama) {
        balance += fine;
        totalJama += fine;
      } else {
        balance -= fine;
        totalKharch += fine;
      }
      return [
        String(idx + 1),
        formatDate(t.date),
        t.name || '-',
        t.silverType === 'raw' ? 'Raw' : 'Fine',
        t.grossWeight ? `${parseFloat(t.grossWeight).toFixed(3)} g` : '-',
        t.touch ? `${parseFloat(t.touch).toFixed(2)}%` : '-',
        isJama ? `${fine.toFixed(3)} g` : '-',
        !isJama ? `${fine.toFixed(3)} g` : '-',
        `${balance.toFixed(3)} g`
      ];
    });

    autoTable(doc, {
      startY: yPos,
      margin: { left: 10, right: 10 },
      head: [['#', 'Date', 'Name', 'Type', 'Gross Wt', 'Touch', 'Jama (g)', 'Kharch (g)', 'Balance (g)']],
      body: rows.length > 0 ? rows : [['-', '-', 'No transactions found', '-', '-', '-', '-', '-', '-']],
      foot: [[
        '', '', 'TOTAL', '', '', '',
        `${totalJama.toFixed(3)} g`,
        `${totalKharch.toFixed(3)} g`,
        `${balance.toFixed(3)} g`
      ]],
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 7.5, fontStyle: 'bold' },
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 7.5, fontStyle: 'bold' },
      styles: { fontSize: 7.5, cellPadding: 2 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 9 },
        1: { halign: 'center', cellWidth: 22 },
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'right', textColor: [22, 163, 74] },
        7: { halign: 'right', textColor: [220, 38, 38] },
        8: { halign: 'right', fontStyle: 'bold' }
      }
    });

    doc.save(fileName);
    return true;
  } catch (error) {
    console.error('Error generating Silver Jama/Kharch PDF:', error);
    alert('Failed to generate PDF: ' + error.message);
    return false;
  }
};
