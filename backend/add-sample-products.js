const fs = require('fs').promises;
const path = require('path');

async function addSampleProducts() {
  const dbPath = path.join(__dirname, 'database.json');
  
  try {
    // Read current database
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);
    
    // Find the user (assuming first user)
    const user = db.users[0];
    if (!user) {
      console.log('No users found in database');
      return;
    }
    
    // Sample products for OM Traders
    const sampleProducts = [
      {
        id: Date.now().toString() + '-1',
        userId: user.id,
        name: 'Laptop Dell Inspiron',
        code: 'LP001',
        price: 45000,
        gst: 18,
        description: 'Dell Inspiron 15 inch laptop',
        category: 'Electronics',
        minQuantity: 1,
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now().toString() + '-2',
        userId: user.id,
        name: 'Mouse Wireless',
        code: 'MOU001',
        price: 500,
        gst: 18,
        description: 'Wireless USB mouse',
        category: 'Electronics',
        minQuantity: 1,
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now().toString() + '-3',
        userId: user.id,
        name: 'Keyboard Mechanical',
        code: 'KEY001',
        price: 1500,
        gst: 18,
        description: 'Mechanical gaming keyboard',
        category: 'Electronics',
        minQuantity: 1,
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now().toString() + '-4',
        userId: user.id,
        name: 'Monitor 24 inch',
        code: 'MON001',
        price: 8000,
        gst: 18,
        description: '24 inch LED monitor',
        category: 'Electronics',
        minQuantity: 1,
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now().toString() + '-5',
        userId: user.id,
        name: 'USB Cable 2m',
        code: 'CAB001',
        price: 150,
        gst: 18,
        description: 'USB 2.0 cable 2 meter',
        category: 'Accessories',
        minQuantity: 1,
        createdAt: new Date().toISOString()
      }
    ];
    
    // Add products to database
    if (!db.products) {
      db.products = [];
    }
    
    // Add only products for this user
    db.products.push(...sampleProducts);
    
    // Save updated database
    await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
    
    console.log(`✅ Added ${sampleProducts.length} sample products for ${user.shopName}`);
    console.log('\n📦 Products added:');
    sampleProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - rs.${product.price}`);
    });
    
    console.log('\n🎯 Now you can:');
    console.log('1. Go to Create Invoice tab');
    console.log('2. Click in the item search field');
    console.log('3. See the dropdown with all products');
    console.log('4. Select any product to add to invoice');
    
  } catch (error) {
    console.error('Error adding sample products:', error);
  }
}

addSampleProducts();
