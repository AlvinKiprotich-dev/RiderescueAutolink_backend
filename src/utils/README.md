# Email Service Documentation

## Overview

The email service provides a reusable solution for sending emails throughout the RideRescue application. It includes pre-built templates for common email types and a flexible service that can be extended for custom email needs.

## Features

- ✅ **Reusable Email Service**: Single service for all email operations
- ✅ **Pre-built Templates**: Password reset, welcome, and verification emails
- ✅ **TypeScript Support**: Full type safety and IntelliSense
- ✅ **Error Handling**: Comprehensive error handling and logging
- ✅ **Configuration Validation**: Connection testing and validation
- ✅ **Responsive Design**: Mobile-friendly email templates
- ✅ **Gmail Integration**: Optimized for Gmail SMTP

## Email Templates

### 1. Password Reset Email
```typescript
import { createPasswordResetTemplate } from "./email.templates";

const template = createPasswordResetTemplate(
  "user@example.com",
  "https://app.riderescue.com/reset-password?token=abc123",
  "24 hours"
);
```

### 2. Welcome Email
```typescript
import { createWelcomeTemplate } from "./email.templates";

const template = createWelcomeTemplate(
  "John Doe",
  "john@example.com"
);
```

### 3. Email Verification
```typescript
import { createEmailVerificationTemplate } from "./email.templates";

const template = createEmailVerificationTemplate(
  "user@example.com",
  "https://app.riderescue.com/verify-email?token=xyz789"
);
```

## Usage Examples

### Basic Email Sending
```typescript
import { emailService } from "./email.service";

// Send custom email
const result = await emailService.sendEmail({
  to: "user@example.com",
  subject: "Custom Subject",
  html: "<h1>Hello World</h1>",
  text: "Hello World"
});
```

### Using Templates
```typescript
import { emailService } from "./email.service";
import { createPasswordResetTemplate } from "./email.templates";

// Create template
const template = createPasswordResetTemplate(
  "user@example.com",
  "https://app.riderescue.com/reset-password?token=abc123"
);

// Send template email
const result = await emailService.sendTemplateEmail(
  "user@example.com",
  template
);
```

### Testing Configuration
```typescript
import { emailService } from "./email.service";

// Test email configuration
const isConfigured = await emailService.verifyConnection();
console.log("Email configured:", isConfigured);
```

## Environment Variables

Add these to your `.env` file:

```env
# Email Configuration (Gmail)
EMAIL_NAME=RideRescue AutoLink
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=exteamco@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL for reset links
FRONTEND_URL=https://app.riderescue.com
RESET_PASSWORD_PATH=reset-password
```

### Gmail Setup Instructions

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. **Use the App Password** in your `EMAIL_PASS` environment variable

## API Endpoints

### Forgot Password
```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "newPassword": "new-password-123"
}
```

## Security Features

- 🔒 **Token Expiration**: Reset tokens expire after 24 hours
- 🔒 **Secure Token Generation**: Uses crypto.randomBytes for secure tokens
- 🔒 **Password Validation**: Minimum 6 characters required
- 🔒 **Email Privacy**: Doesn't reveal if email exists or not
- 🔒 **Token Cleanup**: Tokens are cleared after use

## React Component

The password reset email template is also available as a React component:

```typescript
import PasswordResetEmail from './components/password-reset-email';

<PasswordResetEmail
  userEmail="user@example.com"
  resetLink="https://app.riderescue.com/reset-password?token=abc123"
  expiryTime="24 hours"
/>
```

## Error Handling

The service includes comprehensive error handling:

```typescript
try {
  const result = await emailService.sendTemplateEmail(email, template);
  if (result.success) {
    console.log("Email sent successfully");
  } else {
    console.error("Failed to send email:", result.message);
  }
} catch (error) {
  console.error("Email service error:", error);
}
```

## Testing

Use the test functions to verify your email configuration:

```typescript
import { testEmailService, testEmailConfiguration } from "./email.test";

// Test configuration
await testEmailConfiguration();

// Test email sending
await testEmailService();
```

## Customization

### Adding New Templates

1. Create a new template function in `email.templates.ts`:
```typescript
export const createCustomTemplate = (
  param1: string,
  param2: string
): EmailTemplate => {
  const html = `...`;
  const text = `...`;
  
  return {
    subject: "Custom Subject",
    html,
    text,
  };
};
```

2. Use the template:
```typescript
const template = createCustomTemplate("param1", "param2");
await emailService.sendTemplateEmail("user@example.com", template);
```

### Styling

All email templates use inline CSS for maximum compatibility across email clients. The templates are responsive and work on mobile devices.

## Troubleshooting

### Common Issues

1. **Email not sending**: Check your Gmail app password
2. **Invalid credentials**: Verify EMAIL_USER and EMAIL_PASS
3. **Connection timeout**: Check EMAIL_HOST and EMAIL_PORT
4. **TLS issues**: Gmail uses port 587 with TLS (not SSL)

### Gmail Specific Issues

1. **"Less secure app" error**: Use App Passwords instead of regular password
2. **Authentication failed**: Ensure 2FA is enabled and app password is correct
3. **Rate limiting**: Gmail has daily sending limits (500/day for regular accounts)

### Debug Mode

Enable debug logging by setting `NODE_ENV=development` in your environment variables.

## Configuration Details

### Gmail SMTP Settings
- **Host**: smtp.gmail.com
- **Port**: 587 (TLS) or 465 (SSL)
- **Security**: TLS (recommended) or SSL
- **Authentication**: OAuth2 or App Password

### Environment Variables Reference
- `EMAIL_NAME`: Display name for emails (default: "RideRescue AutoLink")
- `EMAIL_SERVICE`: Email service provider (default: "gmail")
- `EMAIL_HOST`: SMTP host (default: "smtp.gmail.com")
- `EMAIL_PORT`: SMTP port (default: 587)
- `EMAIL_USER`: Email address for sending
- `EMAIL_PASS`: App password or OAuth token
- `FRONTEND_URL`: Base URL for reset links
- `RESET_PASSWORD_PATH`: Path for reset password page 