import Brand from "./model";
import { IBrand } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";

/**
 * Create a new brand
 */
export const createBrandService = async (brandData: IBrand): Promise<IBrand> => {
  const existingBrand = await Brand.findOne({ name: brandData.name });

  if (existingBrand) {
    throw new ApiError(400, "Brand with this name already exists");
  }

  const brand = await Brand.create(brandData);
  if (!brand) {
    throw new ApiError(400, "Failed to create brand");
  }

  return brand;
};

/**
 * Get all brands with pagination and filters
 */
export const getAllBrandsService = async (query: any = {}): Promise<any> => {
  const apiFeatures = new ApiFeatures(Brand.find(), query)
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const brands = await apiFeatures.getPaginatedData<IBrand>("brands");
  return brands;
};

/**
 * Get brand by ID
 */
export const getBrandByIdService = async (id: string): Promise<IBrand> => {
  const brand = await Brand.findById(id);
  if (!brand) {
    throw new ApiError(404, "Brand not found");
  }
  return brand;
};

/**
 * Update brand
 */
export const updateBrandService = async (id: string, updateData: IBrand): Promise<IBrand> => {
  // Check if name is being updated and if it conflicts with existing brand
  if (updateData.name) {
    const existingBrand = await Brand.findOne({
      name: updateData.name,
      _id: { $ne: id },
    });

    if (existingBrand) {
      throw new ApiError(400, "Brand with this name already exists");
    }
  }

  const brand = await Brand.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!brand) {
    throw new ApiError(404, "Brand not found");
  }

  return brand;
};

/**
 * Delete brand
 */
export const deleteBrandService = async (id: string): Promise<IBrand> => {
  const brand = await Brand.findByIdAndDelete(id);
  if (!brand) {
    throw new ApiError(404, "Brand not found");
  }
  return brand;
};

/**
 * Toggle brand active status
 */
export const toggleBrandStatusService = async (id: string): Promise<IBrand> => {
  const brand = await Brand.findById(id);
  if (!brand) {
    throw new ApiError(404, "Brand not found");
  }

  brand.isActive = !brand.isActive;
  await brand.save();

  return brand;
};
