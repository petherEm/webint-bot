import { config } from "dotenv";
import postgres from "postgres";

// Load environment variables
config({ path: ".env.local" });

async function testConnection() {
  console.log("🔍 Testing Neon Postgres connection...\n");

  if (!process.env.POSTGRES_URL) {
    console.error("❌ POSTGRES_URL not found in .env.local");
    process.exit(1);
  }

  console.log("✅ POSTGRES_URL found in environment");
  console.log(`📍 Connection string: ${process.env.POSTGRES_URL.substring(0, 30)}...`);

  let client;
  try {
    // Create postgres client
    client = postgres(process.env.POSTGRES_URL);

    // Test query
    const result = await client`SELECT version(), current_database(), current_user`;

    console.log("\n✅ Connection successful!\n");
    console.log("📊 Database Info:");
    console.log(`   Database: ${result[0].current_database}`);
    console.log(`   User: ${result[0].current_user}`);
    console.log(`   Version: ${result[0].version.split(' ').slice(0, 2).join(' ')}`);

    // Test if tables exist
    const tables = await client`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    console.log(`\n📋 Tables found: ${tables.length}`);
    if (tables.length > 0) {
      tables.forEach(t => console.log(`   - ${t.table_name}`));
    } else {
      console.log("   ⚠️  No tables found (run migrations if needed)");
    }

    await client.end();
    console.log("\n✅ Database connection test completed successfully!");
    process.exit(0);

  } catch (error) {
    console.error("\n❌ Connection failed!");
    console.error("Error:", error instanceof Error ? error.message : error);
    if (client) await client.end();
    process.exit(1);
  }
}

testConnection();
