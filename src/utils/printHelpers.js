import dayjs from 'dayjs';

/**
 * Generates an HTML string optimized for 80mm thermal printers.
 */
export const generateThermalReceipt = ({
    hospitalName = 'Hospital DZ',
    title = 'RECEIPT',
    patientName,
    patientId,
    roomNumber,
    doctorName,
    items = [],
    summary = {},
    type = 'bill', // 'bill', 'advance', 'refund', 'opd'
}) => {
    const divider = '<div style="border-top: 1px dashed #000; margin: 8px 0;"></div>';

    const itemsHtml = items.map(item => `
        <div style="display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 2px;">
            <span>${item.name || item.type}</span>
            <span>${item.total || item.amount}</span>
        </div>
        ${item.quantity ? `<div style="font-size: 12px; color: #333; margin-bottom: 4px;">&nbsp;&nbsp;${item.quantity} x ${item.unitPrice}</div>` : ''}
    `).join('');

    const summaryHtml = `
        <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 5px;">
            <span>TOTAL:</span>
            <span>Rs. ${summary.billed || summary.amount || 0}</span>
        </div>
        ${summary.discount ? `<div style="display: flex; justify-content: space-between;"><span>Discount:</span><span>- Rs. ${summary.discount}</span></div>` : ''}
        ${summary.paid || summary.advance ? `<div style="display: flex; justify-content: space-between;"><span>Paid/Adv:</span><span>- Rs. ${(summary.paid || 0) + (summary.advance || 0)}</span></div>` : ''}
        ${summary.refunds ? `<div style="display: flex; justify-content: space-between;"><span>Refunds:</span><span>+ Rs. ${summary.refunds}</span></div>` : ''}
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px; margin-top: 8px; border-top: 1px solid #000; padding-top: 5px;">
            <span>NET DUE:</span>
            <span>Rs. ${summary.net || 0}</span>
        </div>
    `;

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                @page { margin: 0; }
                body { 
                    font-family: 'Courier New', Courier, monospace; 
                    width: 300px; /* Approx 80mm */
                    margin: 0;
                    padding: 10px;
                    color: #000;
                    background: #fff;
                }
                .header { text-align: center; margin-bottom: 10px; }
                .hospital-name { font-size: 20px; font-weight: bold; }
                .title { font-size: 16px; text-decoration: underline; margin-top: 5px; }
                .info { font-size: 14px; line-height: 1.4; }
                .footer { text-align: center; margin-top: 20px; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="hospital-name">${hospitalName}</div>
                <div class="title">${title.toUpperCase()}</div>
            </div>
            
            <div class="info">
                <div>Date: ${dayjs().format('DD/MM/YYYY HH:mm')}</div>
                <div>Patient: ${patientName}</div>
                <div>ID: ${patientId || 'N/A'}</div>
                ${roomNumber ? `<div>Room: ${roomNumber}</div>` : ''}
                ${doctorName ? `<div>Doctor: ${doctorName}</div>` : ''}
            </div>
            
            ${divider}
            
            <div style="font-weight: bold; margin-bottom: 5px;">DESCRIPTION <span style="float: right;">AMOUNT</span></div>
            ${itemsHtml}
            
            ${divider}
            
            ${summaryHtml}
            
            <div class="footer">
                <div>Thank you for choosing ${hospitalName}</div>
                <div>*** COMPUTER GENERATED RECEIPT ***</div>
            </div>

            <script>
                window.onload = () => {
                    window.print();
                    // window.close(); // Uncomment to auto-close after print
                };
            </script>
        </body>
        </html>
    `;
};

/**
 * Triggers a print window for a thermal receipt.
 */
export const printThermalReceipt = (data) => {
    const html = generateThermalReceipt(data);
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    printWindow.document.write(html);
    printWindow.document.close();
};
