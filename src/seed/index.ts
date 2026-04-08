import { seedBrands, getBrandsStats } from "./scripts/brands.seed";
import { seedExpertise, getExpertiseStats } from "./scripts/expertise.seed";
import { seedRequiredDocuments, getRequiredDocumentsStats } from "./scripts/required-documents.seed";

/**
 * Run all seeding operations
 */
export const runAllSeeds = async (): Promise<void> => {
  try {
    console.log("🚀 Starting all seeding operations...\n");

    // Seed brands
    await seedBrands();
    console.log("\n" + "=".repeat(50) + "\n");

    // Seed expertise
    await seedExpertise();
    console.log("\n" + "=".repeat(50) + "\n");

    // Seed required documents
    await seedRequiredDocuments();
    console.log("\n" + "=".repeat(50) + "\n");

    // Get statistics
    console.log("📊 Final Statistics:");
    await getBrandsStats();
    await getExpertiseStats();
    await getRequiredDocumentsStats();

    console.log("\n🎉 All seeding operations completed successfully!");
  } catch (error) {
    console.error("❌ Error running seeds:", error);
    throw error;
  }
};

/**
 * Run specific seed operation
 */
export const runSpecificSeed = async (seedType: string): Promise<void> => {
  try {
    console.log(`🚀 Starting ${seedType} seeding...\n`);

    switch (seedType.toLowerCase()) {
      case "brands":
        await seedBrands();
        await getBrandsStats();
        break;
      case "expertise":
        await seedExpertise();
        await getExpertiseStats();
        break;
      case "required-documents":
      case "documents":
        await seedRequiredDocuments();
        await getRequiredDocumentsStats();
        break;
      default:
        console.error(`❌ Unknown seed type: ${seedType}`);
        console.log("Available seed types: brands, expertise, required-documents");
        return;
    }

    console.log(`\n🎉 ${seedType} seeding completed successfully!`);
  } catch (error) {
    console.error(`❌ Error running ${seedType} seed:`, error);
    throw error;
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  const seedType = process.argv[2];

  if (seedType) {
    runSpecificSeed(seedType)
      .then(() => {
        console.log("✅ Specific seeding script completed");
        process.exit(0);
      })
      .catch((error) => {
        console.error("❌ Specific seeding script failed:", error);
        process.exit(1);
      });
  } else {
    runAllSeeds()
      .then(() => {
        console.log("✅ All seeding script completed");
        process.exit(0);
      })
      .catch((error) => {
        console.error("❌ All seeding script failed:", error);
        process.exit(1);
      });
  }
} 