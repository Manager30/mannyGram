import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
  Tailwind,
} from "@react-email/components";
import * as React from "react";

interface WelcomeEmailProps {
  name: string;
  username: string;
}

export const WelcomeEmail = ({
  name,
  username,
}: WelcomeEmailProps) => {
  const previewText = `Welcome to MannyGram, ${name}!`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="bg-white font-sans">
          <Container className="mx-auto py-5 px-0 w-[580px]">
            <Section className="bg-[#0a0a0a] p-10 rounded-3xl">
              <Heading className="text-white text-3xl font-black text-center mb-8">
                Welcome to MannyGram
              </Heading>
              <Text className="text-gray-300 text-lg leading-7">
                Hi {name},
              </Text>
              <Text className="text-gray-300 text-lg leading-7">
                Welcome to the most extraordinary social network in the UK. We're thrilled to have you join our community!
              </Text>
              <Section className="text-center mt-8 mb-8">
                <Button
                  className="bg-purple-600 rounded-full text-white text-lg font-bold py-4 px-8 no-underline"
                  href={`https://mannygram.vercel.app/profile/${username}`}
                >
                  View Your Profile
                </Button>
              </Section>
              <Text className="text-gray-400 text-sm leading-6">
                Start sharing your moments, following friends, and exploring what's happening around the world.
              </Text>
              <Hr className="border-gray-700 my-8" />
              <Text className="text-gray-500 text-xs text-center">
                © 2026 MannyGram UK. 123 Tech Square, London, United Kingdom.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default WelcomeEmail;
