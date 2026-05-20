const fs = require('fs').promises;
const path = require('path');

async function cleanDatabase() {
  const dbPath = path.join(__dirname, 'database.json');
  
  try {
    // Read current database
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);
    
    // Keep only the main "OM Traders" account and its data
    const mainUserId = "1775731853355"; // OM Traders account ID
    
    // Filter users to keep only the main account
    db.users = db.users.filter(user => user.id === mainUserId);
    
    // Filter products to keep only main user's products
    if (db.products) {
      db.products = db.products.filter(product => product.userId === mainUserId);
    }
    
    // Filter customers to keep only main user's customers
    if (db.customers) {
      db.customers = db.customers.filter(customer => customer.userId === mainUserId);
    }
    
    // Filter invoices to keep only main user's invoices
    if (db.invoices) {
      db.invoices = db.invoices.filter(invoice => invoice.userId === mainUserId);
    }
    
    // Save cleaned database
    await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
    
    console.log('✅ Database cleaned successfully!');
    console.log('🗑️ Removed duplicate accounts');
    console.log('👤 Kept only main user: OM Traders');
    console.log('📦 Kept only OM Traders data');
    console.log('\n🎯 Now you have:');
    console.log('1. Single user account');
    console.log('2. Single business profile');
    console.log('3. Your products only');
    console.log('4. Your customers only');
    console.log('5. Your invoices only');
    
  } catch (error) {
    console.error('Error cleaning database:', error);
  }
}

cleanDatabase();
