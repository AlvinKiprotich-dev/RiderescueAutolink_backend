import mongoose from "mongoose";
import { MONGODB_URI } from "../../config/env.config";
import RequiredDocument from "../../routes/services/documents/required/model";
import requiredDocumentsData from "../data/required-documents.json";

/**
 * Seed required documents data
 */
export const seedRequiredDocuments = async (): Promise<void> => {
  try {
    console.log("🌱 Starting required documents seeding...");

    // Connect to database
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to database");

    // Clear existing required documents
    await RequiredDocument.deleteMany({});
    console.log("🗑️  Cleared existing required documents");

    // Insert required documents data
    const requiredDocuments = await RequiredDocument.insertMany(requiredDocumentsData);
    console.log(`✅ Successfully seeded ${requiredDocuments.length} required documents`);

    // Log service types and counts
    const serviceTypes = await RequiredDocument.aggregate([
      { $group: { _id: "$serviceType", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log("📊 Required documents by service type:");
    serviceTypes.forEach(type => {
      console.log(`   ${type._id}: ${type.count} documents`);
    });

    // Log required vs optional documents
    const requiredCount = await RequiredDocument.countDocuments({ required: true });
    const optionalCount = await RequiredDocument.countDocuments({ required: false });

    console.log("📊 Document requirements:");
    console.log(`   Required documents: ${requiredCount}`);
    console.log(`   Optional documents: ${optionalCount}`);

    // Log document types and counts
    const documentTypes = await RequiredDocument.aggregate([
      { $group: { _id: "$documentType", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    console.log("📊 Document types:");
    documentTypes.forEach(docType => {
      console.log(`   ${docType._id}: ${docType.count} instances`);
    });

    console.log("🎉 Required documents seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding required documents:", error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from database");
  }
};

/**
 * Get required documents statistics
 */
export const getRequiredDocumentsStats = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    
    const totalDocuments = await RequiredDocument.countDocuments();
    const activeDocuments = await RequiredDocument.countDocuments({ isActive: true });
    const requiredCount = await RequiredDocument.countDocuments({ required: true });
    const optionalCount = await RequiredDocument.countDocuments({ required: false });
    
    const serviceTypes = await RequiredDocument.aggregate([
      { $group: { _id: "$serviceType", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const documentTypes = await RequiredDocument.aggregate([
      { $group: { _id: "$documentType", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    console.log("\n📈 Required Documents Statistics:");
    console.log(`   Total documents: ${totalDocuments}`);
    console.log(`   Active documents: ${activeDocuments}`);
    console.log(`   Required documents: ${requiredCount}`);
    console.log(`   Optional documents: ${optionalCount}`);
    console.log("   By service type:");
    serviceTypes.forEach(type => {
      console.log(`     ${type._id}: ${type.count}`);
    });
    console.log("   By document type:");
    documentTypes.forEach(docType => {
      console.log(`     ${docType._id}: ${docType.count}`);
    });
  } catch (error) {
    console.error("❌ Error getting required documents stats:", error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedRequiredDocuments()
    .then(() => {
      console.log("✅ Required documents seeding script completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Required documents seeding script failed:", error);
      process.exit(1);
    });
} 