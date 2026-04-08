import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Tailwind,
} from "@react-email/components";

const PasswordResetEmail = (props: {
  userEmail: string;
  resetLink: string;
  expiryTime: string;
}) => {
  const { userEmail, resetLink, expiryTime } = props;

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Reset your RideRescue AutoLink password</Preview>
      <Tailwind>
        <Body className="bg-gray-100 font-sans py-[40px]">
          <Container className="bg-white rounded-[8px] shadow-lg max-w-[600px] mx-auto">
            {/* Header */}
            <Section className="bg-[#EC8027] text-white text-center py-[32px] rounded-t-[8px]">
              <Heading className="text-[28px] font-bold m-0 mb-[8px]">RideRescue AutoLink</Heading>
              <Text className="text-[16px] m-0 opacity-90">Password Reset Request</Text>
            </Section>

            {/* Main Content */}
            <Section className="px-[32px] py-[40px]">
              <Heading className="text-[24px] font-bold text-[#282828] mb-[24px] mt-0">
                Reset Your Password
              </Heading>

              <Text className="text-[16px] text-[#282828] mb-[24px] leading-[24px]">Hi there,</Text>

              <Text className="text-[16px] text-[#282828] mb-[24px] leading-[24px]">
                We received a request to reset the password for your RideRescue AutoLink account
                associated with <strong>{userEmail}</strong>.
              </Text>

              <Text className="text-[16px] text-[#282828] mb-[32px] leading-[24px]">
                Click the button below to create a new password:
              </Text>

              {/* Reset Button */}
              <Section className="text-center mb-[32px]">
                <Button
                  href={resetLink}
                  className="bg-[#EC8027] text-white px-[32px] py-[16px] rounded-[8px] text-[16px] font-semibold no-underline box-border inline-block"
                >
                  Reset Password
                </Button>
              </Section>

              <Text className="text-[14px] text-[#666666] mb-[24px] leading-[20px]">
                Or copy and paste this link into your browser:
              </Text>

              <Text className="text-[14px] text-[#EC8027] mb-[32px] leading-[20px] word-break-all">
                {resetLink}
              </Text>

              {/* Security Notice */}
              <Section className="bg-[#f8f9fa] border-l-[4px] border-[#EC8027] p-[20px] mb-[32px] rounded-r-[4px]">
                <Text className="text-[14px] text-[#282828] mb-[12px] font-semibold">
                  Security Notice:
                </Text>
                <Text className="text-[14px] text-[#666666] mb-[8px] leading-[20px]">
                  • This link will expire in {expiryTime}
                </Text>
                <Text className="text-[14px] text-[#666666] mb-[8px] leading-[20px]">
                  • If you didn't request this reset, please ignore this email
                </Text>
                <Text className="text-[14px] text-[#666666] m-0 leading-[20px]">
                  • For security, never share this link with anyone
                </Text>
              </Section>

              <Text className="text-[16px] text-[#282828] mb-[8px] leading-[24px]">
                Need help? Contact our support team at{" "}
                <Link href="mailto:support@riderescue.com" className="text-[#EC8027] no-underline">
                  support@riderescue.com
                </Link>
              </Text>
            </Section>

            {/* Footer */}
            <Section className="bg-[#f8f9fa] px-[32px] py-[24px] rounded-b-[8px] border-t border-gray-200">
              <Text className="text-[12px] text-[#666666] text-center mb-[8px]">
                © 2025 RideRescue AutoLink. All rights reserved.
              </Text>
              <Text className="text-[12px] text-[#666666] text-center m-0">
                123 Rescue Street, Nairobi, Kenya |{" "}
                <Link href="#" className="text-[#666666] no-underline">
                  Unsubscribe
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

PasswordResetEmail.PreviewProps = {
  userEmail: "peteralidante254@gmail.com",
  resetLink: "https://app.riderescue.com/reset-password?token=abc123xyz789",
  expiryTime: "24 hours",
};

export default PasswordResetEmail;
