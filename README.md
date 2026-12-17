# MannyGram — Social Media Platform

A full-stack social platform built with Next.js and TypeScript: authentication, feeds, stories, reels, real-time messaging and notifications, with anti-abuse hardening.

**Live:** https://manny-gram.vercel.app/

## Stack
Next.js · TypeScript · React · NextAuth · MongoDB · Prisma · Pusher (real-time) · Cloudinary · Tailwind CSS

## Features
- Email and Google OAuth sign-in (NextAuth), protected routes
- Home feed, explore/discover, stories and reels
- Real-time direct messaging and notifications (Pusher)
- Profiles, followers/following, post creation with image upload (Cloudinary)

## Security design
- **Authentication:** NextAuth with OAuth providers; session secrets held only in environment variables
- **Authorization:** protected routes and API checks so users can only act on their own content and conversations
- **Anti-abuse hardening:** input validation on API routes, content moderation pipeline
- **Secrets hygiene:** only `.env.example` with placeholder values is committed; real credentials are gitignored
- Reviewed against OWASP Top 10 risks

## Run locally
npm install, copy .env.example to .env.local with your own MongoDB, OAuth, Pusher and Cloudinary credentials, then npm run dev.

## Author
Munirudeen Abdulrasak — Application Security Engineer & Full-Stack Developer
Portfolio: https://cybmanager-portfolio.vercel.app · GitHub: https://github.com/Manager30
