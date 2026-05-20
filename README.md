# Invoice Generator Pro

A professional, production-ready billing and invoice generator web application for small businesses. Built with React.js and Tailwind CSS, inspired by Vyapar-like functionality but focused on clean, efficient invoicing.

## 🎯 Features

### Core Functionality
- **Professional Invoice Generation** - Create GST-compliant invoices with automatic calculations
- **Dynamic Item Management** - Add/remove items with real-time price and GST calculations
- **PDF Export** - Download invoices as high-quality PDFs
- **Print Support** - Optimized print layouts for physical invoices
- **Customer Management** - Save and auto-fill customer details
- **Product Catalog** - Maintain product list with price and GST information

### Smart Features
- **Auto Invoice Numbering** - Automatic sequential invoice numbers (INV-001, INV-002, etc.)
- **Logo Upload** - Add business logo to invoices
- **Dark Mode** - Toggle between light and dark themes
- **Multi-Currency Support** - Support for INR, USD, GBP, EUR
- **LocalStorage Persistence** - Save customers, products, and preferences
- **Real-time Calculations** - Instant subtotal, GST, discount, and total calculations

### Invoice Details
- Business information (name, address, GSTIN)
- Customer details (name, phone, address)
- Item table with quantity, price, GST rates
- Discount support (percentage or fixed amount)
- Notes and terms & conditions
- Amount in words
- Signature placeholder

## 🛠️ Tech Stack

- **Frontend**: React.js 18 with functional components and hooks
- **Styling**: Tailwind CSS with custom theme
- **State Management**: React hooks (useState, useReducer)
- **PDF Generation**: jsPDF with html2canvas
- **Storage**: LocalStorage for data persistence
- **Icons**: Lucide React
- **Build Tool**: Create React App

## 📦 Installation

### Prerequisites
- Node.js 14+ and npm
- Modern web browser

### Setup Instructions

1. **Clone or download the project**
   ```bash
   # If using git
   git clone <repository-url>
   cd billing-invoice-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

### Build for Production
```bash
npm run build
```

The build files will be in the `build` directory, ready for deployment.

## 🚀 Usage

### Creating Your First Invoice

1. **Enter Business Information**
   - Fill in your business name, address, and GSTIN
   - Upload your business logo (optional)

2. **Add Customer Details**
   - Enter customer information or select from saved customers
   - Save customers for future use

3. **Add Items/Services**
   - Add items with quantity, price, and GST rate
   - Save frequently used products to your catalog
   - Use product suggestions for faster entry

4. **Review Totals**
   - Check automatic calculations for subtotal, GST, and total
   - Add discounts if needed
   - Include notes and terms

5. **Generate Invoice**
   - Preview the invoice in real-time
   - Download as PDF or print directly

### Advanced Features

- **Product Management**: Save products with price and GST for quick entry
- **Customer Database**: Build your customer list with auto-fill
- **Currency Selection**: Switch between different currencies
- **Dark Mode**: Toggle theme for comfortable viewing

## 📁 Project Structure

```
billing-invoice-generator/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Header.js          # App header with controls
│   │   ├── InvoiceForm.js     # Business & customer details
│   │   ├── ItemTable.js       # Dynamic items table
│   │   ├── Summary.js         # Totals and additional fields
│   │   └── InvoicePreview.js  # PDF generation and preview
│   ├── App.js                 # Main application component
│   ├── index.js               # React entry point
│   └── index.css              # Global styles and Tailwind
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🎨 Customization

### Branding
- Replace the app name and logo in `Header.js`
- Customize colors in `tailwind.config.js`
- Modify the invoice template in `InvoicePreview.js`

### Invoice Template
- Edit the invoice layout in `InvoicePreview.js`
- Add custom fields to the invoice form
- Modify calculation logic in `Summary.js`

### GST Rates
- Update GST rate options in `ItemTable.js`
- Add custom tax calculations if needed

## 🔧 Configuration

### Default Settings
The application includes these default settings:
- Currency: ₹ (INR)
- Default GST Rate: 18%
- Invoice Number Format: INV-XXX
- Theme: Light mode

### Environment Variables
No environment variables required for basic functionality. The app runs entirely in the browser.

## 📱 Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the existing documentation
2. Review the code comments
3. Test in different browsers
4. Create an issue with detailed information

## 🔄 Updates

The application is designed to be:
- **Responsive**: Works on desktop and mobile devices
- **Offline-capable: Functions without internet connection
- **Fast**: Optimized for performance
- **Secure**: No data leaves your browser

## 📊 Sample Data

Try the application with sample data:

**Business:**
- Name: "ABC Enterprises"
- Address: "123 Business St, City, State - 123456"
- GSTIN: "27AAAPL1234C1ZV"

**Customer:**
- Name: "John Doe"
- Phone: "+91 98765 43210"
- Address: "456 Customer Ave, City, State - 654321"

**Items:**
- Web Development - Qty: 1 - Price: 50000 - GST: 18%
- Hosting - Qty: 1 - Price: 12000 - GST: 18%
- Domain Registration - Qty: 1 - Price: 1500 - GST: 18%

This will generate a professional invoice with automatic calculations and proper formatting.
