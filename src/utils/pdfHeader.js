/**
 * Draws the unified SBA SILVERS PDF header across all jsPDF reports and invoices.
 * Includes the /SBA2.jpg logo, || Shree Dhuluba Prasan ||, SBA SILVERS, and report title.
 * @param {jsPDF} doc
 * @param {string} title - Main document title (e.g., 'INVOICE', 'REGULAR CASH REPORT')
 * @param {string} [subtitle] - Optional subtitle line
 * @param {object} [options] - Optional { startY, titleColor }
 * @returns {number} next yPos below header
 */
export const addUnifiedPdfHeader = (doc, title, subtitle = '', options = {}) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const isCompact = pageWidth < 160; // e.g., A5 portrait
  const margin = isCompact ? 8 : 12;
  const yPos = options.startY ?? (isCompact ? 6 : 7);
  const logoW = isCompact ? 16 : 20;
  const logoH = isCompact ? 12 : 13;

  try {
    doc.addImage('/SBA2.jpg', 'JPEG', margin, yPos, logoW, logoH);
  } catch {
    // Ignore missing logo in non-browser/fallback contexts
  }

  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(isCompact ? 8 : 8.5);
  doc.text('|| Shree Dhuluba Prasan ||', pageWidth / 2, yPos + 3.5, { align: 'center' });

  doc.setFontSize(isCompact ? 11 : 12);
  doc.setTextColor(17, 24, 39);
  doc.text('SBA SILVERS', pageWidth / 2, yPos + 8, { align: 'center' });

  if (title) {
    const color = options.titleColor || [55, 65, 81];
    doc.setFontSize(isCompact ? 9 : 10.5);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(title, pageWidth / 2, yPos + 12.5, { align: 'center' });
  }

  let nextY = yPos + (title ? 15 : 11);

  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(isCompact ? 7 : 8);
    doc.setTextColor(100, 116, 139);
    doc.text(subtitle, pageWidth / 2, nextY + 1, { align: 'center' });
    nextY += 4.5;
  }

  doc.setDrawColor(210, 215, 220);
  doc.line(margin, nextY, pageWidth - margin, nextY);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');

  return nextY + 4;
};
