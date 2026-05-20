// Billing System JavaScript

let invoiceItems = [];
let invoiceCounter = 1;
let isClearing = false;
let savedCustomers = [];

// Quick add products database
const quickProducts = [
    { name: 'Laptop', price: 999.99 },
    { name: 'Mouse', price: 25.99 },
    { name: 'Keyboard', price: 49.99 },
    { name: 'Monitor', price: 299.99 },
    { name: 'USB Cable', price: 12.99 },
    { name: 'Headphones', price: 79.99 },
    { name: 'Webcam', price: 59.99 },
    { name: 'Desk Chair', price: 199.99 },
    { name: 'Desk Lamp', price: 34.99 },
    { name: 'Notebook', price: 9.99 },
    { name: 'Pen Set', price: 14.99 },
    { name: 'Printer Paper', price: 24.99 }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set today's date as default
    document.getElementById('invoiceDate').valueAsDate = new Date();
    
    // Load quick products
    loadQuickProducts();
    
    // Load saved customers
    loadSavedCustomers();
    
    // Add event listeners for real-time calculations
    document.getElementById('taxRate').addEventListener('input', calculateTotals);
    document.getElementById('discount').addEventListener('input', calculateTotals);

    const productSearch = document.getElementById('productName');
    productSearch.addEventListener('input', updateProductSuggestions);
    productSearch.addEventListener('focus', updateProductSuggestions);
    productSearch.addEventListener('keydown', handleProductSearchKeydown);
    
    const customerSearch = document.getElementById('customerSearch');
    customerSearch.addEventListener('input', updateCustomerSuggestions);
    customerSearch.addEventListener('focus', updateCustomerSuggestions);
    customerSearch.addEventListener('keydown', handleCustomerSearchKeydown);
    
    document.addEventListener('click', handleDocumentClick);
    
    // Load saved invoice if exists
    loadSavedInvoice();
    
    // Clean up any invalid default items (price=0, no name, etc)
    invoiceItems = invoiceItems.filter(item => item.price > 0 && item.name && item.quantity > 0);
    updateInvoiceTable();
    calculateTotals();
}

function loadQuickProducts() {
    const quickProductsContainer = document.getElementById('quickProducts');
    quickProductsContainer.innerHTML = '';
    
    quickProducts.forEach(product => {
        const button = document.createElement('button');
        button.className = 'quick-product-btn';
        button.innerHTML = `${product.name}<br><small>$${product.price.toFixed(2)}</small>`;
        button.onclick = () => quickAddProduct(product.name, product.price);
        quickProductsContainer.appendChild(button);
    });
}

function quickAddProduct(name, price) {
    addProductFromSuggestion(name, price);
}

function loadSavedCustomers() {
    const saved = localStorage.getItem('savedCustomers');
    savedCustomers = saved ? JSON.parse(saved) : [];
}

function saveCustomer() {
    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    
    if (!name) {
        showMessage('Please enter customer name', 'error');
        return;
    }
    
    // Check if customer already exists
    const exists = savedCustomers.some(c => c.name.toLowerCase() === name.toLowerCase() && c.phone === phone);
    if (exists) {
        showMessage('Customer already saved', 'info');
        return;
    }
    
    const customer = {
        id: Date.now(),
        name,
        phone,
        email
    };
    
    savedCustomers.push(customer);
    localStorage.setItem('savedCustomers', JSON.stringify(savedCustomers));
    showMessage('Customer saved successfully', 'success');
}

function updateCustomerSuggestions() {
    const query = document.getElementById('customerSearch').value.trim().toLowerCase();
    const suggestionBox = document.getElementById('customerSuggestions');
    suggestionBox.innerHTML = '';

    if (!query) {
        // Show "Add New Customer" option
        const addNew = document.createElement('button');
        addNew.type = 'button';
        addNew.className = 'suggestion-item add-new';
        addNew.innerHTML = '<strong>+ Add New Customer</strong>';
        addNew.onclick = () => clearCustomerFields();
        suggestionBox.appendChild(addNew);
        suggestionBox.classList.remove('hidden');
        return;
    }

    const matches = savedCustomers.filter(c => 
        c.name.toLowerCase().includes(query) ||
        c.phone.includes(query) ||
        c.email.toLowerCase().includes(query)
    );
    
    // Always show "Add New Customer" option
    const addNew = document.createElement('button');
    addNew.type = 'button';
    addNew.className = 'suggestion-item add-new';
    addNew.innerHTML = `<strong>+ Add "${query}" as new customer</strong>`;
    addNew.onclick = () => {
        document.getElementById('customerName').value = query;
        document.getElementById('customerSearch').value = '';
        hideCustomerSuggestions();
    };
    suggestionBox.appendChild(addNew);
    
    matches.slice(0, 5).forEach(customer => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'suggestion-item';
        item.innerHTML = `<div><strong>${customer.name}</strong></div><small>${customer.phone || ''} ${customer.email || ''}</small>`;
        item.onclick = () => selectCustomer(customer);
        suggestionBox.appendChild(item);
    });

    suggestionBox.classList.remove('hidden');
}

