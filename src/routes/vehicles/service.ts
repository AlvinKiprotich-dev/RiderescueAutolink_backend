import Vehicle from "./model";
import { IVehicle } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";
import User from "../users/model";
import { UserRoles } from "../users/type";

/**
 * Verify if a user owns a vehicle
 */
export const verifyVehicleOwnership = async (
  vehicleId: string,
  userId: string
) => {
  const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: userId });
  if (!vehicle) {
    throw new ApiError(403, "You don't have permission to access this vehicle");
  }
  return vehicle;
};

/**
 * Create a new vehicle
 */
export const createVehicleService = async (
  vehicleData: Partial<IVehicle>
): Promise<IVehicle> => {
  const existingVehicle = await Vehicle.findOne({
    $or: [{ numberPlate: vehicleData.numberPlate }, { vin: vehicleData.vin }],
  });

  if (existingVehicle) {
    throw new ApiError(
      400,
      "Vehicle with this number plate or VIN already exists"
    );
  }

  // Ensure status is not null and has a valid default
  const cleanVehicleData = {
    ...vehicleData,
    status: vehicleData.status || "good_condition", // Use string value instead of enum
  };

  // Create the vehicle
  const vehicle = await Vehicle.create(cleanVehicleData);

  // Update user roles to include DRIVER if not already present
  const user = await User.findById(vehicleData.owner);
  if (user) {
    const hasDriverRole = user.roles.includes(UserRoles.DRIVER);
    if (!hasDriverRole) {
      user.roles.push(UserRoles.DRIVER);
      await user.save();
    }
  }

  return vehicle;
};

/**
 * @DESC Get all vehicles with pagination and filters
 */
export const getAllVehiclesService = async ({
  filter = {},
  query = {},
  populate = [],
  select = [],
}: {
  filter: any;
  query: any;
  populate?: string[];
  select?: string[];
}): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Vehicle.find(filter).populate(populate).select(select),
    query
  )
    .search()
    .filteration()
    .sort()
    .pagination();

  const vehicles = await apiFeatures.getPaginatedData<IVehicle>("vehicles");
  return vehicles;
};

/**
 * Get vehicle by ID
 */
export const getVehicleByIdService = async ({
  id,
  populate = [],
  select = [],
}: {
  id: string;
  populate?: string[];
  select?: string[];
}): Promise<IVehicle> => {
  const vehicle = await Vehicle.findById(id).populate(populate).select(select);
  if (!vehicle) {
    throw new ApiError(404, "Vehicle not found");
  }
  return vehicle;
};

/**
 * Update vehicle
 */
export const updateVehicleService = async (
  id: string,
  updateData: Partial<IVehicle>
): Promise<IVehicle> => {
  // Ensure status is not null if it's being updated
  const cleanUpdateData = { ...updateData };
  if (cleanUpdateData.status === null || cleanUpdateData.status === undefined) {
    delete cleanUpdateData.status; // Let the default handle it
  }

  const vehicle = await Vehicle.findByIdAndUpdate(id, cleanUpdateData, {
    new: true,
    runValidators: true,
  }).select("-owner -createdAt -updatedAt -__v");

  if (!vehicle) {
    throw new ApiError(404, "Vehicle not found");
  }

  return vehicle;
};

/**
 * Delete vehicle
 */
export const deleteVehicleService = async (id: string): Promise<IVehicle> => {
  const vehicle = await Vehicle.findByIdAndDelete(id).select(
    "-owner -createdAt -updatedAt -__v"
  );
  if (!vehicle) {
    throw new ApiError(404, "Vehicle not found");
  }
  return vehicle;
};

/**
 * Update vehicle status
 */
export const updateVehicleStatusService = async (
  id: string,
  status: string
): Promise<IVehicle> => {
  // Ensure status is not null
  if (!status || status === null) {
    throw new ApiError(400, "Vehicle status cannot be null or empty");
  }

  const vehicle = await Vehicle.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).select("-owner -createdAt -updatedAt -__v");

  if (!vehicle) {
    throw new ApiError(404, "Vehicle not found");
  }

  return vehicle;
};

/**
 * Update vehicle documents
 */
export const updateVehicleDocumentsService = async (
  id: string,
  documents: any
): Promise<IVehicle> => {
  const vehicle = await Vehicle.findByIdAndUpdate(
    id,
    {
      documents: { ...documents, registration: documents.registration.trim() },
    },
    { new: true, runValidators: true }
  ).select("-owner -createdAt -updatedAt -__v");

  if (!vehicle) {
    throw new ApiError(404, "Vehicle not found");
  }

  return vehicle;
};

/**
 * Update vehicle insurance
 */
export const updateVehicleInsuranceService = async (
  id: string,
  insurance: any
): Promise<IVehicle> => {
  const vehicle = await Vehicle.findByIdAndUpdate(
    id,
    { insurance: { ...insurance, provider: insurance.provider.trim() } },
    { new: true, runValidators: true }
  ).select("-owner -createdAt -updatedAt -__v");

  if (!vehicle) {
    throw new ApiError(404, "Vehicle not found");
  }

  return vehicle;
};
