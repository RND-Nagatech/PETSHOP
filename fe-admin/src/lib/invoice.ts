import { jsPDF } from 'jspdf';

function formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}

export async function generateBookingInvoicePDF(booking: any, cashier = '') {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const width = doc.internal.pageSize.getWidth();
    const margin = 36;

    const invoiceDate = booking.payments?.[0]?.paidAt ? new Date(booking.payments[0].paidAt) : new Date(booking.bookingAt);
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const invoiceNumber = `INV-${y}${m}${d}-${String(booking.id).slice(-4)}`;

    // Header
    doc.setFillColor('#ffffff');
    doc.setFontSize(20);
    doc.setTextColor('#6d4cff');
    doc.text('PawCare', margin, 60);
    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text('Petshop & Grooming Studio', margin, 76);

    // Invoice title and number (right)
    doc.setFontSize(22);
    doc.setTextColor('#6d4cff');
    doc.text('INVOICE', width - margin - 20, 60, { align: 'right' });
    doc.setFontSize(11);
    doc.setTextColor('#333');
    doc.text(invoiceNumber, width - margin - 20, 78, { align: 'right' });

    // Top meta (date, cashier, outlet) in three columns
    const topY = 110;
    const colWidth = (width - margin * 2) / 3;
    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text('Tanggal Invoice', margin, topY);
    doc.setFontSize(11);
    doc.setTextColor('#333');
    doc.text(new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(invoiceDate), margin, topY + 16);

    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text('Kasir', margin + colWidth, topY);
    doc.setFontSize(11);
    doc.setTextColor('#333');
    doc.text(cashier || '-', margin + colWidth, topY + 16);

    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text('Outlet', margin + colWidth * 2, topY);
    doc.setFontSize(11);
    doc.setTextColor('#333');
    doc.text('PawCare Central', margin + colWidth * 2, topY + 16);

    // Customer & Pet boxes
    const boxY = topY + 48;
    const boxH = 76;
    // Customer
    doc.setDrawColor('#eee7ff');
    doc.setFillColor('#faf8ff');
    const boxW = (width - margin * 2 - 12) / 2;
    doc.roundedRect(margin, boxY, boxW, boxH, 8, 8, 'FD');
    doc.setFontSize(9);
    doc.setTextColor('#6d4cff');
    doc.text('DATA CUSTOMER', margin + 12, boxY + 18);
    doc.setTextColor('#111827');
    doc.setFontSize(10);
    doc.text(`Nama : ${booking.ownerName || '-'}`, margin + 12, boxY + 36);
    doc.text(`No. HP : ${booking.ownerPhone || '-'}`, margin + 12, boxY + 54);

    // Pet
    const petBoxX = margin + boxW + 12;
    doc.setDrawColor('#eee7ff');
    doc.setFillColor('#faf8ff');
    doc.roundedRect(petBoxX, boxY, boxW, boxH, 8, 8, 'FD');
    doc.setFontSize(9);
    doc.setTextColor('#6d4cff');
    doc.text('DATA HEWAN', petBoxX + 12, boxY + 18);
    doc.setFontSize(10);
    doc.setTextColor('#111827');
    doc.text(`Nama Hewan : ${booking.petName || '-'}`, petBoxX + 12, boxY + 36);
    doc.text(`Jenis : ${booking.petType || '-'}`, petBoxX + 12, boxY + 54);

    // Service table header
    const tableY = boxY + boxH + 26;

    doc.setFontSize(12);
    doc.setTextColor('#6d4cff');
    doc.text('DETAIL LAYANAN GROOMING', margin, tableY);

    const cols = [margin, margin + 30, margin + 200, width - margin - 140, width - margin];
    const headerY = tableY + 18;
    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text('No.', cols[0] + 6, headerY);
    doc.text('Layanan', cols[1] + 6, headerY);
    doc.text('Harga', cols[2] + 6, headerY, { align: 'right' });
    doc.text('Qty', cols[3] - 30, headerY, { align: 'right' });
    doc.text('Total', cols[4] - 6, headerY, { align: 'right' });

    // Single item (booking.service)
    const itemY = headerY + 18;
    doc.setFontSize(11);
    doc.setTextColor('#111827');
    doc.text('1', cols[0] + 6, itemY);
    doc.text(booking.service || '-', cols[1] + 6, itemY);
    doc.text(formatCurrency(booking.price || 0), cols[2] + 6, itemY, { align: 'right' });
    doc.text('1', cols[3] - 30, itemY, { align: 'right' });
    doc.text(formatCurrency(booking.price || 0), cols[4] - 6, itemY, { align: 'right' });

    // Totals box
    const totalsY = itemY + 36;
    const subtotal = booking.price || 0;
    const discounts = 0;
    const total = subtotal - discounts;

    doc.setFontSize(11);
    doc.setTextColor('#6b7280');
    doc.text('Ringkasan Pembayaran', margin, totalsY);
    doc.setTextColor('#333');
    doc.text('Subtotal', width - margin - 140, totalsY + 18, { align: 'right' });
    doc.text(formatCurrency(subtotal), width - margin - 20, totalsY + 18, { align: 'right' });
    if (discounts > 0) {
        doc.text('Diskon', width - margin - 160, totalsY + 36);
        doc.text(formatCurrency(-discounts), width - margin - 20, totalsY + 36, { align: 'right' });
    }
    doc.setFontSize(14);
    doc.setTextColor('#111827');
    doc.text('TOTAL PEMBAYARAN', width - margin - 140, totalsY + 60, { align: 'right' });
    doc.text(formatCurrency(total), width - margin - 20, totalsY + 60, { align: 'right' });

    // Payment status and method
    const paid = booking.paymentStatus === 'Lunas';
    const paymentMethod = booking.payments?.[booking.payments.length - 1]?.method ?? '-';
    const paidAt = booking.payments?.[booking.payments.length - 1]?.paidAt
        ? new Date(booking.payments[booking.payments.length - 1].paidAt)
        : null;

    // Payment status badge (left)
    const badgeX = margin;
    const badgeY = totalsY + 90;
    const badgeW = 160;
    const badgeH = 44;
    if (paid) {
        doc.setFillColor('#e6fff0');
        doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 8, 8, 'F');
        doc.setFontSize(12);
        doc.setTextColor('#0f9d58');
        doc.text('LUNAS', badgeX + badgeW / 2, badgeY + badgeH / 2 + 4, { align: 'center' });
    } else {
        doc.setFillColor('#fff8e6');
        doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 8, 8, 'F');
        doc.setFontSize(11);
        doc.setTextColor('#d98b00');
        doc.text('BELUM LUNAS', badgeX + 12, badgeY + badgeH / 2 + 4);
    }

    doc.setFontSize(10);
    doc.setTextColor('#6b7280');
    doc.text(`Metode Pembayaran: ${paymentMethod}`, margin, badgeY + badgeH + 18);
    if (paidAt) {
        doc.text(`Tanggal Pembayaran: ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(paidAt)} ${paidAt.getHours()}:${String(paidAt.getMinutes()).padStart(2, '0')} WIB`, margin, badgeY + badgeH + 34);
    }

    const filename = `invoice-${invoiceNumber}.pdf`;
    doc.save(filename);
}

export default generateBookingInvoicePDF;