function hideCustomerSuggestions() {
    const suggestionBox = document.getElementById('customerSuggestions');
    suggestionBox.innerHTML = '';
    suggestionBox.classList.add('hidden');
}

function selectCustomer(customer) {
    document.getElementById('customerName').value = customer.name;
    document.getElementById('customerPhone').value = customer.phone || '';
    document.getElementById('customerEmail').value = customer.email || '';
    document.getElementById('customerSearch').value = '';
    hideCustomerSuggestions();
    showMessage('Customer selected', 'success');
}

function clearCustomerFields() {
    document.getElementById('customerName').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('customerEmail').value = '';
    document.getElementById('customerSearch').value = '';
    hideCustomerSuggestions();
    document.getElementById('customerName').focus();
}

function handleCustomerSearchKeydown(event) {
    const suggestions = document.querySelectorAll('#customerSuggestions .suggestion-item');
    const active = document.querySelector('#customerSuggestions .suggestion-item.active');
    if (!suggestions.length) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        let nextIndex = 0;
        if (active) {
            const currentIndex = Array.from(suggestions).indexOf(active);
            nextIndex = event.key === 'ArrowDown' ? Math.min(currentIndex + 1, suggestions.length - 1) : Math.max(currentIndex - 1, 0);
            active.classList.remove('active');
        }
        suggestions[nextIndex].classList.add('active');
        suggestions[nextIndex].scrollIntoView({ block: 'nearest' });
        return;
    }

    if (event.key === 'Enter' && active) {
        event.preventDefault();
        active.click();
    }
}

function handleDocumentClick(event) {

    const wrapper = document.getElementById('productSearchWrapper');
    if (!wrapper.contains(event.target)) {
        hideProductSuggestions();
    }
}

function handleProductSearchKeydown(event) {
    const suggestions = document.querySelectorAll('.suggestion-item');
    const active = document.querySelector('.suggestion-item.active');
    if (!suggestions.length) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        let nextIndex = 0;
        if (active) {
            const currentIndex = Array.from(suggestions).indexOf(active);
            nextIndex = event.key === 'ArrowDown' ? Math.min(currentIndex + 1, suggestions.length - 1) : Math.max(currentIndex - 1, 0);
            active.classList.remove('active');
        }
        suggestions[nextIndex].classList.add('active');
        suggestions[nextIndex].scrollIntoView({ block: 'nearest' });
        return;
    }

    if (event.key === 'Enter' && active) {
        event.preventDefault();
        active.click();
    }
}

function updateProductSuggestions() {
    // Skip if we're in the middle of clearing
    if (isClearing) return;
    
    const query = document.getElementById('productName').value.trim().toLowerCase();
    const suggestionBox = document.getElementById('productSuggestions');
    suggestionBox.innerHTML = '';

    if (!query) {
        hideProductSuggestions();
        return;
    }

    const matches = quickProducts.filter(product => product.name.toLowerCase().includes(query));
    if (matches.length === 0) {
        hideProductSuggestions();
        return;
    }

    matches.slice(0, 6).forEach(product => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'suggestion-item';
        item.innerHTML = `<strong>${product.name}</strong><span>$${product.price.toFixed(2)}</span>`;
        item.onclick = () => addProductFromSuggestion(product.name, product.price);
        suggestionBox.appendChild(item);
    });

    suggestionBox.classList.remove('hidden');
}

function hideProductSuggestions() {
    const suggestionBox = document.getElementById('productSuggestions');
    suggestionBox.innerHTML = '';
    suggestionBox.classList.add('hidden');
}

