# Notification System Setup

This document explains how to set up and use the notification system with OneSignal integration.

## Prerequisites

1. **OneSignal Account**: Create an account at [OneSignal](https://onesignal.com)
2. **OneSignal App**: Create a new app in OneSignal dashboard
3. **REST API Key**: Get your REST API key from OneSignal dashboard

## Installation

### 1. Install Dependencies

```bash
npm install onesignal-node
```

### 2. Environment Variables

Add the following to your `.env` file:

```env
# OneSignal Configuration
ONESIGNAL_APP_ID=265c7eec-d1f5-4bd2-8a15-629eb0970f7d
ONESIGNAL_REST_API_KEY=YOUR_REST_API_KEY_HERE
```

### 3. Update Main App Routes

Add the notification routes to your main app file (`src/index.ts` or `src/app.ts`):

```typescript
import notificationRoutes from "./routes/notifications/routes";

// Add this line to your routes
app.use("/api/notifications", notificationRoutes);
```

## Usage

### Automatic Notifications

The system automatically sends notifications when:

1. **Service Approval**: When a service status is changed to "approved"
2. **Service Rejection**: When a service status is changed to "rejected"

### Manual Notifications

You can manually send notifications using the API endpoints:

#### Send Service Approval Notification

```bash
POST /api/notifications/service-approved
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN

{
  "userId": "USER_ID_HERE",
  "serviceId": "SERVICE_ID_HERE",
  "serviceName": "John's Auto Repair"
}
```

#### Send Service Rejection Notification

```bash
POST /api/notifications/service-rejected
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN

{
  "userId": "USER_ID_HERE",
  "serviceId": "SERVICE_ID_HERE",
  "serviceName": "John's Auto Repair",
  "reason": "Missing required documents"
}
```

#### Send New Request Notification

```bash
POST /api/notifications/new-request
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN

{
  "userId": "SERVICE_PROVIDER_ID_HERE",
  "requestId": "REQUEST_ID_HERE",
  "customerName": "John Doe"
}
```

#### Send Payment Notification

```bash
POST /api/notifications/payment-received
Content-Type: application/json
Authorization: Bearer YOUR_JWT_TOKEN

{
  "userId": "USER_ID_HERE",
  "amount": 5000,
  "currency": "KES",
  "transactionId": "TXN_123456789"
}
```

### Get User Notifications

```bash
GET /api/notifications
Authorization: Bearer YOUR_JWT_TOKEN
```

### Get Unread Count

```bash
GET /api/notifications/unread-count
Authorization: Bearer YOUR_JWT_TOKEN
```

### Mark as Read

```bash
PATCH /api/notifications/:id/read
Authorization: Bearer YOUR_JWT_TOKEN
```

### Mark All as Read

```bash
PATCH /api/notifications/mark-all-read
Authorization: Bearer YOUR_JWT_TOKEN
```

## Integration with Services

The notification system is automatically integrated with the service approval/rejection process. When you update a service status, notifications are sent automatically:

```typescript
// In your service controller
export const updateServiceStatus = catchAsyncError(async (req: Request, res: Response) => {
  const { status } = req.body;
  
  const service = await serviceService.updateServiceStatusService(req.params.id, status);
  
  // Notifications are sent automatically based on status
  if (status === 'approved') {
    // Service approval notification sent automatically
  } else if (status === 'rejected') {
    // Service rejection notification sent automatically
  }
  
  ApiResponse.success(res, { service }, "Service status updated successfully");
});
```

## Database Schema

The notification system creates a `notifications` collection with the following structure:

```typescript
interface INotification {
  _id: string;
  user: ObjectId; // User ID
  type: NotificationType; // Type of notification
  title: string; // Notification title
  message: string; // Notification message
  data?: Record<string, any>; // Additional data
  status: NotificationStatus; // SENT, DELIVERED, READ, FAILED
  externalUserId: string; // OneSignal external user ID
  playerId?: string; // OneSignal player ID
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

## Notification Types

- `service_approved`: Service has been approved
- `service_rejected`: Service has been rejected
- `new_request`: New service request received
- `payment_received`: Payment received
- `service_update`: Service information updated
- `system_message`: System-wide message

## Testing

### Test Notification Sending

1. Use the REST API endpoints to send test notifications
2. Check the OneSignal dashboard for delivery status
3. Verify notifications are received in the Flutter app

### Test Database Storage

1. Check that notifications are stored in the database
2. Verify notification status updates correctly
3. Test notification retrieval and filtering

## Error Handling

The system includes comprehensive error handling:

- OneSignal API errors are logged and handled gracefully
- Database errors are caught and reported
- Invalid user IDs are validated before sending
- Failed notifications are marked with appropriate status

## Security

- All notification endpoints require authentication
- User can only access their own notifications
- Admin endpoints for sending notifications require proper authorization
- OneSignal API keys are stored securely in environment variables

## Monitoring

Monitor notification delivery through:

1. **OneSignal Dashboard**: Track delivery rates and engagement
2. **Application Logs**: Check for errors and success messages
3. **Database**: Monitor notification storage and status updates

## Troubleshooting

### Common Issues

1. **Notifications not sending**
   - Check OneSignal API key is correct
   - Verify user ID exists and is valid
   - Check OneSignal app ID matches

2. **Notifications not received**
   - Verify Flutter app is properly configured
   - Check user is subscribed to OneSignal
   - Verify notification permissions

3. **Database errors**
   - Check MongoDB connection
   - Verify notification schema
   - Check for validation errors

### Debug Information

Enable debug logging by setting:

```env
NODE_ENV=development
```

This will provide detailed logs for notification sending and database operations. 