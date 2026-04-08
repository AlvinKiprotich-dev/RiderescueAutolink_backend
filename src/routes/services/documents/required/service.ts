import RequiredDocument from "./model";
import { IRequiredDocument } from "./type";
import { ApiError } from "../../../../utils/api.errors";
import { ApiFeatures } from "../../../../utils/api.features";

/**
 * Get required documents for a specific service by its ID
 */
export const getRequiredDocumentsForService = async (
  serviceId: string
): Promise<IRequiredDocument[]> => {
  return [];
};

/**
 * Get required document configuration by ID
 */
export const getRequiredDocumentByIdService = async (id: string): Promise<IRequiredDocument> => {
  const config = await RequiredDocument.findById(id);
  if (!config) {
    throw new ApiError(404, "Required document configuration not found");
  }
  return config;
};

/**
 * Create or update required document configuration
 */
export const createRequiredDocumentService = async (
  configData: IRequiredDocument
): Promise<IRequiredDocument> => {
  const existingConfig = await RequiredDocument.findOne({
    serviceType: configData.serviceType,
    documentType: configData.documentType,
  });

  if (existingConfig) {
    // Update existing config
    const updatedConfig = await RequiredDocument.findByIdAndUpdate(existingConfig._id, configData, {
      new: true,
      runValidators: true,
    });
    return updatedConfig!;
  } else {
    // Create new config
    const newConfig = await RequiredDocument.create(configData);
    return newConfig;
  }
};

/**
 * Update required document configuration
 */
export const updateRequiredDocumentService = async (
  id: string,
  configData: IRequiredDocument
): Promise<IRequiredDocument> => {
  const config = await RequiredDocument.findByIdAndUpdate(id, configData, {
    new: true,
    runValidators: true,
  });
  if (!config) {
    throw new ApiError(404, "Required document configuration not found");
  }
  return config;
};

/**
 * Get all required document configurations
 */
export const getAllRequiredDocumentsService = async (query: any): Promise<any> => {
  const apiFeatures = new ApiFeatures(RequiredDocument.find(), query)
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const documents = await apiFeatures.getPaginatedData<IRequiredDocument>("requiredDocuments");
  return documents;
};

export const deleteRequiredDocumentService = async (id: string): Promise<IRequiredDocument> => {
  const config = await RequiredDocument.findByIdAndDelete(id);
  if (!config) {
    throw new ApiError(404, "Required document configuration not found");
  }
  return config;
};

/**
 * Get required documents for a specific service by its ID
 */
export const getRequiredDocumentsForServiceType = async (
  serviceType: string
): Promise<IRequiredDocument[]> => {
  const documents = await RequiredDocument.find({ serviceType, isActive: true })
    .sort({ order: 1 })
    .select("-__v -createdAt -updatedAt -isActive");
  return documents;
};