function addProductFromSuggestion(name, price) {
    // Validate price is not zero
    if (!name || price <= 0) {
        showMessage('Invalid product selection', 'error');
        return;
    }
    
    const quantity = parseInt(document.getElementById('productQuantity').value) || 1;
    
    const item = {
        id: Date.now(),
        name: name,
        price: price,
        quantity: quantity,
        total: price * quantity
    };
    
    invoiceItems.push(item);
    
    // Clear search input AFTER adding item
    clearProductSearch();
    updateInvoiceTable();
    calculateTotals();
    showMessage('Product added', 'success');
}

function clearProductSearch() {
    isClearing = true;
    const nameField = document.getElementById('productName');
    document.getElementById('productPrice').value = '';
    document.getElementById('productQuantity').value = '1';
    nameField.value = '';
    const suggestionBox = document.getElementById('productSuggestions');
    suggestionBox.innerHTML = '';
    suggestionBox.classList.add('hidden');
    setTimeout(() => {
        isClearing = false;
        nameField.focus();
    }, 0);
}

function addProduct() {
    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    
    // Validation
    if (!name) {
        showMessage('Please enter a product name', 'error');
        return;
    }
    
    if (isNaN(price) || price <= 0) {
        showMessage('Please enter a valid price', 'error');
        return;
    }
    
    if (isNaN(quantity) || quantity <= 0) {
        showMessage('Please enter a valid quantity', 'error');
        return;
    }
    
    // Add item to invoice
    const item = {
        id: Date.now(),
        name: name,
        price: price,
        quantity: quantity,
        total: price * quantity
    };
    
    invoiceItems.push(item);
    
    // Clear form
    clearProductSearch();
    
    // Update display
    updateInvoiceTable();
    calculateTotals();
    
    showMessage('Product added successfully', 'success');
}

