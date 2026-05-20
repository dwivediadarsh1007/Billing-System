const fs = require('fs').promises;
const path = require('path');

async function debugAuth() {
  const dbPath = path.join(__dirname, 'database.json');
  
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);
    
    console.log('🔍 Authentication Debug Information:');
    console.log('\n📋 Users in Database:');
    db.users.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}`);
      console.log(`   Name: ${user.shopName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Created: ${user.createdAt}`);
      console.log(`   Last Login: ${user.lastLogin}`);
      console.log('---');
    });
    
    console.log('\n🎯 Expected User: OM Traders (ID: 1775731853355)');
    console.log('🔍 Check if this user exists and has correct data structure');
    
  } catch (error) {
    console.error('Error reading database:', error);
  }
}

debugAuth();
