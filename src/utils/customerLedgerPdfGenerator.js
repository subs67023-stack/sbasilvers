import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { addUnifiedPdfHeader } from './pdfHeader';
import { formatDate } from './dateUtils';

export const generateWholesaleCustomerLedgerPDF = (transactions = [], customer = {}) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    let yPos = addUnifiedPdfHeader(
      doc,
      'WHOLESALE CUSTOMER LEDGER',
      `Customer: ${customer.name || 'N/A'}${customer.phone ? ` (${customer.phone})` : ''} | Generated: ${formatDate(new Date())}`
    );

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `Current Labor Balance: Rs. ${parseFloat(customer.balanceLabor || 0).toFixed(2)}   |   Current Silver Balance: ${Math.round(parseFloat(customer.balanceSilver || 0))} g`,
      12,
      yPos
    );
    yPos += 5;

    const rows = transactions.map((txn) => {
      const sWeight = parseFloat(txn.silverWeight || 0);
      const sDebit = sWeight > 0 ? Math.round(sWeight).toString() : '-';
      const sCredit = sWeight < 0 ? Math.round(Math.abs(sWeight)).toString() : '-';
      const amt = parseFloat(txn.amount || 0);
      const aDebit = amt > 0 ? amt.toFixed(2) : '-';
      const aCredit = amt < 0 ? Math.abs(amt).toFixed(2) : '-';

      const details = [
        (txn.type || '').replace('_', ' ').toUpperCase(),
        txn.sale?.voucherNumber ? `#${txn.sale.voucherNumber}` : '',
        txn.notes || ''
      ].filter(Boolean).join(' - ');

      return [
        formatDate(txn.transactionDate),
        details,
        sDebit,
        sCredit,
        `${Math.round(parseFloat(txn.balanceSilverAfter || 0))} g`,
        aDebit,
        aCredit,
        `Rs. ${parseFloat(txn.balanceLaborAfter || 0).toFixed(2)}`
      ];
    });

    autoTable(doc, {
      startY: yPos,
      margin: { left: 10, right: 10 },
      head: [['Date', 'Particulars', 'Silver Dr', 'Silver Cr', 'Silver Bal', 'Amt Dr', 'Amt Cr', 'Amt Bal']],
      body: rows.length > 0 ? rows : [['-', 'No transactions found', '-', '-', '-', '-', '-', '-']],
      theme: 'grid',
      headStyles: { fillColor: [88, 28, 135], textColor: 255, fontSize: 7.5, fontStyle: 'bold' },
      styles: { fontSize: 7.5, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 20 },
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right', fontStyle: 'bold' },
        5: { halign: 'right' },
        6: { halign: 'right' },
        7: { halign: 'right', fontStyle: 'bold' }
      }
    });

    doc.save(`Wholesale_Ledger_${(customer.name || 'Customer').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    return true;
  } catch (error) {
    console.error('Error generating Wholesale Customer Ledger PDF:', error);
    alert('Failed to generate Ledger PDF: ' + error.message);
    return false;
  }
};

export const generateProductCustomerLedgerPDF = (transactions = [], customer = {}) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    let yPos = addUnifiedPdfHeader(
      doc,
      'PRODUCT CUSTOMER LEDGER',
      `Customer: ${customer.name || 'N/A'}${customer.phone ? ` (${customer.phone})` : ''} | Generated: ${formatDate(new Date())}`
    );

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `Current Labor Balance: Rs. ${parseFloat(customer.balanceLabor || 0).toFixed(2)}   |   Current Silver Balance: ${parseFloat(customer.balanceSilver || 0).toFixed(3)} g`,
      12,
      yPos
    );
    yPos += 5;

    const rows = transactions.map((txn) => {
      const sWeight = parseFloat(txn.silverWeight || 0);
      const sCredit = sWeight > 0 ? sWeight.toFixed(3) : '-';
      const sDebit = sWeight < 0 ? Math.abs(sWeight).toFixed(3) : '-';
      const amt = parseFloat(txn.amount || 0);
      const aCredit = amt > 0 ? amt.toFixed(2) : '-';
      const aDebit = amt < 0 ? Math.abs(amt).toFixed(2) : '-';

      const details = [
        (txn.type || '').replace('_', ' ').toUpperCase(),
        txn.pieces > 0 ? `${txn.pieces} pcs` : '',
        txn.sale?.voucherNumber ? `#${txn.sale.voucherNumber}` : '',
        txn.notes || ''
      ].filter(Boolean).join(' - ');

      return [
        formatDate(txn.transactionDate),
        details,
        sDebit,
        sCredit,
        `${parseFloat(txn.balanceSilverAfter || 0).toFixed(3)} g`,
        aDebit,
        aCredit,
        `Rs. ${parseFloat(txn.balanceLaborAfter || 0).toFixed(2)}`
      ];
    });

    autoTable(doc, {
      startY: yPos,
      margin: { left: 10, right: 10 },
      head: [['Date', 'Particulars', 'Silver Dr', 'Silver Cr', 'Silver Bal', 'Amt Dr', 'Amt Cr', 'Amt Bal']],
      body: rows.length > 0 ? rows : [['-', 'No transactions found', '-', '-', '-', '-', '-', '-']],
      theme: 'grid',
      headStyles: { fillColor: [67, 56, 202], textColor: 255, fontSize: 7.5, fontStyle: 'bold' },
      styles: { fontSize: 7.5, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 20 },
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right', fontStyle: 'bold' },
        5: { halign: 'right' },
        6: { halign: 'right' },
        7: { halign: 'right', fontStyle: 'bold' }
      }
    });

    doc.save(`Product_Ledger_${(customer.name || 'Customer').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    return true;
  } catch (error) {
    console.error('Error generating Product Customer Ledger PDF:', error);
    alert('Failed to generate Ledger PDF: ' + error.message);
    return false;
  }
};

export const generateProducerStockLedgerPDF = (producer = {}, products = []) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    let yPos = addUnifiedPdfHeader(
      doc,
      'WHOLESALE PRODUCTS LEDGER',
      `Producer: ${producer.name || 'All'}${producer.phone ? ` (${producer.phone})` : ''} | Generated: ${formatDate(new Date())}`
    );

    let totalPcs = 0;
    let totalGross = 0;
    let totalStone = 0;
    let totalNet = 0;
    let totalFine = 0;

    const rows = products.map((p, idx) => {
      const pcs = parseInt(p.pieces || 0, 10);
      const gross = parseFloat(p.grossWeight || 0);
      const stone = parseFloat(p.stoneWeight || 0);
      const net = parseFloat(p.netWeight || 0);
      const touch = parseFloat(p.touch || 0);
      const fine = (net * touch) / 100;

      totalPcs += pcs;
      totalGross += gross;
      totalStone += stone;
      totalNet += net;
      totalFine += fine;

      return [
        String(idx + 1),
        p.name || '-',
        p.category || '-',
        String(pcs),
        gross.toFixed(3),
        stone.toFixed(3),
        net.toFixed(3),
        `${touch.toFixed(2)}%`,
        fine.toFixed(3)
      ];
    });

    autoTable(doc, {
      startY: yPos,
      margin: { left: 10, right: 10 },
      head: [['#', 'Product Name', 'Category', 'Pcs', 'Gross Wt', 'Stone Wt', 'Net Wt', 'Touch', 'Fine Silver']],
      body: rows.length > 0 ? rows : [['-', 'No stock items found', '-', '-', '-', '-', '-', '-', '-']],
      foot: [[
        '', 'TOTAL', '', String(totalPcs),
        totalGross.toFixed(3),
        totalStone.toFixed(3),
        totalNet.toFixed(3),
        '',
        `${totalFine.toFixed(3)} g`
      ]],
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 7.5, fontStyle: 'bold' },
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 7.5, fontStyle: 'bold' },
      styles: { fontSize: 7.5, cellPadding: 2 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 9 },
        3: { halign: 'center' },
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'right' },
        7: { halign: 'right' },
        8: { halign: 'right', fontStyle: 'bold' }
      }
    });

    doc.save(`Wholesale_Products_Ledger_${(producer.name || 'Stock').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    return true;
  } catch (error) {
    console.error('Error generating Producer Stock Ledger PDF:', error);
    alert('Failed to generate Wholesale Products Ledger PDF: ' + error.message);
    return false;
  }
};
