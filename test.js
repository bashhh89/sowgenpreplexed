require('dotenv').config();
const axios = require('axios');

async function testSetup() {
  console.log('🧪 Testing AnythingLLM SOW Integration Setup...\n');

  // Test 1: Environment variables
  console.log('1. Checking environment variables...');
  const requiredEnvs = ['ANYTHINGLLM_BASE_URL', 'ANYTHINGLLM_API_KEY', 'GOOGLE_CLIENT_ID'];
  const missing = requiredEnvs.filter(env => !process.env[env]);
  
  if (missing.length > 0) {
    console.log('❌ Missing environment variables:', missing);
    return;
  }
  console.log('✅ Environment variables loaded');

  // Test 2: AnythingLLM connection
  console.log('\n2. Testing AnythingLLM connection...');
  try {
    const response = await axios.get(
      `${process.env.ANYTHINGLLM_BASE_URL}/api/v1/workspaces`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.ANYTHINGLLM_API_KEY}`
        }
      }
    );
    console.log('✅ AnythingLLM connection successful');
    console.log('📋 Available workspaces:', response.data.workspaces?.length || 0);
    
    if (response.data.workspaces && response.data.workspaces.length > 0) {
      console.log('   Workspace slugs:');
      response.data.workspaces.forEach(ws => {
        console.log(`   - ${ws.slug}`);
      });
    }
  } catch (error) {
    console.log('❌ AnythingLLM connection failed:', error.message);
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Data:', error.response.data);
    }
    return;
  }

  console.log('\n✅ Setup test completed successfully!');
  console.log('\n🚀 Ready to start server with: node server.js');
}

testSetup();
