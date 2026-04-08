# Database Seeding

This directory contains seed data and scripts to populate the database with initial data for the RideRescue API.

## Seed Data Files

### `data/vehicle-brands.json`
Contains 50+ vehicle brands across different categories:
- **Automotive**: Toyota, Honda, Ford, BMW, Mercedes-Benz, etc.
- **Motorcycle**: Yamaha, Kawasaki, Suzuki, Ducati, Harley-Davidson
- **Truck**: Volvo, Scania, MAN, Iveco, DAF, etc.
- **Bus**: Marcopolo, Mercedes-Benz Buses, Volvo Buses, etc.

### `data/expertise.json`
Contains 40+ service expertise across different categories and service types:
- **Mechanical**: Engine repair, transmission, brakes, suspension, steering
- **Electrical**: Electrical diagnosis, battery, alternator, starter motor
- **Diagnostic**: Computer diagnostics, performance tuning, emissions testing
- **Bodywork**: Bodywork and paint, glass replacement
- **Towing**: Emergency towing, long distance, recovery, flatbed, etc.
- **Other**: Jump start, fuel delivery, lockout service, etc.

### `data/required-documents.json`
Contains required document configurations for different service types:
- **Mechanic**: ID cards, good conduct certificate, professional certificate
- **Garage**: Business license, insurance, business permit
- **Towing**: Business license, insurance, towing permit, business permit

## Seed Scripts

### Individual Seed Files
- `brands.seed.ts` - Seeds vehicle brands data
- `expertise.seed.ts` - Seeds service expertise data
- `required-documents.seed.ts` - Seeds required documents configuration
- `index.ts` - Main seed runner that can run all or specific seeds

### Available Commands

```bash
# Run all seeds
npm run seed:all

# Run specific seed
npm run seed:brands
npm run seed:expertise
npm run seed:required-documents

# Run with custom seed type
npm run seed -- expertise
npm run seed -- required-documents
```

### Direct Execution

```bash
# Run all seeds
npx ts-node src/seed/index.ts

# Run specific seed
npx ts-node src/seed/index.ts brands
npx ts-node src/seed/index.ts expertise

# Run individual seed files
npx ts-node src/seed/brands.seed.ts
npx ts-node src/seed/expertise.seed.ts
npx ts-node src/seed/required-documents.seed.ts
```

## Database Models

### Brand Model
```typescript
{
  name: string;           // Unique brand name
  description?: string;   // Brand description
  logo?: string;         // Brand logo URL
  category: string;      // automotive, motorcycle, truck, bus, other
  isActive: boolean;     // Active status
}
```

### Expertise Model
```typescript
{
  name: string;                    // Unique expertise name
  description?: string;           // Expertise description
  category: string;               // mechanical, electrical, diagnostic, other
  serviceTypes: string[];         // Array of service types: mechanic, garage, towing
  estimatedCost?: number;         // Estimated cost in local currency
  estimatedDurationHrs?: number;  // Duration in hours
  isActive: boolean;              // Active status
}
```

### Required Document Model
```typescript
{
  serviceType: string;            // mechanic, garage, towing
  documentType: string;           // id_front, id_back, good_conduct, etc.
  name: string;                   // Display name for the document
  description: string;            // Description of what to upload
  required: boolean;              // Whether document is required
  order: number;                  // Display order
  isActive: boolean;              // Active status
}
```

## Features

### Brands
- ✅ 50+ vehicle brands across 4 categories
- ✅ Proper categorization (automotive, motorcycle, truck, bus)
- ✅ Active/inactive status management
- ✅ Unique name validation
- ✅ Database indexing for performance

### Expertise
- ✅ 40+ service expertise across 4 categories
- ✅ Service types array support (mechanic, garage, towing)
- ✅ Estimated cost and duration tracking (in hours)
- ✅ Comprehensive coverage of automotive services
- ✅ Database indexing for performance

### Required Documents
- ✅ 20+ required document configurations across 3 service types
- ✅ Service type specific document requirements
- ✅ Required vs optional document classification
- ✅ Ordered document display
- ✅ Comprehensive coverage for mechanic, garage, and towing services
- ✅ Database indexing for performance

### Seeding Process
- ✅ Clears existing data before seeding
- ✅ Provides detailed statistics after seeding
- ✅ Error handling and logging
- ✅ Database connection management
- ✅ Modular design for easy maintenance

## Usage Examples

### Get Brands by Category
```bash
GET /services/brands/category/automotive
GET /services/brands/category/motorcycle
GET /services/brands/category/truck
GET /services/brands/category/bus
```

### Get Expertise by Service Type
```bash
GET /services/expertise/service/mechanic
GET /services/expertise/service/garage
GET /services/expertise/service/towing
```

### Get Expertise by Category
```bash
GET /services/expertise/category/mechanical
GET /services/expertise/category/electrical
GET /services/expertise/category/diagnostic
GET /services/expertise/category/other
```

### Get Expertise by Service Type and Category
```bash
GET /services/expertise/service/mechanic/category/electrical
GET /services/expertise/service/garage/category/other
GET /services/expertise/service/towing/category/other
```

### Get Required Documents by Service Type
```bash
GET /services/documents/required/mechanic
GET /services/documents/required/garage
GET /services/documents/required/towing
```

### Get Required Documents by Service Type and Required Status
```bash
GET /services/documents/required/mechanic?required=true
GET /services/documents/required/garage?required=false
```

## Notes

- All seed data is marked as `isActive: true` by default
- Estimated costs are in local currency (adjust as needed)
- Estimated durations are in hours (not minutes)
- Logo URLs are placeholder examples (replace with actual URLs)
- The seeding process will clear existing data before inserting new data
- Run seeds in development environment only 