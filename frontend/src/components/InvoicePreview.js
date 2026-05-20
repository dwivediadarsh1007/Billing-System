import React, { useRef } from 'react';
import { FileText, Phone, Mail, MapPin, Building2, User, Calendar, Package, DollarSign, Percent, Download, Printer, Eye } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const InvoicePreview = ({ invoiceData, businessInfo, currency: propCurrency, businessLogo, user }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  const previewRef = useRef(null);

  const calculateTotals = () => {
    if (!invoiceData || !invoiceData.items) {
      return { subtotal: 0, totalGST: 0, discountAmount: 0, total: 0 };
    }
    
    const subtotal = invoiceData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalGST = invoiceData.items.reduce((sum, item) => sum + (item.price * item.quantity * item.gst / 100), 0);
    const discountAmount = invoiceData.discount?.type === 'percentage' 
      ? subtotal * ((invoiceData.discount?.value || 0) / 100)
      : invoiceData.discount?.value || 0;
    const total = subtotal + totalGST - discountAmount;

    return { subtotal, totalGST, discountAmount, total };
  };

  const { subtotal, totalGST, discountAmount, total } = calculateTotals();
  const currentDate = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const localInvoiceNumberRef = useRef(null);
  if (!localInvoiceNumberRef.current) {
    localInvoiceNumberRef.current = `INV-${Date.now()}`;
  }
  const invoiceNumber = invoiceData?.invoice?.number || invoiceData?.id || localInvoiceNumberRef.current;

  const handleDownloadPDF = async () => {
    try {
      const element = previewRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`invoice-${invoiceNumber}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const handlePrint = () => {
    const printContent = previewRef.current;
    const printWindow = window.open('', '', 'width=900,height=800');
    
    // Copy all stylesheet and script-based style tags from parent document to preserve Tailwind layouts
    const styles = Array.from(document.querySelectorAll('style, link'))
      .map(tag => tag.outerHTML)
      .join('\n');

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice ${invoiceNumber}</title>
          ${styles}
          <style>
            body { 
              margin: 0; 
              padding: 20px; 
              font-family: 'Inter', system-ui, sans-serif; 
              background-color: white;
              -webkit-print-color-adjust: exact !important; 
              print-color-adjust: exact !important; 
            }
            @media print { 
              body { padding: 0; } 
              .print\\:hidden { display: none !important; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Helper function to convert number to words
  const numberToWords = (num) => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
    if (num === 0) return 'Zero';
    
    if (num < 10) return ones[num];
    if (num < 20) return teens[num - 10];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
    if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + numberToWords(num % 100) : '');
    if (num < 100000) return numberToWords(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + numberToWords(num % 1000) : '');
    if (num < 10000000) return numberToWords(Math.floor(num / 100000)) + ' Lakh' + (num % 100000 ? ' ' + numberToWords(num % 100000) : '');
    
    return numberToWords(Math.floor(num / 10000000)) + ' Crore' + (num % 10000000 ? ' ' + numberToWords(num % 10000000) : '');
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Printer className="h-4 w-4" />
          <span>Print Invoice</span>
        </button>
        
        <button
          onClick={handleDownloadPDF}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Download PDF</span>
        </button>
      </div>

      {/* Invoice Preview */}
      <div 
        className="bg-white p-8 max-w-4xl mx-auto shadow-2xl rounded-xl border border-slate-200 print:border-0 print:p-0 print:shadow-none overflow-hidden relative" 
        ref={previewRef}
        style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
      >
        {/* Brand Accent Bar on top (Screen preview only) */}
        <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-xl -mt-8 -mx-8 mb-6 print:hidden"></div>

        {/* TAX INVOICE Header Section */}
        <div className="flex justify-between items-start mb-6 pb-6 border-b border-slate-100">
          {/* Left: Seller Details */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3.5">
              {businessLogo ? (
                <img src={businessLogo} alt="Logo" className="h-14 w-14 object-contain rounded-lg border border-slate-200 p-1" />
              ) : (
                <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-2xl shadow-md border border-blue-500/20">
                  {(user?.shopName || businessInfo?.name || businessInfo?.shopName || 'B')?.charAt(0)?.toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-xl font-extrabold text-slate-800 tracking-tight uppercase leading-none">
                  {user?.shopName || businessInfo?.name || businessInfo?.shopName || 'Your Business Name'}
                </h2>
                {(businessInfo?.ownerName || user?.ownerName) && (
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5">
                    Owner: {businessInfo?.ownerName || user?.ownerName}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-500 mt-2 font-medium pl-1">
              {businessInfo?.address && (
                <p className="flex items-start max-w-sm">
                  <span className="font-bold text-slate-400 w-16 flex-shrink-0">Address:</span>
                  <span className="text-slate-600 leading-relaxed">{businessInfo.address}</span>
                </p>
              )}
              {user?.phone && (
                <p className="flex items-center">
                  <span className="font-bold text-slate-400 w-16 flex-shrink-0">Phone:</span>
                  <span className="text-slate-600">{user.phone}</span>
                </p>
              )}
              {user?.email && (
                <p className="flex items-center">
                  <span className="font-bold text-slate-400 w-16 flex-shrink-0">Email:</span>
                  <span className="text-slate-600 font-semibold">{user.email}</span>
                </p>
              )}
              {businessInfo?.gstin && (
                <p className="flex items-center">
                  <span className="font-bold text-slate-400 w-16 flex-shrink-0">GSTIN:</span>
                  <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold text-[10px] tracking-wider uppercase">{businessInfo.gstin}</span>
                </p>
              )}
              {businessInfo?.pan && (
                <p className="flex items-center">
                  <span className="font-bold text-slate-400 w-16 flex-shrink-0">PAN:</span>
                  <span className="text-slate-700 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold text-[10px] tracking-wider uppercase">{businessInfo.pan}</span>
                </p>
              )}
            </div>
          </div>

          {/* Right: Invoice Metadata */}
          <div className="text-right">
            <h1 className="text-3xl font-black text-slate-800 tracking-widest uppercase mb-3">
              Tax Invoice
            </h1>
            <div className="inline-block bg-slate-50 border border-slate-200 rounded-xl p-4 text-left min-w-[280px] shadow-sm">
              <div className="space-y-2 text-xs text-slate-600">
                <p className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Invoice No:</span>
                  <span className="font-extrabold text-blue-600 text-sm">{invoiceNumber}</span>
                </p>
                <p className="flex justify-between items-center">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Invoice Date:</span>
                  <span className="font-bold text-slate-800">{currentDate}</span>
                </p>
                <p className="flex justify-between items-center pt-0.5">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Payment Mode:</span>
                  <span className="font-bold text-slate-800 uppercase tracking-wide bg-blue-50 text-blue-800 border border-blue-100 px-1.5 py-0.5 rounded text-[10px]">{invoiceData?.paymentMode || 'Cash'}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Details Card (Middle) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm hover:border-slate-300 transition-colors">
          <h3 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-3 pb-1.5 border-b border-slate-100 flex items-center">
            <span className="w-1.5 h-3 bg-blue-600 rounded-sm mr-2"></span>
            Customer Information (Billed To)
          </h3>
          
          <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
            {/* Left Sub-column */}
            <div className="space-y-2">
              <p className="flex items-center text-xs">
                <span className="font-bold text-slate-400 w-28 uppercase tracking-wider text-[9px]">Customer Name:</span>
                <span className="text-slate-800 font-extrabold text-sm uppercase">{invoiceData?.customer?.name || 'Walk-in Customer'}</span>
              </p>
              {invoiceData?.customer?.phone && (
                <p className="flex items-center text-xs">
                  <span className="font-bold text-slate-400 w-28 uppercase tracking-wider text-[9px]">Phone:</span>
                  <span className="text-slate-700 font-bold">{invoiceData.customer.phone}</span>
                </p>
              )}
              {invoiceData?.customer?.email && (
                <p className="flex items-center text-xs">
                  <span className="font-bold text-slate-400 w-28 uppercase tracking-wider text-[9px]">Email:</span>
                  <span className="text-slate-600 font-semibold">{invoiceData.customer.email}</span>
                </p>
              )}
            </div>
            
            {/* Right Sub-column */}
            <div className="space-y-2">
              {invoiceData?.customer?.address && (
                <p className="flex items-start text-xs">
                  <span className="font-bold text-slate-400 w-28 uppercase tracking-wider text-[9px] flex-shrink-0 mt-0.5">Address:</span>
                  <span className="text-slate-600 leading-relaxed font-medium">{invoiceData.customer.address}</span>
                </p>
              )}
              {invoiceData?.customer?.gstin && (
                <p className="flex items-center text-xs">
                  <span className="font-bold text-slate-400 w-28 uppercase tracking-wider text-[9px]">GSTIN:</span>
                  <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold text-[10px] tracking-wider uppercase">{invoiceData.customer.gstin}</span>
                </p>
              )}
              {invoiceData?.customer?.pan && (
                <p className="flex items-center text-xs">
                  <span className="font-bold text-slate-400 w-28 uppercase tracking-wider text-[9px]">PAN:</span>
                  <span className="text-slate-700 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold text-[10px] tracking-wider uppercase">{invoiceData.customer.pan}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* GST Tax Invoice Items Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm mb-6">
          <table className="w-full border-collapse text-[11px] text-slate-600">
            <thead>
              <tr className="bg-slate-900 text-white text-left uppercase tracking-wider font-bold text-[9px] border-b border-slate-800">
                <th className="p-3.5 text-center border-r border-slate-800" style={{ width: '6%' }}>S.No</th>
                <th className="p-3.5 border-r border-slate-800" style={{ width: '44%' }}>Product / Description</th>
                <th className="p-3.5 text-center border-r border-slate-800" style={{ width: '8%' }}>Qty</th>
                <th className="p-3.5 text-right border-r border-slate-800" style={{ width: '12%' }}>Price</th>
                <th className="p-3.5 text-center border-r border-slate-800" style={{ width: '8%' }}>GST %</th>
                <th className="p-3.5 text-right border-r border-slate-800" style={{ width: '10%' }}>GST Amount</th>
                <th className="p-3.5 text-right" style={{ width: '12%' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {(invoiceData?.items || []).map((item, index) => {
                const taxableValue = item.quantity * item.price;
                const gstRate = item.gst || 0;
                const gstAmount = taxableValue * (gstRate / 100);
                const itemTotal = taxableValue + gstAmount;

                return (
                  <tr key={item.id} className="border-b border-slate-200 hover:bg-slate-50/40 even:bg-slate-50/20 transition-colors">
                    <td className="p-3 text-center border-r border-slate-200 font-medium text-slate-400">{index + 1}</td>
                    <td className="p-3 border-r border-slate-200 align-middle">
                      <div className="font-bold text-slate-800 text-xs leading-snug">{item.name}</div>
                      {item.code && (
                        <div className="text-[9px] text-slate-400 font-mono mt-0.5">HSN Code: {item.code}</div>
                      )}
                    </td>
                    <td className="p-3 text-center border-r border-slate-200 font-extrabold text-slate-800">{item.quantity}</td>
                    <td className="p-3 text-right border-r border-slate-200 font-semibold text-slate-700">{currency}{item.price.toFixed(2)}</td>
                    <td className="p-3 text-center border-r border-slate-200 font-semibold text-slate-500">{gstRate}%</td>
                    <td className="p-3 text-right border-r border-slate-200 font-semibold text-slate-600">{currency}{gstAmount.toFixed(2)}</td>
                    <td className="p-3 text-right font-black text-slate-800 bg-slate-50/40">{currency}{itemTotal.toFixed(2)}</td>
                  </tr>
                );
              })}

              {/* Total Summary Row integrated inside the items table */}
              <tr className="bg-slate-50 font-black border-t border-slate-300 text-slate-700 text-xs">
                <td className="p-3 text-right border-r border-slate-200 uppercase tracking-wider font-extrabold text-[10px] text-slate-500" colSpan="2">Total</td>
                <td className="p-3 text-center border-r border-slate-200 text-slate-800 font-black">
                  {(invoiceData?.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)}
                </td>
                <td className="p-3 text-right border-r border-slate-200 font-bold">{currency}{subtotal.toFixed(2)}</td>
                <td className="p-3 border-r border-slate-200"></td>
                <td className="p-3 text-right border-r border-slate-200 font-bold">{currency}{totalGST.toFixed(2)}</td>
                <td className="p-3 text-right text-blue-700 font-extrabold bg-blue-50/50">
                  {currency}{(subtotal + totalGST).toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bottom Details - Bank, Words, Signature, Summary */}
        <div className="grid grid-cols-12 gap-6 items-start text-xs mt-8">
          {/* Left Side: Bank Details, Words, Declaration */}
          <div className="col-span-7 space-y-4">
            {/* Amount in words */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 shadow-sm">
              <p className="font-bold text-slate-500 uppercase text-[9px] tracking-wider mb-1.5 flex items-center">
                <span className="w-1 h-2 bg-indigo-500 rounded-sm mr-1.5"></span>
                Amount Chargeable (in words)
              </p>
              <p className="font-extrabold text-slate-800 capitalize text-xs leading-relaxed bg-white px-3 py-2.5 rounded-lg border border-slate-200/60 shadow-inner">
                INR {numberToWords(Math.round(total))} Rupees Only
              </p>
            </div>

            {/* Bank Details Card loaded from Business Profile */}
            {(businessInfo?.bank?.bankName || businessInfo?.bank?.accountNumber) && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <p className="font-bold text-slate-700 uppercase text-[9px] tracking-wider mb-2.5 pb-1.5 border-b border-slate-100 flex items-center">
                  <span className="w-1.5 h-3 bg-blue-500 rounded-sm mr-2"></span>
                  Company's Bank Details
                </p>
                <div className="grid grid-cols-12 gap-y-2 text-xs leading-none">
                  {businessInfo?.bank?.bankName && (
                    <>
                      <span className="col-span-4 font-bold text-slate-400">Bank Name:</span>
                      <span className="col-span-8 font-bold text-slate-800">{businessInfo.bank.bankName}</span>
                    </>
                  )}
                  {(businessInfo?.bank?.accountHolderName || businessInfo?.ownerName || user?.ownerName) && (
                    <>
                      <span className="col-span-4 font-bold text-slate-400">A/C Holder:</span>
                      <span className="col-span-8 font-bold text-slate-800">
                        {businessInfo.bank.accountHolderName || businessInfo?.ownerName || user?.ownerName}
                      </span>
                    </>
                  )}
                  {businessInfo?.bank?.accountNumber && (
                    <>
                      <span className="col-span-4 font-bold text-slate-400">Account No:</span>
                      <span className="col-span-8 font-mono font-extrabold text-slate-800">{businessInfo.bank.accountNumber}</span>
                    </>
                  )}
                  {businessInfo?.bank?.ifsc && (
                    <>
                      <span className="col-span-4 font-bold text-slate-400">IFSC Code:</span>
                      <span className="col-span-8 font-mono font-extrabold text-slate-800 uppercase tracking-wider">{businessInfo.bank.ifsc}</span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Thank you message & simple declaration */}
            <div className="text-left font-medium text-slate-500 space-y-1">
              <p className="text-sm font-black text-slate-700">Thank you for your business!</p>
              <p className="text-[10px] text-slate-400 leading-relaxed italic">
                We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
              </p>
            </div>
          </div>

          {/* Right Side: Totals & Signature */}
          <div className="col-span-5 space-y-4">
            {/* Premium Invoice Summary Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm">
              <div className="space-y-2.5 border-b border-slate-200 pb-3">
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span className="font-semibold">Subtotal (Taxable Value):</span>
                  <span className="font-bold text-slate-800">{currency}{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-600">
                  <span className="font-semibold">Total GST Amount:</span>
                  <span className="font-bold text-slate-800">{currency}{totalGST.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center text-xs text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded">
                    <span>Discount:</span>
                    <span>-{currency}{discountAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>
              <div className="pt-3">
                {/* Highlighted Grand Total Card */}
                <div className="bg-blue-600 text-white rounded-lg p-3.5 shadow-md flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-blue-100">Grand Total</span>
                  <span className="text-xl font-black">{currency}{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Signature Box */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-10 leading-none">
                For {user?.shopName || businessInfo?.name || 'Business'}
              </p>
              <div className="border-t border-dashed border-slate-300 pt-2 inline-block px-8">
                <p className="font-extrabold text-slate-700 text-[10px] uppercase tracking-wider leading-none">
                  Authorized Signature
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Footer note */}
        <div className="text-center text-xs text-slate-400 mt-6 pt-4 border-t border-slate-100 font-medium">
          <p className="leading-none">This is a computer generated invoice and does not require a physical signature.</p>
          <p className="mt-2 text-sm font-bold text-slate-700">Thank you for your business! 🙏</p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
