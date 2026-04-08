import mongoose from "mongoose";
import { MONGODB_URI } from "../../config/env.config";
import Expertise from "../../routes/expertise/model";
import expertiseData from "../data/expertise.json";

/**
 * Seed expertise data
 */
export const seedExpertise = async (): Promise<void> => {
  try {
    console.log("🌱 Starting expertise seeding...");

    // Connect to database
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to database");

    // Clear existing expertise
    await Expertise.deleteMany({});
    console.log("🗑️  Cleared existing expertise");

    // Insert expertise data
    const expertise = await Expertise.insertMany(expertiseData);
    console.log(`✅ Successfully seeded ${expertise.length} expertise`);

    // Log service types and counts
    const serviceTypes = await Expertise.aggregate([
      { $unwind: "$serviceTypes" },
      { $group: { _id: "$serviceTypes", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("📊 Expertise by service type:");
    serviceTypes.forEach(type => {
      console.log(`   ${type._id}: ${type.count} expertise`);
    });

    // Log categories and counts
    const categories = await Expertise.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("📊 Expertise by category:");
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} expertise`);
    });

    console.log("🎉 Expertise seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding expertise:", error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from database");
  }
};

/**
 * Get expertise statistics
 */
export const getExpertiseStats = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    
    const totalExpertise = await Expertise.countDocuments();
    const activeExpertise = await Expertise.countDocuments({ isActive: true });
    
    const serviceTypes = await Expertise.aggregate([
      { $unwind: "$serviceTypes" },
      { $group: { _id: "$serviceTypes", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const categories = await Expertise.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("\n📈 Expertise Statistics:");
    console.log(`   Total expertise: ${totalExpertise}`);
    console.log(`   Active expertise: ${activeExpertise}`);
    console.log("   By service type:");
    serviceTypes.forEach(type => {
      console.log(`     ${type._id}: ${type.count}`);
    });
    console.log("   By category:");
    categories.forEach(cat => {
      console.log(`     ${cat._id}: ${cat.count}`);
    });
  } catch (error) {
    console.error("❌ Error getting expertise stats:", error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedExpertise()
    .then(() => {
      console.log("✅ Expertise seeding script completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Expertise seeding script failed:", error);
      process.exit(1);
    });
} 