import ServiceDocument from "./model";
import { IServiceDocument, DocumentType } from "./type";
import { ApiError } from "../../../utils/api.errors";
import { ApiFeatures } from "../../../utils/api.features";
import { getRequiredDocumentsForServiceType } from "./required/service";
import { updateServiceStatusService } from "../service";
import { ServiceStatus } from "../type";

/**
 * Create a service document
 */
export const createServiceDocumentService = async (
  documentData: Partial<IServiceDocument>
): Promise<IServiceDocument> => {
  // Check if document of same type already exists for this service
  const existingDocument = await ServiceDocument.findOne({
    service: documentData.service,
    type: documentData.type,
  });

  if (existingDocument) {
    throw new ApiError(400, "Document of this type already exists for this service");
  }

  const document = await ServiceDocument.create(documentData);
  if (!document) {
    throw new ApiError(400, "Failed to create document");
  }

  // Check if all required documents are uploaded and update service status
  await checkAndUpdateServiceStatus(documentData.service);

  return document;
};

/**
 * Check if all required documents are uploaded and update service status to pending approval
 */
export const checkAndUpdateServiceStatus = async (serviceId: string): Promise<void> => {
  try {
    // Get the service to determine its type
    const Service = require("../model").default;
    const service = await Service.findById(serviceId);
    
    if (!service) {
      throw new ApiError(404, "Service not found");
    }

    // Get required documents for this service type
    const requiredDocuments = await getRequiredDocumentsForServiceType(service.type);
    
    if (requiredDocuments.length === 0) {
      // If no required documents, automatically approve the service
      await updateServiceStatusService(serviceId, ServiceStatus.APPROVED);
      return;
    }

    // Get all uploaded documents for this service
    const uploadedDocuments = await ServiceDocument.find({ service: serviceId });
    
    // Check if all required documents are uploaded
    const requiredDocumentTypes = requiredDocuments.map(doc => doc.documentType);
    const uploadedDocumentTypes = uploadedDocuments.map(doc => doc.type);
    
    const allRequiredUploaded = requiredDocumentTypes.every(requiredType => 
      uploadedDocumentTypes.includes(requiredType)
    );

    if (allRequiredUploaded && service.status === ServiceStatus.ONBOARDING) {
      // Update service status to pending approval
      await updateServiceStatusService(serviceId, ServiceStatus.PENDING);
    }
  } catch (error) {
    console.error("Error checking and updating service status:", error);
    // Don't throw error here as this is a background check
  }
};

/**
 * Get document by ID
 */
export const getServiceDocumentByIdService = async (id: string): Promise<IServiceDocument> => {
  const document = await ServiceDocument.findById(id).populate("service");
  if (!document) {
    throw new ApiError(404, "Document not found");
  }
  return document;
};

/**
 * Get documents by type for a service
 */
export const getServiceDocumentsByTypeService = async (
  serviceId: string,
  type: DocumentType
): Promise<IServiceDocument[]> => {
  const documents = await ServiceDocument.find({ service: serviceId, type }).populate("service");
  return documents;
};

/**
 * Update service document
 */
export const updateServiceDocumentService = async (
  id: string,
  updateData: Partial<IServiceDocument>
): Promise<IServiceDocument> => {
  const document = await ServiceDocument.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).populate("service");

  if (!document) {
    throw new ApiError(404, "Document not found");
  }

  // Check if all required documents are uploaded and update service status
  await checkAndUpdateServiceStatus(document.service);

  return document;
};

/**
 * Delete service document
 */
export const deleteServiceDocumentService = async (id: string): Promise<IServiceDocument> => {
  const document = await ServiceDocument.findByIdAndDelete(id);
  if (!document) {
    throw new ApiError(404, "Document not found");
  }
  return document;
};

/**
 * Get all documents with pagination and filters
 */
export const getAllServiceDocumentsService = async (filters: any = {}, query: any = {}, populate: string[] = []): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    ServiceDocument.find(filters).populate(populate),
    query
  )
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const documents = await apiFeatures.getPaginatedData<IServiceDocument>("documents");
  return documents;
};

/**
 * Validate document URL
 */
export const validateDocumentUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}; 