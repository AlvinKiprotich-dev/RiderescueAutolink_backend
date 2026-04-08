import mongoose from "mongoose";
import { MONGODB_URI } from "../../config/env.config";
import Brand from "../../routes/brands/model";
import brandsData from "../data/vehicle-brands.json";

/**
 * Seed brands data
 */
export const seedBrands = async (): Promise<void> => {
  try {
    console.log("🌱 Starting brands seeding...");

    // Connect to database
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to database");

    // Clear existing brands
    await Brand.deleteMany({});
    console.log("🗑️  Cleared existing brands");

    // Insert brands data
    const brands = await Brand.insertMany(brandsData);
    console.log(`✅ Successfully seeded ${brands.length} brands`);

    // Log categories and counts
    const categories = await Brand.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("📊 Brands by category:");
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} brands`);
    });

    console.log("🎉 Brands seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding brands:", error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from database");
  }
};

/**
 * Get brands statistics
 */
export const getBrandsStats = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    
    const totalBrands = await Brand.countDocuments();
    const activeBrands = await Brand.countDocuments({ isActive: true });
    const categories = await Brand.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("\n📈 Brands Statistics:");
    console.log(`   Total brands: ${totalBrands}`);
    console.log(`   Active brands: ${activeBrands}`);
    console.log("   By category:");
    categories.forEach(cat => {
      console.log(`     ${cat._id}: ${cat.count}`);
    });
  } catch (error) {
    console.error("❌ Error getting brands stats:", error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedBrands()
    .then(() => {
      console.log("✅ Brands seeding script completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Brands seeding script failed:", error);
      process.exit(1);
    });
} 