const jwt = require('jsonwebtoken');
const fs = require('fs').promises;
const path = require('path');

async function testJWT() {
  const dbPath = path.join(__dirname, 'database.json');
  
  try {
    // Read current database
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);
    
    // Find OM Traders user
    const user = db.users.find(u => u.shopName === 'OM Traders');
    
    if (user) {
      console.log('✅ Found OM Traders user:');
      console.log(`   ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      
      // Generate test token
      const testToken = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || 'your-secret-jwt-key',
        { expiresIn: '7d' }
      );
      
      console.log('\n🔑 Generated Test Token:');
      console.log(testToken);
      
      // Test token verification
      try {
        const decoded = jwt.verify(testToken, process.env.JWT_SECRET || 'your-secret-jwt-key');
        console.log('\n✅ Token Verification Successful:');
        console.log(`   Decoded User ID: ${decoded.userId}`);
        console.log(`   Original User ID: ${user.id}`);
        console.log(`   Match: ${decoded.userId === user.id ? 'YES' : 'NO'}`);
        
        if (decoded.userId === user.id) {
          console.log('\n🎯 JWT Token System Working Correctly!');
        } else {
          console.log('\n❌ JWT Token Mismatch!');
        }
      } catch (error) {
        console.log('\n❌ Token Verification Failed:');
        console.log(`   Error: ${error.message}`);
      }
      
    } else {
      console.log('\n❌ OM Traders user not found in database');
    }
    
  } catch (error) {
    console.error('Error testing JWT:', error);
  }
}

testJWT();
