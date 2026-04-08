import WorkingHours from "./model";
import { IWorkingHours } from "./type";
import { ApiError } from "../../../utils/api.errors";

/**
 * Create working hours for a service
 */
export const createWorkingHoursService = async (
  workingHoursData: Partial<IWorkingHours>
): Promise<IWorkingHours> => {
  // Check if working hours already exist for this service
  const existingHours = await WorkingHours.findOne({ service: workingHoursData.service });
  if (existingHours) {
    throw new ApiError(400, "Working hours already exist for this service");
  }

  const workingHours = await WorkingHours.create(workingHoursData);
  if (!workingHours) {
    throw new ApiError(400, "Failed to create working hours");
  }

  return workingHours;
};

/**
 * Get working hours by service ID
 */
export const getWorkingHoursByServiceService = async (serviceId: string): Promise<IWorkingHours | null> => {
  const workingHours = await WorkingHours.findOne({ service: serviceId });
  return workingHours;
};

/**
 * Update working hours
 */
export const updateWorkingHoursService = async (
  serviceId: string,
  updateData: Partial<IWorkingHours>
): Promise<IWorkingHours> => {
  await WorkingHours.findOneAndUpdate(
    { service: serviceId },
    updateData,
    { new: true, runValidators: true }
  );
  const workingHours = await WorkingHours.findOne({ service: serviceId });
  if (!workingHours) {
    throw new ApiError(404, "Working hours not found");
  }
  return workingHours.toObject() as IWorkingHours;
};

/**
 * Delete working hours
 */
export const deleteWorkingHoursService = async (serviceId: string): Promise<IWorkingHours> => {
  const workingHours = await WorkingHours.findOne({ service: serviceId });
  if (!workingHours) {
    throw new ApiError(404, "Working hours not found");
  }
  await WorkingHours.deleteOne({ service: serviceId });
  return workingHours.toObject() as IWorkingHours;
};

/**
 * Validate time format (HH:MM)
 */
export const validateTimeFormat = (time: string): boolean => {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

/**
 * Check if a service is currently open
 */
export const isServiceOpenService = async (serviceId: string): Promise<boolean> => {
  const workingHours = await WorkingHours.findOne({ service: serviceId });
  if (!workingHours) {
    return false;
  }

  const now = new Date();
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase(); // mon, tue, etc.
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM

  const dayHours = workingHours[currentDay as keyof IWorkingHours] as { start: string; end: string };
  if (!dayHours || dayHours.start === "Closed" || dayHours.end === "Closed") {
    return false;
  }

  return currentTime >= dayHours.start && currentTime <= dayHours.end;
}; 