function updateInvoiceTable() {
    const tbody = document.getElementById('invoiceItems');
    tbody.innerHTML = '';
    
    // Filter out invalid items (price 0, no name, or no quantity)
    const validItems = invoiceItems.filter(item => item.price > 0 && item.name && item.quantity > 0);
    
    if (validItems.length === 0) {
        tbody.innerHTML = '';
        return;
    }
    
    validItems.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>${item.quantity}</td>
            <td>$${item.total.toFixed(2)}</td>
            <td><button class="remove-btn" onclick="removeItem(${item.id})">Remove</button></td>
        `;
        tbody.appendChild(row);
    });
    
    // Sync array to remove invalid items
    invoiceItems = validItems;
}

function removeItem(itemId) {
    invoiceItems = invoiceItems.filter(item => item.id !== itemId);
    updateInvoiceTable();
    calculateTotals();
    showMessage('Item removed', 'info');
}

function calculateTotals() {
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount - discount;
    
    // Update display
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('taxAmount').textContent = `$${taxAmount.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `$${Math.max(0, total).toFixed(2)}`;
}

function generateInvoice() {
    // Validate customer information
    const customerName = document.getElementById('customerName').value.trim();
    if (!customerName) {
        showMessage('Please enter customer name', 'error');
        return;
    }
    
    if (invoiceItems.length === 0) {
        showMessage('Please add at least one item to the invoice', 'error');
        return;
    }
    
    // Generate invoice preview
    const invoiceNumber = `INV-${String(invoiceCounter).padStart(6, '0')}`;
    const invoiceDate = document.getElementById('invoiceDate').value;
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const customerEmail = document.getElementById('customerEmail').value.trim();
    
    // Update invoice preview
    document.getElementById('invoiceNumber').textContent = invoiceNumber;
    document.getElementById('displayDate').textContent = new Date(invoiceDate).toLocaleDateString();
    
    let customerDetails = customerName;
    if (customerPhone) customerDetails += `<br>Phone: ${customerPhone}`;
    if (customerEmail) customerDetails += `<br>Email: ${customerEmail}`;
    document.getElementById('displayCustomer').innerHTML = customerDetails;
    
    // Update invoice items
    const displayItems = document.getElementById('displayItems');
    displayItems.innerHTML = '';
    
    invoiceItems.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>$${item.total.toFixed(2)}</td>
        `;
        displayItems.appendChild(row);
    });
    
    // Update summary
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount - discount;
    
    document.getElementById('displaySubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('displayTax').textContent = `$${taxAmount.toFixed(2)}`;
    document.getElementById('displayDiscount').textContent = `$${discount.toFixed(2)}`;
    document.getElementById('displayTotal').textContent = `$${Math.max(0, total).toFixed(2)}`;
    
    // Show invoice preview
    document.getElementById('invoicePreview').classList.remove('hidden');
    
    // Increment invoice counter
    invoiceCounter++;
    saveToLocalStorage();
}

function closeInvoicePreview() {
    document.getElementById('invoicePreview').classList.add('hidden');
}

function printInvoice() {
    if (invoiceItems.length === 0) {
        showMessage('No invoice to print', 'error');
        return;
    }
    
    // Show invoice preview if not already visible
    if (document.getElementById('invoicePreview').classList.contains('hidden')) {
        generateInvoice();
    }
    
    // Print
    window.print();
}

function clearInvoice() {
    if (confirm('Are you sure you want to clear all invoice data?')) {
        // Clear form fields
        document.getElementById('customerName').value = '';
        document.getElementById('customerPhone').value = '';
        document.getElementById('customerEmail').value = '';
        document.getElementById('invoiceDate').valueAsDate = new Date();
        document.getElementById('taxRate').value = '0';
        document.getElementById('discount').value = '0';
        
        // Clear invoice items
        invoiceItems = [];
        updateInvoiceTable();
        calculateTotals();
        
        // Hide invoice preview
        closeInvoicePreview();
        
        showMessage('Invoice cleared', 'info');
    }
}

function saveInvoice() {
    if (invoiceItems.length === 0) {
        showMessage('No invoice to save', 'error');
        return;
    }
    
    const invoiceData = {
        customerName: document.getElementById('customerName').value,
        customerPhone: document.getElementById('customerPhone').value,
        customerEmail: document.getElementById('customerEmail').value,
        invoiceDate: document.getElementById('invoiceDate').value,
        taxRate: document.getElementById('taxRate').value,
        discount: document.getElementById('discount').value,
        items: invoiceItems,
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem('currentInvoice', JSON.stringify(invoiceData));
    
    // Also save to history
    let invoiceHistory = JSON.parse(localStorage.getItem('invoiceHistory') || '[]');
    invoiceHistory.push({
        ...invoiceData,
        invoiceNumber: `INV-${String(invoiceCounter).padStart(6, '0')}`
    });
    
    // Keep only last 50 invoices in history
    if (invoiceHistory.length > 50) {
        invoiceHistory = invoiceHistory.slice(-50);
    }
    
    localStorage.setItem('invoiceHistory', JSON.stringify(invoiceHistory));
    
    showMessage('Invoice saved successfully', 'success');
}

function loadSavedInvoice() {
    const savedInvoice = localStorage.getItem('currentInvoice');
    if (savedInvoice) {
        try {
            const invoiceData = JSON.parse(savedInvoice);
            
            // Restore form data
            document.getElementById('customerName').value = invoiceData.customerName || '';
            document.getElementById('customerPhone').value = invoiceData.customerPhone || '';
            document.getElementById('customerEmail').value = invoiceData.customerEmail || '';
            document.getElementById('invoiceDate').value = invoiceData.invoiceDate || '';
            document.getElementById('taxRate').value = invoiceData.taxRate || '0';
            document.getElementById('discount').value = invoiceData.discount || '0';
            
            // Restore invoice items
            invoiceItems = invoiceData.items || [];
            updateInvoiceTable();
            calculateTotals();
            
            showMessage('Previous invoice restored', 'info');
        } catch (error) {
            console.error('Error loading saved invoice:', error);
        }
    }
}

function saveToLocalStorage() {
    const appData = {
        invoiceCounter: invoiceCounter,
        quickProducts: quickProducts
    };
    localStorage.setItem('billingAppData', JSON.stringify(appData));
}

function loadFromLocalStorage() {
    const savedData = localStorage.getItem('billingAppData');
    if (savedData) {
        try {
            const appData = JSON.parse(savedData);
            invoiceCounter = appData.invoiceCounter || 1;
        } catch (error) {
            console.error('Error loading app data:', error);
        }
    }
}

function showMessage(message, type) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Set background color based on type
    switch(type) {
        case 'success':
            messageDiv.style.backgroundColor = '#27ae60';
            break;
        case 'error':
            messageDiv.style.backgroundColor = '#e74c3c';
            break;
        case 'info':
            messageDiv.style.backgroundColor = '#3498db';
            break;
        default:
            messageDiv.style.backgroundColor = '#95a5a6';
    }
    
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Load app data on startup
loadFromLocalStorage();
