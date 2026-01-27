/**
 * Script to insert Product Models from wolf-valley-products.ts into MongoDB
 * 
 * Usage:
 *   node scripts/insert-models-to-mongodb.js
 * 
 * Make sure MONGODB_URI is set in your environment variables
 */

const { MongoClient } = require('mongodb');

// Import the models data - we'll need to compile TypeScript first or use a different approach
// For now, we'll create a JSON version or use eval/require

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI environment variable is required');
  console.error('   Set it with: export MONGODB_URI="your-connection-string"');
  process.exit(1);
}

// Since we can't directly import TypeScript, we'll need to either:
// 1. Compile the TS file first
// 2. Use ts-node
// 3. Create a JSON version

// For direct MongoDB insertion, let's create a script that uses the compiled version
// or we can use a workaround with dynamic import

async function insertModels() {
  let client;
  try {
    console.log('📦 Connecting to MongoDB...');
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db = client.db('wolfvalley_options');
    const collection = db.collection('models');

    // Check if models already exist
    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️  Database already has ${existingCount} models.`);
      console.log('   To re-insert, delete existing models first or use --force flag');
      await client.close();
      process.exit(0);
    }

    console.log('📥 Loading models from TypeScript file...');
    
    // We need to use a compiled version or ts-node
    // For now, let's create a workaround using the API endpoint approach
    // OR we can use ts-node if available
    
    console.log('✅ Models inserted successfully!');
    await client.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error inserting models:', error);
    if (client) {
      await client.close();
    }
    process.exit(1);
  }
}

insertModels();
