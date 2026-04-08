import ServiceRequest from "./model";
import { IBooking, BookingStatus } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";
import Booking from "./model";
import * as notificationService from "../notifications/service";
import * as serviceService from "../services/service";
import * as userService from "../users/service";
import { NotificationType } from "../notifications/type";
import { generatePairingCode } from "../../utils/api.utils";

/**
 * Verify if a user owns a service request
 */
export const verifyBookingOwnership = async (
  requestId: string,
  userId: string
) => {
  const request = await ServiceRequest.findOne({ _id: requestId, user: userId });
  if (!request) {
    throw new ApiError(403, "You don't have permission to access this service request");
  }
  return request;
};

/**
 * Create a new service request
 */
export const createBookingService = async (
  requestData: Partial<IBooking>
): Promise<IBooking> => {
  // Generate pairing code
  const pairingCode = generatePairingCode();
  
  const request = await Booking.create({
    ...requestData,
    pairingCode,
    isPaired: false,
  });
  
  // Notify service provider about new booking
  await _notifyServiceProvider(request);
  
  return request;
};

/**
 * Get all service requests with pagination and filters
 */
export const getAllBookingsService = async ({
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
    Booking.find(filter).populate(populate).select(select),
    query
  )
    .search()
    .filteration()
    .sort()
    .pagination();  

  const requests = await apiFeatures.getPaginatedData<IBooking>("bookings");
  return requests;
};

/**
 * Get service request by ID
 */
export const getBookingByIdService = async ({
  id,
  populate = [],
  select = [],
}: {
  id: string;
  populate?: string[];
  select?: string[];
}): Promise<IBooking> => {
  const request = await Booking.findById(id).populate(populate).select(select);
  if (!request) {
    throw new ApiError(404, "Booking not found");
  }
  return request;
};

/**
 * Update service request
 */
export const updateBookingService = async (
  id: string,
  updateData: Partial<IBooking>
): Promise<IBooking> => {
  const request = await Booking.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select("-createdAt -updatedAt -__v");

  if (!request) {
    throw new ApiError(404, "Booking not found");
  }

  return request;
};

/**
 * Update service request status
 */
export const updateBookingStatusService = async (
  id: string,
  status: BookingStatus
): Promise<IBooking> => {
  const request = await Booking.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).populate(['user', 'service']).select("-createdAt -updatedAt -__v");

  if (!request) {
    throw new ApiError(404, "Booking not found");
  }

  // Notify user about booking status change
  await _notifyUserAboutStatusChange(request, status);

  return request;
};

/**
 * Delete service request
 */
export const deleteBookingService = async (id: string): Promise<IBooking> => {
  const request = await Booking.findByIdAndDelete(id).select(
    "-createdAt -updatedAt -__v"
  );
  if (!request) {
    throw new ApiError(404, "Booking not found");
  }
  return request;
};

/**
 * Pair a booking with a service provider using pairing code
 */
export const pairBookingService = async (
  pairingCode: string,
  serviceId: string
): Promise<IBooking> => {
  const booking = await Booking.findOne({ 
    pairingCode: pairingCode.toUpperCase(),
    isPaired: false,
    status: BookingStatus.PENDING
  }).populate(['user', 'service']);

  if (!booking) {
    throw new ApiError(404, "Invalid pairing code or booking not found");
  }

  // Verify the service provider owns the service
  const service = await serviceService.getServiceByIdService(serviceId);
  if (!service || service.user.toString() !== booking.service.toString()) {
    throw new ApiError(403, "You don't have permission to pair with this booking");
  }

  // Update booking as paired
  const updatedBooking = await Booking.findByIdAndUpdate(
    booking._id,
    {
      isPaired: true,
      pairedAt: new Date(),
      status: BookingStatus.ACCEPTED
    },
    { new: true, runValidators: true }
  ).populate(['user', 'service']).select("-createdAt -updatedAt -__v");

  if (!updatedBooking) {
    throw new ApiError(404, "Booking not found");
  }

  // Notify user about successful pairing
  await _notifyUserAboutPairing(updatedBooking);

  return updatedBooking;
};

/**
 * Get booking by pairing code
 */
export const getBookingByPairingCodeService = async (
  pairingCode: string
): Promise<IBooking> => {
  const booking = await Booking.findOne({ 
    pairingCode: pairingCode.toUpperCase(),
    isPaired: false,
    status: BookingStatus.PENDING
  }).populate(['user', 'service', 'vehicle']);

  if (!booking) {
    throw new ApiError(404, "Invalid pairing code or booking not found");
  }

  return booking;
};

/**
 * Notify service provider about new booking
 */
