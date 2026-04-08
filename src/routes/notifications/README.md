# Notification System Documentation

## Overview

The notification system provides real-time push notifications to users through OneSignal integration. It supports various notification types for different events in the application.

## Features

- **Real-time Push Notifications**: Using OneSignal for instant delivery
- **Multiple Notification Types**: Service approvals, booking updates, payments, etc.
- **User Management**: Mark as read, delete, bulk operations
- **Rich Data**: Additional context data for each notification
- **Status Tracking**: Sent, delivered, read status tracking

## Notification Types

| Type | Description | Triggered When |
|------|-------------|----------------|
| `service_approved` | Service approval notification | Service is approved by admin |
| `service_rejected` | Service rejection notification | Service is rejected by admin |
| `new_request` | New booking request | Customer creates booking |
| `payment_received` | Payment confirmation | Payment is received |
| `booking_status_update` | Booking status change | Booking status is updated |
| `system_message` | System announcements | System maintenance, updates |

## API Endpoints

### Get User Notifications
```
GET /notifications
Authorization: Bearer <token>
Query Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 10)
- status: Filter by status (sent, read, unread)
- type: Filter by notification type
- startDate: Filter from date
- endDate: Filter to date
```

### Get Unread Count
```
GET /notifications/unread-count
Authorization: Bearer <token>
```

### Get Notification by ID
```
GET /notifications/:id
Authorization: Bearer <token>
```

### Mark as Read
```
PATCH /notifications/:id/read
Authorization: Bearer <token>
```

### Mark All as Read
```
PATCH /notifications/mark-all-read
Authorization: Bearer <token>
```

### Delete Notification
```
DELETE /notifications/:id
Authorization: Bearer <token>
```

### Create Notification (Admin/System)
```
POST /notifications
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user_id",
  "type": "notification_type",
  "title": "Notification Title",
  "message": "Notification message",
  "data": {
    "key": "value"
  }
}
```

## Setup Instructions

### 1. Environment Variables

Add these to your `.env` file:

```env
# OneSignal Configuration
ONESIGNAL_APP_ID=your_onesignal_app_id
ONESIGNAL_REST_API_KEY=your_onesignal_rest_api_key
ONESIGNAL_USER_AUTH_KEY=your_onesignal_user_auth_key

# Notification Settings
NOTIFICATION_BATCH_SIZE=100
NOTIFICATION_RETRY_ATTEMPTS=3
```

### 2. OneSignal Setup

1. Create a OneSignal account at [onesignal.com](https://onesignal.com)
2. Create a new app for your project
3. Get your App ID and REST API Key from the OneSignal dashboard
4. Configure your app for push notifications

### 3. Database Schema

The notification system uses MongoDB with the following schema:

```javascript
{
  _id: ObjectId,
  user: ObjectId, // Reference to User
  type: String, // NotificationType enum
  title: String,
  message: String,
  data: Object, // Additional context data
  status: String, // NotificationStatus enum
  externalUserId: String, // OneSignal external user ID
  playerId: String, // OneSignal player ID
  sentAt: Date,
  deliveredAt: Date,
  readAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Integration with Other Services

### Booking System Integration

The booking system automatically sends notifications:

1. **New Booking Created**: Notifies service provider
2. **Booking Status Updated**: Notifies customer

```javascript
// Example: Booking status update
await notificationService.createNotificationService({
  userId: booking.user._id.toString(),
  type: NotificationType.BOOKING_STATUS_UPDATE,
  title: "Booking Accepted",
  message: "Your service request has been accepted",
  data: {
    booking_id: booking._id.toString(),
    status: "accepted",
    service_name: "AutoCare Pro"
  }
});
```

### Service System Integration

The service system sends notifications for:

1. **Service Approval**: Notifies service provider
2. **Service Rejection**: Notifies service provider with reasons

## Testing

### Using REST Client

1. Use the provided `rest.http` file for testing
2. Replace placeholder values with actual IDs
3. Test all notification types and operations

### Manual Testing

```bash
# Test notification creation
curl -X POST http://localhost:5000/notifications \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "type": "system_message",
    "title": "Test Notification",
    "message": "This is a test notification"
  }'

# Test getting notifications
curl -X GET http://localhost:5000/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Automated Testing

```javascript
// Example test case
describe('Notification System', () => {
  it('should create notification for new booking', async () => {
    const booking = await createTestBooking();
    const notifications = await getNotificationsForUser(booking.service.user);
    
    expect(notifications).toHaveLength(1);
    expect(notifications[0].type).toBe('new_request');
  });
});
```

## Flutter Integration

### App Provider Setup

The Flutter app integrates with the notification system through the `AppProvider`:

```dart
// Initialize OneSignal
await OneSignalService.initialize();

// Subscribe to notifications
ref.read(appNotifierProvider.notifier).subscribeToNotifications();

// Handle notification taps
ref.read(appNotifierProvider.notifier).handleNotificationTap(notification);
```

### UI Components

- **TopActions Widget**: Shows notification badge with unread count
- **NotificationList Widget**: Displays notifications with swipe-to-dismiss
- **Real-time Updates**: Automatically refreshes when new notifications arrive

## Error Handling

### Common Issues

1. **OneSignal Connection Failed**
   - Check API keys and app ID
   - Verify network connectivity
   - Check OneSignal service status

2. **Notification Not Delivered**
   - Verify user has OneSignal player ID
   - Check notification permissions
   - Review OneSignal delivery logs

3. **Database Errors**
   - Check MongoDB connection
   - Verify schema validation
   - Review error logs

### Logging

The system logs all notification activities:

```javascript
console.log(`Notification sent to user ${userId} for ${type}`);
console.error('Error notifying user:', error);
```

## Performance Considerations

1. **Batch Processing**: Process notifications in batches for better performance
2. **Rate Limiting**: Implement rate limiting for notification creation
3. **Caching**: Cache frequently accessed notification data
4. **Cleanup**: Regularly clean up old notifications

## Security

1. **Authentication**: All endpoints require valid JWT tokens
2. **Authorization**: Users can only access their own notifications
3. **Input Validation**: All inputs are validated and sanitized
4. **Rate Limiting**: Prevent abuse through rate limiting

## Monitoring

### Key Metrics

- Notification delivery rate
- Read rate by notification type
- Error rates
- Response times

### Health Checks

```bash
# Check notification service health
curl -X GET http://localhost:5000/health/notifications
```

## Troubleshooting

### Debug Mode

Enable debug logging:

```javascript
process.env.NODE_ENV = 'development';
process.env.DEBUG = 'notifications:*';
```

### Common Solutions

1. **Notifications not appearing**: Check OneSignal configuration
2. **Badge count wrong**: Refresh notification count manually
3. **Real-time updates not working**: Check WebSocket connection
4. **Performance issues**: Implement pagination and caching

## Support

For issues and questions:

1. Check the logs for error messages
2. Verify OneSignal configuration
3. Test with the provided REST examples
4. Review the Flutter integration code

## Future Enhancements

1. **Rich Notifications**: Support for images and actions
2. **Scheduled Notifications**: Send notifications at specific times
3. **Notification Templates**: Reusable notification templates
4. **Analytics**: Detailed notification analytics and insights
5. **Multi-language Support**: Internationalization for notifications 