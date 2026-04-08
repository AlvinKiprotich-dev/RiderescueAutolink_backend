import Representative from "./model";
import { IRepresentative } from "./type";
import { ApiError } from "../../../utils/api.errors";
import { ApiFeatures } from "../../../utils/api.features";

/**
 * Create a new representative
 */
export const createRepresentativeService = async (
  representativeData: Partial<IRepresentative>
): Promise<IRepresentative> => {
  const existingRepresentative = await Representative.findOne({
    user: representativeData.user,
    service: representativeData.service,
  });

  if (existingRepresentative) {
    throw new ApiError(400, "User is already a representative for this service");
  }

  const representative = await Representative.create(representativeData);
  return representative;
};

/**
 * Get all representatives with pagination and filters
 */
export const getAllRepresentativesService = async (query: any = {}): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Representative.find()
      .populate("user")
      .populate("garage"),
    query
  )
    .search()
    .filteration()
    .sort()
    .pagination();

  const representatives = await apiFeatures.getPaginatedData<IRepresentative>("representatives");
  return representatives;
};

/**
 * Get representative by ID
 */
export const getRepresentativeByIdService = async (id: string): Promise<IRepresentative> => {
  const representative = await Representative.findById(id)
    .populate('user')
    .populate('garage');
    
  if (!representative) {
    throw new ApiError(404, "Representative not found");
  }
  return representative;
};

/**
 * Get representatives by garage ID
 */
export const getRepresentativesByGarageIdService = async (garageId: string): Promise<IRepresentative[]> => {
  const representatives = await Representative.find({ garage: garageId })
    .populate("user")
      .populate("garage");
  return representatives;
};

/**
 * Get representatives by user ID
 */
export const getRepresentativesByUserIdService = async (userId: string): Promise<IRepresentative[]> => {
  const representatives = await Representative.find({ user: userId })
    .populate("user")
    .populate("garage");
  return representatives;
};

/**
 * Update representative
 */
export const updateRepresentativeService = async (
  id: string,
  updateData: Partial<IRepresentative>
): Promise<IRepresentative> => {
  const representative = await Representative.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate("user")
    .populate("garage");

  if (!representative) {
    throw new ApiError(404, "Representative not found");
  }

  return representative;
};

/**
 * Delete representative
 */
export const deleteRepresentativeService = async (id: string): Promise<IRepresentative> => {
  const representative = await Representative.findByIdAndDelete(id);
  if (!representative) {
    throw new ApiError(404, "Representative not found");
  }
  return representative;
};

/**
 * Update representative status
 */
export const updateRepresentativeStatusService = async (
  id: string,
  status: string
): Promise<IRepresentative> => {
  const representative = await Representative.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  )
    .populate("user")
    .populate("garage");

  if (!representative) {
    throw new ApiError(404, "Representative not found");
  }

  return representative;
}; 