import Expertise from "./model";
import { IExpertise } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";

/**
 * Create a new expertise
 */
export const createExpertiseService = async (expertiseData: IExpertise): Promise<IExpertise> => {
  const existingExpertise = await Expertise.findOne({ name: expertiseData.name });

  if (existingExpertise) {
    throw new ApiError(400, "Expertise with this name already exists");
  }

  const expertise = await Expertise.create(expertiseData);
  if (!expertise) {
    throw new ApiError(400, "Failed to create expertise");
  }

  return expertise;
};

/**
 * Get all expertise with pagination and filters
 */
export const getAllExpertiseService = async (query: any = {}): Promise<any> => {
  const apiFeatures = new ApiFeatures(Expertise.find(), query)
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const expertise = await apiFeatures.getPaginatedData<IExpertise>("expertise");
  return expertise;
};

/**
 * Get expertise by ID
 */
export const getExpertiseByIdService = async (id: string): Promise<IExpertise> => {
  const expertise = await Expertise.findById(id);
  if (!expertise) {
    throw new ApiError(404, "Expertise not found");
  }
  return expertise;
};

/**
 * Update expertise
 */
export const updateExpertiseService = async (
  id: string,
  updateData: IExpertise
): Promise<IExpertise> => {
  // Check if name is being updated and if it conflicts with existing expertise
  if (updateData.name) {
    const existingExpertise = await Expertise.findOne({
      name: updateData.name,
      _id: { $ne: id },
    });

    if (existingExpertise) {
      throw new ApiError(400, "Expertise with this name already exists");
    }
  }

  const expertise = await Expertise.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!expertise) {
    throw new ApiError(404, "Expertise not found");
  }

  return expertise;
};

/**
 * Delete expertise
 */
export const deleteExpertiseService = async (id: string): Promise<IExpertise> => {
  const expertise = await Expertise.findByIdAndDelete(id);
  if (!expertise) {
    throw new ApiError(404, "Expertise not found");
  }
  return expertise;
};

/**
 * Toggle expertise active status
 */
export const toggleExpertiseStatusService = async (id: string): Promise<IExpertise> => {
  const expertise = await Expertise.findById(id);
  if (!expertise) {
    throw new ApiError(404, "Expertise not found");
  }

  expertise.isActive = !expertise.isActive;
  await expertise.save();

  return expertise;
};
