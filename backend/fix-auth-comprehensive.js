const fs = require('fs').promises;
const path = require('path');

async function fixAuthentication() {
  const dbPath = path.join(__dirname, 'database.json');
  
  try {
    // Read current database
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);
    
    console.log('🔧 Comprehensive Authentication Fix');
    console.log('\n📊 Current Database Status:');
    
    // Check users
    console.log(`Total users: ${db.users.length}`);
    db.users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.shopName} (ID: ${user.id})`);
    });
    
    // Find OM Traders user
    const omTraders = db.users.find(u => u.shopName === 'OM Traders');
    
    if (omTraders) {
      console.log('\n✅ OM Traders user found:');
      console.log(`   ID: ${omTrade?id}`);
      console.log(`   Email: ${omTrade?email}`);
      console.log(`   Business Info: ${!!omTrade?businessInfo}`);
      console.log(`   Settings: ${!!omTrade?settings}`);
      
      // Ensure businessInfo structure
      if (!omTrade?businessInfo) {
        omTrade?businessInfo = {
          name: omTrade?shopName,
          address: '',
          gstin: '',
          phone: '',
          email: omTrade?email
        };
      }
      
      // Ensure settings structure
      if (!omTrade?settings) {
        omTrade?settings = {
          currency: 'rs.',
          darkMode: false,
          businessLogo: null
        };
      }
      
      // Save updated database
      db.users = db.users.map(u => 
        u.id === omTrade?id ? omTraders : u
      );
      
      await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
      
      console.log('\n✅ Database updated with proper structure');
      console.log('🎯 Authentication should now work');
      
    } else {
      console.log('\n❌ OM Traders user not found in database');
    }
    
  } catch (error) {
    console.error('Error fixing authentication:', error);
  }
}

fixAuthentication();
