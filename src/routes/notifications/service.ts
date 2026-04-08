import Notification from "./model";
import { INotification, NotificationStatus, NotificationType, NotificationPayload } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";
import { Client } from "onesignal-node";
import { ONESIGNAL_APP_ID, ONESIGNAL_REST_API_KEY } from "../../config/env.config";

// Initialize OneSignal client
const oneSignalClient = new Client(ONESIGNAL_APP_ID, ONESIGNAL_REST_API_KEY);

/**
 * Send notification using OneSignal
 */
const sendOneSignalNotification = async (
  externalUserId: string,
  title: string,
  message: string,
  data: Record<string, any> = {}
): Promise<any> => {
  try {
    const notification = {
      app_id: ONESIGNAL_APP_ID,
      include_external_user_ids: [externalUserId],
      headings: {
        en: title,
      },
      contents: {
        en: message,
      },
      data: data,
    };

    const response = await oneSignalClient.createNotification(notification);
    return response;
  } catch (error) {
    console.error("OneSignal notification error:", error);
    throw new ApiError(500, "Failed to send notification");
  }
};

/**
 * Create and send notification
 */
export const createNotificationService = async (
  notificationData: NotificationPayload
): Promise<INotification> => {
  try {
    // Create notification record
    const notification = await Notification.create({
      user: notificationData.userId,
      type: notificationData.type,
      title: notificationData.title,
      message: notificationData.message,
      data: notificationData.data || {},
      externalUserId: notificationData.userId, // Using user ID as external user ID
    });

    // Send notification via OneSignal
    const oneSignalResponse = await sendOneSignalNotification(
      notificationData.userId,
      notificationData.title,
      notificationData.message,
      {
        type: notificationData.type,
        notification_id: notification._id.toString(),
        ...notificationData.data,
      }
    );

    // Update notification with OneSignal response
    if (oneSignalResponse.id) {
      await Notification.findByIdAndUpdate(notification._id, {
        playerId: oneSignalResponse.id,
        status: NotificationStatus.SENT,
      });
    }

    // Ensure the returned value is a plain object of type INotification
    if (typeof notification.toObject === 'function') {
      return notification.toObject() as INotification;
    }
    return notification as INotification;
  } catch (error) {
    console.error("Notification creation error:", error);
    throw new ApiError(500, "Failed to create notification");
  }
};

/**
 * Get all notifications for a user with pagination and filters
 */
export const getNotificationsService = async (
  filter: any = {},
  query: any = {}
): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Notification.find(filter),
    query
  )
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const notifications = await apiFeatures.getPaginatedData<INotification>("notifications");
  return notifications;
};

/**
 * Get notification by ID
 */
export const getNotificationByIdService = async (id: string): Promise<INotification> => {
  const notification = await Notification.findById(id).populate("user");
  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }
  return notification;
};

/**
 * Mark notification as read
 */
export const markNotificationAsReadService = async (
  id: string,
  userId: string
): Promise<INotification> => {
  await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    {
      status: NotificationStatus.READ,
      readAt: new Date(),
    },
    { new: true, runValidators: true }
  );
  const notification = await Notification.findOne({ _id: id, user: userId });
  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }
  return notification.toObject() as INotification;
};

/**
 * Mark all notifications as read for a user
 */
export const markAllNotificationsAsReadService = async (userId: string): Promise<void> => {
  await Notification.updateMany(
    { user: userId, status: { $ne: NotificationStatus.READ } },
    {
      status: NotificationStatus.READ,
      readAt: new Date(),
    }
  );
};

/**
 * Delete notification
 */
export const deleteNotificationService = async (
  id: string,
  userId: string
): Promise<INotification> => {
  const notification = await Notification.findOne({ _id: id, user: userId });
  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }
  await Notification.deleteOne({ _id: id, user: userId });
  return notification.toObject() as INotification;
};

/**
 * Get unread notification count for a user
 */
export const getUnreadNotificationCountService = async (userId: string): Promise<number> => {
  const count = await Notification.countDocuments({
    user: userId,
    status: { $ne: NotificationStatus.READ },
  });
  return count;
};

/**
 * Send service approval notification
 */
export const sendServiceApprovedNotification = async (
  userId: string,
  serviceId: string,
  serviceName: string
): Promise<INotification> => {
  return await createNotificationService({
    userId,
    type: NotificationType.SERVICE_APPROVED,
    title: "Service Approved!",
    message: `Your service "${serviceName}" has been approved and is now live.`,
    data: {
      service_id: serviceId,
      service_name: serviceName,
      action: "view_service",
    },
  });
};

/**
 * Send service rejection notification
 */
export const sendServiceRejectedNotification = async (
  userId: string,
  serviceId: string,
  serviceName: string,
  reason: string
): Promise<INotification> => {
  return await createNotificationService({
    userId,
    type: NotificationType.SERVICE_REJECTED,
    title: "Service Update Required",
    message: `Your service "${serviceName}" needs updates before approval.`,
    data: {
      service_id: serviceId,
      service_name: serviceName,
      reason: reason,
      action: "edit_service",
    },
  });
};

/**
 * Send new request notification
 */
export const sendNewRequestNotification = async (
  userId: string,
  requestId: string,
  customerName: string
): Promise<INotification> => {
  return await createNotificationService({
    userId,
    type: NotificationType.NEW_REQUEST,
    title: "New Service Request",
    message: `You have a new service request from ${customerName}.`,
    data: {
      request_id: requestId,
      customer_name: customerName,
      action: "view_request",
    },
  });
};

/**
 * Send payment received notification
 */
export const sendPaymentReceivedNotification = async (
  userId: string,
  amount: number,
  currency: string,
  transactionId: string
): Promise<INotification> => {
  return await createNotificationService({
    userId,
    type: NotificationType.PAYMENT_RECEIVED,
    title: "Payment Received",
    message: `You received a payment of ${currency} ${amount.toFixed(2)}.`,
    data: {
      amount: amount,
      currency: currency,
      transaction_id: transactionId,
      action: "view_payment",
    },
  });
}; 