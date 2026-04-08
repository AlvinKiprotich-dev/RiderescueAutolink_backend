import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as bookingService from "./service";
import * as serviceService from "../services/service";
import { ApiError } from "../../utils/api.errors";

/**
 * Create new service request
 */
export const createBooking = catchAsyncError(async (req: Request | any, res: Response) => {
  const requestData = {
    ...req.body,
    user: req.user._id,
  };

  const request = await bookingService.createBookingService(requestData);
  ApiResponse.success(res, { request }, "Booking created successfully");
});

/**
 * Get all service requests
 */
export const getAllBookings = catchAsyncError(async (req: Request | any, res: Response) => {
  const data = await bookingService.getAllBookingsService({
    filter: {},
    query: req.query,
    populate: ["user", "service", "vehicle"],
    select: ["-__v"],
  });
  ApiResponse.success(res, data, "Bookings fetched successfully");
});

/**
 * Get service request by ID
 */
export const getBookingById = catchAsyncError(async (req: Request | any, res: Response) => {
  // Verify if the user owns the request or is the assigned service provider
  // await serviceRequestService.verifyServiceRequestOwnership(req.params.id, req?.user?._id);

  const request = await bookingService.getBookingByIdService({
    id: req.params.id,
    select: ["-__v"],
    populate: ["user", "service", "vehicle"],
  });
  ApiResponse.success(res, { request }, "Booking fetched successfully");
});

/**
 * Get service requests by user
 */
export const getBookingsByUser = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const data = await bookingService.getAllBookingsService({
      filter: { user: req?.user?._id },
      query: req.query,
      select: ["-createdAt", "-updatedAt", "-__v"],
      populate: ["service", "vehicle", "user"],
    });
    ApiResponse.success(res, data, "User bookings fetched successfully");
  }
);

/**
 * Get service requests by service provider
 */
export const getBookingsByService = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // get user service id
    const userServiceProfile = await serviceService.getServiceByUserIdService(req?.user?._id);
    if (!userServiceProfile) {
      throw new ApiError(404, "Service not found");
    }

    const data = await bookingService.getAllBookingsService({
      filter: { service: req.params.serviceId },
      query: req.query,
      select: ["-__v"],
      populate: ["user", "vehicle", "service"],
    });
    ApiResponse.success(res, data, "Service provider bookings fetched successfully");
  }
);

/**
 * Update service request
 */
export const updateBooking = catchAsyncError(async (req: Request | any, res: Response) => {
  // Verify if the user owns the request
  await bookingService.verifyBookingOwnership(req.params.id, req?.user?._id);

  const request = await bookingService.updateBookingService(req.params.id, req.body);
  ApiResponse.success(res, { request }, "Booking updated successfully");
});

/**
 * Update service request status
 */
  export const updateBookingStatus = catchAsyncError(
    async (req: Request | any, res: Response) => {
      const request = await bookingService.updateBookingStatusService(
      req.params.id,
      req.body.status
    );
    ApiResponse.success(res, { request }, "Status updated successfully");
  }
);

/**
 * Delete service request
 */
export const deleteBooking = catchAsyncError(async (req: Request | any, res: Response) => {
  // Verify if the user owns the request
  await bookingService.verifyBookingOwnership(req.params.id, req?.user?._id);

  const request = await bookingService.deleteBookingService(req.params.id);
  ApiResponse.success(res, { request }, "Booking deleted successfully");
});

/**
 * Pair a booking with a service provider using pairing code
 */
export const pairBooking = catchAsyncError(async (req: Request | any, res: Response) => {
  const { pairingCode } = req.body;
  
  if (!pairingCode) {
    throw new ApiError(400, "Pairing code is required");
  }

  // Get user's service ID
  const userServiceProfile = await serviceService.getServiceByUserIdService(req?.user?._id);
  if (!userServiceProfile) {
    throw new ApiError(404, "Service not found");
  }

  const request = await bookingService.pairBookingService(pairingCode, userServiceProfile._id.toString());
  ApiResponse.success(res, { request }, "Booking paired successfully");
});

/**
 * Get booking by pairing code (for preview before pairing)
 */
export const getBookingByPairingCode = catchAsyncError(async (req: Request | any, res: Response) => {
  const { pairingCode } = req.query;
  
  if (!pairingCode || typeof pairingCode !== 'string') {
    throw new ApiError(400, "Pairing code is required");
  }

  const request = await bookingService.getBookingByPairingCodeService(pairingCode);
  ApiResponse.success(res, { request }, "Booking details fetched successfully");
});
