/**
 * TypeScript script to insert Product Models from wolf-valley-products.ts into MongoDB
 * 
 * Usage:
 *   npm run insert-models
 * 
 * Make sure MONGODB_URI is set in your .env file
 */

import dotenv from 'dotenv';
import { resolve } from 'path';
import { MongoClient } from 'mongodb';
import { wolfValleyProducts } from '../data/wolf-valley-products';

// Load .env file from project root
// __dirname in compiled JS will be in the scripts folder, so go up one level
const envPath = resolve(process.cwd(), '.env');
const envLocalPath = resolve(process.cwd(), '.env.local');

console.log('🔍 Loading environment variables...');
console.log('   Looking for .env at:', envPath);
dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath });

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI environment variable is required');
  console.error('   Make sure MONGODB_URI is set in your .env file');
  console.error('   Current working directory:', process.cwd());
  console.error('   Looking for .env in:', resolve(__dirname, '../.env'));
  process.exit(1);
}

async function insertModels() {
  let client;
  try {
    console.log('📦 Connecting to MongoDB...');
    client = new MongoClient(process.env.MONGODB_URI!);
    await client.connect();
    const db = client.db('wolfvalley_options');
    const collection = db.collection('models');

    // Check if models already exist
    const existingCount = await collection.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️  Database already has ${existingCount} models.`);
      console.log('   Skipping insertion. Delete existing models first if you want to re-insert.');
      await client.close();
      process.exit(0);
    }

    console.log(`📥 Preparing to insert ${wolfValleyProducts.length} models...`);
    
    const now = new Date();
    const modelsToInsert = wolfValleyProducts.map((model) => ({
      ...model,
      createdAt: now,
      updatedAt: now,
    }));

    console.log('💾 Inserting models into MongoDB...');
    const result = await collection.insertMany(modelsToInsert as any);
    
    console.log(`✅ Successfully inserted ${result.insertedCount} models!`);
    console.log(`   Database: wolfvalley_options`);
    console.log(`   Collection: models`);
    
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
