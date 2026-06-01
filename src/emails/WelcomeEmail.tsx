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
} from '@react-email/components'

interface WelcomeEmailProps {
  username: string
  name: string
}

export default function WelcomeEmail({ username, name }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to Mannygram - Where Magic Happens ✨</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header with Gradient */}
          <Section style={header}>
            <div style={logoContainer}>
              <div style={logo}>M</div>
            </div>
            <Heading style={h1}>MANNYGRAM</Heading>
            <Text style={tagline}>The Most Enchanting Social Experience</Text>
          </Section>

          {/* Main Content */}
          <Section style={content}>
            <Heading style={h2}>Welcome, {name}! 🎉</Heading>
            
            <Text style={paragraph}>
              We are absolutely <strong>delighted</strong> to welcome you to the Mannygram community! 
              Your journey into the most extraordinary social platform begins now.
            </Text>

            <Text style={paragraph}>
              As <span style={highlight}>@{username}</span>, you&apos;ve joined a community of creators, 
              dreamers, and innovators who are shaping the future of social connection.
            </Text>

            {/* Features Section */}
            <Section style={featuresBox}>
              <Heading style={h3}>✨ What Awaits You:</Heading>
              
              <div style={feature}>
                <Text style={featureTitle}>🚀 Share Your Story</Text>
                <Text style={featureText}>
                  Create stunning posts, share captivating reels, and express yourself like never before.
                </Text>
              </div>

              <div style={feature}>
                <Text style={featureTitle}>🌟 Connect Authentically</Text>
                <Text style={featureText}>
                  Engage with like-minded individuals and build meaningful relationships.
                </Text>
              </div>

              <div style={feature}>
                <Text style={featureTitle}>🎨 Discover Magic</Text>
                <Text style={featureText}>
                  Explore trending content, breaking news, sports updates, and entertainment from around the globe.
                </Text>
              </div>

              <div style={feature}>
                <Text style={featureTitle}>💬 Real-Time Conversations</Text>
                <Text style={featureText}>
                  Connect instantly with our beautiful messaging system designed for seamless communication.
                </Text>
              </div>
            </Section>

            {/* CTA Button */}
            <Section style={buttonContainer}>
              <Button style={button} href="https://mannygram.com">
                Start Your Journey ✨
              </Button>
            </Section>

            <Text style={paragraph}>
              Your profile is ready. Your audience awaits. Let&apos;s make some magic happen! 🎭
            </Text>

            <Hr style={hr} />

            {/* Tips Section */}
            <Heading style={h3}>🎯 Quick Tips to Get Started:</Heading>
            <ul style={list}>
              <li style={listItem}>Complete your profile with a stunning bio and profile picture</li>
              <li style={listItem}>Follow your favorite creators and topics</li>
              <li style={listItem}>Share your first post and let the world know you&apos;ve arrived</li>
              <li style={listItem}>Explore trending content and join the conversation</li>
              <li style={listItem}>Turn on notifications to never miss a moment</li>
            </ul>

            <Hr style={hr} />

            {/* Footer */}
            <Text style={footer}>
              Questions? We&apos;re here to help! Reply to this email or visit our{' '}
              <Link href="https://mannygram.com/help" style={link}>
                Help Centre
              </Link>
              .
            </Text>

            <Text style={footer}>
              With warmth and excitement,
              <br />
              <strong>The Mannygram Team</strong> 💜
            </Text>

            <Hr style={hr} />

            <Text style={footerSmall}>
              You&apos;re receiving this because you created an account at Mannygram.
              <br />
              © 2026 Mannygram. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// Styles
const main = {
  backgroundColor: '#0a0a0a',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
}

const container = {
  margin: '0 auto',
  padding: '20px 0',
  maxWidth: '600px',
}

const header = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  borderRadius: '16px 16px 0 0',
  padding: '40px 20px',
  textAlign: 'center' as const,
}

const logoContainer = {
  marginBottom: '20px',
}

const logo = {
  display: 'inline-block',
  width: '60px',
  height: '60px',
  borderRadius: '50%',
  background: 'rgba(255,255,255,0.2)',
  lineHeight: '60px',
  fontSize: '32px',
  fontWeight: '900',
  color: '#ffffff',
  textAlign: 'center' as const,
  border: '3px solid rgba(255,255,255,0.3)',
}

const h1 = {
  color: '#ffffff',
  fontSize: '32px',
  fontWeight: '900',
  margin: '0 0 8px',
  letterSpacing: '2px',
}

const tagline = {
  color: 'rgba(255,255,255,0.9)',
  fontSize: '14px',
  fontWeight: '500',
  margin: '0',
  letterSpacing: '1px',
}

const content = {
  backgroundColor: '#ffffff',
  borderRadius: '0 0 16px 16px',
  padding: '40px',
}

const h2 = {
  color: '#1a1a1a',
  fontSize: '28px',
  fontWeight: '900',
  margin: '0 0 20px',
}

const h3 = {
  color: '#1a1a1a',
  fontSize: '20px',
  fontWeight: '800',
  margin: '30px 0 20px',
}

const paragraph = {
  color: '#404040',
  fontSize: '16px',
  lineHeight: '28px',
  margin: '0 0 16px',
}

const highlight = {
  backgroundColor: '#f3e8ff',
  padding: '2px 8px',
  borderRadius: '4px',
  fontWeight: '700',
  color: '#6d28d9',
}

const featuresBox = {
  backgroundColor: '#f9fafb',
  borderRadius: '12px',
  padding: '24px',
  margin: '24px 0',
  border: '2px solid #e5e7eb',
}

const feature = {
  marginBottom: '20px',
}

const featureTitle = {
  fontSize: '16px',
  fontWeight: '700',
  color: '#1a1a1a',
  margin: '0 0 4px',
}

const featureText = {
  fontSize: '14px',
  color: '#6b7280',
  margin: '0',
  lineHeight: '22px',
}

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
}

const button = {
  backgroundColor: '#667eea',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: '700',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '16px 48px',
  boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)',
}

const list = {
  color: '#404040',
  fontSize: '15px',
  lineHeight: '26px',
  paddingLeft: '20px',
}

const listItem = {
  marginBottom: '12px',
}

const hr = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
}

const link = {
  color: '#667eea',
  textDecoration: 'underline',
  fontWeight: '600',
}

const footer = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '16px 0',
}

const footerSmall = {
  color: '#9ca3af',
  fontSize: '12px',
  lineHeight: '20px',
  margin: '16px 0',
  textAlign: 'center' as const,
}