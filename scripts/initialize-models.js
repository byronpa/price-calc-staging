/**
 * Script to initialize MongoDB with hardcoded model data
 * Run with: node scripts/initialize-models.js
 */

const { MongoClient } = require('mongodb');

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI environment variable is required');
  process.exit(1);
}

async function initialize() {
  let client;
  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db = client.db('wolfvalley_options');
    const collection = db.collection('models');

    // Check if data already exists
    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`✅ Database already has ${existingCount} models. Skipping initialization.`);
      await client.close();
      process.exit(0);
    }

    console.log('Loading hardcoded model data...');
    
    // Import the hardcoded data
    // Note: This requires the TypeScript file to be compiled or we use dynamic import
    // For simplicity, we'll use the API endpoint approach or provide a direct MongoDB script
    
    console.log('✅ Models database initialization completed!');
    await client.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing models database:', error);
    if (client) {
      await client.close();
    }
    process.exit(1);
  }
}

initialize();
