import React from 'react';
import { Calculator, FileText } from 'lucide-react';

const Summary = ({ invoiceData, setInvoiceData, currency: propCurrency }) => {
  const currency = propCurrency === '?' || !propCurrency ? '₹' : propCurrency;
  // Calculate totals
  const calculateTotals = () => {
    const subtotal = invoiceData.items.reduce((sum, item) => {
      return sum + (item.quantity * item.price);
    }, 0);

    const totalGST = invoiceData.items.reduce((sum, item) => {
      const itemSubtotal = item.quantity * item.price;
      return sum + (itemSubtotal * (item.gst / 100));
    }, 0);

    let discountAmount = 0;
    if (invoiceData.discount.type === 'percentage') {
      discountAmount = subtotal * (invoiceData.discount.value / 100);
    } else {
      discountAmount = invoiceData.discount.value;
    }

    const grandTotal = subtotal + totalGST - discountAmount;

    return {
      subtotal,
      totalGST,
      discountAmount,
      grandTotal
    };
  };

  const totals = calculateTotals();

  const handleDiscountChange = (field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      discount: {
        ...prev.discount,
        [field]: value
      }
    }));
  };

  const handleNotesChange = (value) => {
    setInvoiceData(prev => ({
      ...prev,
      notes: value
    }));
  };

  const handleTermsChange = (value) => {
    setInvoiceData(prev => ({
      ...prev,
      terms: value
    }));
  };

  return (
    <div className="space-y-6">
      {/* Discount and Additional Fields */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <FileText className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Additional Details
          </h2>
        </div>

        <div className="space-y-4">
          {/* Discount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Discount
            </label>
            <div className="flex space-x-2">
              <select
                value={invoiceData.discount.type}
                onChange={(e) => handleDiscountChange('type', e.target.value)}
                className="input-field flex-shrink-0 w-32"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
              <input
                type="number"
                min="0"
                step={invoiceData.discount.type === 'percentage' ? '0.1' : '0.01'}
                value={invoiceData.discount.value}
                onChange={(e) => handleDiscountChange('value', e.target.value)}
                className="input-field flex-1"
                placeholder={invoiceData.discount.type === 'percentage' ? '0.0' : '0.00'}
              />
              <span className="flex items-center text-gray-500 dark:text-gray-400">
                {invoiceData.discount.type === 'percentage' ? '%' : currency}
              </span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes
            </label>
            <textarea
              value={invoiceData.notes}
              onChange={(e) => handleNotesChange(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Add any additional notes or comments..."
            />
          </div>

          {/* Terms & Conditions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Terms & Conditions
            </label>
            <textarea
              value={invoiceData.terms}
              onChange={(e) => handleTermsChange(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Enter terms and conditions..."
            />
          </div>
        </div>
      </div>

      {/* Summary Calculation */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Calculator className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Invoice Summary
          </h2>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {currency}{totals.subtotal.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Total GST</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {currency}{totals.totalGST.toFixed(2)}
            </span>
          </div>

          {totals.discountAmount > 0 && (
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">
                Discount ({invoiceData.discount.type === 'percentage' ? 
                  `${invoiceData.discount.value}%` : 
                  `${currency}${invoiceData.discount.value}`})
              </span>
              <span className="font-medium text-red-600">
                -{currency}{totals.discountAmount.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center py-3 border-t-2 border-primary-200 dark:border-primary-800">
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              Grand Total
            </span>
            <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
              {currency}{totals.grandTotal.toFixed(2)}
            </span>
          </div>

          {/* Amount in Words */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Amount in Words:
            </p>
            <p className="font-medium text-gray-900 dark:text-white capitalize">
              {numberToWords(totals.grandTotal)} {currency} Only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to convert number to words
const numberToWords = (num) => {
  if (num === 0) return 'Zero';
  
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  const convertLessThanThousand = (n) => {
    if (n === 0) return '';
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) {
      const ten = Math.floor(n / 10);
      const one = n % 10;
      return tens[ten] + (one ? ' ' + ones[one] : '');
    }
    const hundred = Math.floor(n / 100);
    const remainder = n % 100;
    return ones[hundred] + ' Hundred' + (remainder ? ' ' + convertLessThanThousand(remainder) : '');
  };
  
  let integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);
  
  let result = '';
  
  if (integerPart >= 100000) {
    const lakh = Math.floor(integerPart / 100000);
    result += convertLessThanThousand(lakh) + ' Lakh ';
    integerPart %= 100000;
  }
  
  if (integerPart >= 1000) {
    const thousand = Math.floor(integerPart / 1000);
    result += convertLessThanThousand(thousand) + ' Thousand ';
    integerPart %= 1000;
  }
  
  if (integerPart > 0) {
    result += convertLessThanThousand(integerPart);
  }
  
  if (decimalPart > 0) {
    result += ' and ' + convertLessThanThousand(decimalPart) + ' Paise';
  }
  
  return result.trim();
};

export default Summary;