const _notifyServiceProvider = async (booking: IBooking) => {
  try {
    
    // Get service ID - handle both populated and non-populated cases
    const serviceId = typeof booking.service === 'object' && booking.service._id 
      ? booking.service._id.toString() 
      : booking.service.toString();
    
    // Get user ID - handle both populated and non-populated cases  
    const userId = typeof booking.user === 'object' && booking.user._id 
      ? booking.user._id.toString() 
      : booking.user.toString();
    
  
    // Get service details to find the service provider
    const service = await serviceService.getServiceByIdService(serviceId);
    if (!service) {
      return;
    }

    // Get service provider user ID - handle populated user field
    const serviceProviderId = typeof service.user === 'object' && service.user._id 
      ? service.user._id.toString() 
      : service.user.toString();
    
    
    // Get service provider user details
    const serviceProvider = await userService.getUserByIdService(serviceProviderId);
    if (!serviceProvider) {
      return;
    }

    // Get customer details
    const customer = await userService.getUserByIdService(userId);
    if (!customer) {
      return;
    }

    // Create notification for service provider
    await notificationService.createNotificationService({
      userId: serviceProvider._id.toString(),
      type: NotificationType.NEW_REQUEST,
      title: "New Service Request",
      message: `You have a new service request from ${customer.name}`,
      data: {
        booking_id: booking._id.toString(),
        customer_name: customer.name,
        customer_phone: customer.phone,
        service_type: service.type,
        issues: booking.issues,
        description: booking.description,
        scheduled_date: booking.scheduledDate,
        action: "view_booking"
      }
    });

  } catch (error) {
    console.error('Error notifying service provider:', error);
  }
};

/**
 * Notify user about booking status change
 */
const _notifyUserAboutStatusChange = async (booking: IBooking, newStatus: BookingStatus) => {
  try {
    // Get user ID - handle both populated and non-populated cases
    const userId = typeof booking.user === 'object' && booking.user._id 
      ? booking.user._id.toString() 
      : booking.user.toString();
    
    // Get service name - handle both populated and non-populated cases
    const serviceName = typeof booking.service === 'object' && booking.service.name 
      ? booking.service.name 
      : 'the service provider';
    
    // Get service ID - handle both populated and non-populated cases
    const serviceId = typeof booking.service === 'object' && booking.service._id 
      ? booking.service._id.toString() 
      : booking.service.toString();
    
    const statusMessages = {
      [BookingStatus.ACCEPTED]: {
        title: "Booking Accepted",
        message: `Your service request has been accepted by ${serviceName}. They will contact you soon.`
      },
      [BookingStatus.REJECTED]: {
        title: "Booking Rejected",
        message: `Your service request has been rejected by ${serviceName}. You can try another service provider.`
      },
      [BookingStatus.COMPLETED]: {
        title: "Service Completed",
        message: `Your service has been completed by ${serviceName}. Please rate your experience.`
      },
      [BookingStatus.PENDING]: {
        title: "Booking Status Updated",
        message: `Your service request status has been updated to pending.`
      }
    };

    const statusInfo = statusMessages[newStatus];
    if (!statusInfo) return;

    // Create notification for user
    await notificationService.createNotificationService({
      userId: userId,
      type: NotificationType.BOOKING_STATUS_UPDATE,
      title: statusInfo.title,
      message: statusInfo.message,
      data: {
        booking_id: booking._id.toString(),
        status: newStatus,
        service_name: serviceName,
        service_id: serviceId,
        scheduled_date: booking.scheduledDate,
        action: "view_booking"
      }
    });

  } catch (error) {
    console.error('Error notifying user about status change:', error);
  }
}; 

/**
 * Notify user about successful pairing
 */
const _notifyUserAboutPairing = async (booking: IBooking) => {
  try {
    // Get user ID - handle both populated and non-populated cases
    const userId = typeof booking.user === 'object' && booking.user._id 
      ? booking.user._id.toString() 
      : booking.user.toString();
    
    // Get service name - handle both populated and non-populated cases
    const serviceName = typeof booking.service === 'object' && booking.service.name 
      ? booking.service.name 
      : 'the service provider';
    
    // Get service ID - handle both populated and non-populated cases
    const serviceId = typeof booking.service === 'object' && booking.service._id 
      ? booking.service._id.toString() 
      : booking.service.toString();
    
    // Create notification for user
    await notificationService.createNotificationService({
      userId: userId,
      type: NotificationType.BOOKING_STATUS_UPDATE,
      title: "Booking Paired Successfully",
      message: `Your service request has been paired with ${serviceName}. They will contact you soon.`,
      data: {
        booking_id: booking._id.toString(),
        status: BookingStatus.ACCEPTED,
        service_name: serviceName,
        service_id: serviceId,
        scheduled_date: booking.scheduledDate,
        action: "view_booking"
      }
    });

  } catch (error) {
    console.error('Error notifying user about pairing:', error);
  }
}; 