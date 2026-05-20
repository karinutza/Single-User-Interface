import * as fs from 'fs';
import { getPool } from './src/config/db';

async function reinitDB() {
  try {
    const script = fs.readFileSync('../db-init.sql', 'utf-8');
    const pool = await getPool();
    
    // Split by GO statements
    const batches = script.split(/\nGO\n/i).filter(b => b.trim());
    
    for (const batch of batches) {
      if (batch.trim()) {
        console.log(`Executing batch: ${batch.substring(0, 50)}...`);
        await pool.request().query(batch);
      }
    }
    
    console.log('✅ Database reinitialized with new logos!');
    process.exit(0);
  } catch (err: any) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

reinitDB();
