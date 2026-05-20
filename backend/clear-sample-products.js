const fs = require('fs').promises;
const path = require('path');

async function clearSampleProducts() {
  const dbPath = path.join(__dirname, 'database.json');
  
  try {
    // Read current database
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);
    
    // Clear all products
    db.products = [];
    
    // Save updated database
    await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
    
    console.log('✅ All sample products cleared from database');
    console.log('🎯 Now you can add your own products:');
    console.log('1. Go to "Products" tab in the app');
    console.log('2. Click "Add Product"');
    console.log('3. Enter your product details');
    console.log('4. Save your products');
    console.log('5. Go to "Create Invoice" tab');
    console.log('6. Your products will appear in dropdown');
    
  } catch (error) {
    console.error('Error clearing products:', error);
  }
}

clearSampleProducts();
