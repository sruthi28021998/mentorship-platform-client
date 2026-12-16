# 1-on-1 Mentorship Platform - Client

Real-time mentor–student live coding sessions.

- Live URL: https://mentorship-platform-client-pink.vercel.app
- Server repo: https://github.com/sruthi28021998/mentorship-platform-server.git
- Demo video: <your-link>

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Mentor | kiran.mentor@test.com | Mentor@2145 |
| Student | ravi.student@test.com | Student@3187 |

How to try it:
1. Log in as the mentor, create a session and click **Copy invite link**.
2. Open the live URL in an **incognito window** and log in as the student.
3. Paste the invite link in the **Join** box.

The server runs on a free plan, so the first load can take up to 60 seconds.

## Features
- Login / signup with Mentor and Student roles
- Create session (mentor) and join via link (student)
- Shared Monaco editor with language selection (Socket.io)
- Session chat with timestamps
- 1-on-1 WebRTC video with mic/camera toggle

## Tech Stack
Next.js (TypeScript) · Tailwind CSS · Monaco Editor · Socket.io · WebRTC · Supabase

## Screenshots

Click any screenshot to open it in full size.

### Login
[![Login](screenshots/login.png)](screenshots/login.png)

### Mentor Dashboard
[![Dashboard](screenshots/dashboard.png)](screenshots/dashboard.png)

### Live Session (Editor + Chat + Video)
[![Session](screenshots/session.png)](screenshots/session.png)

### Screenshot links
- [Login](screenshots/login.png)
- [Dashboard](screenshots/dashboard.png)
- [Session](screenshots/session.png)

## Setup
1. Create `.env.local` with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and NEXT_PUBLIC_API_URL
2. `npm install`
3. `npm run dev`
4. Open http://localhost:3000

## Scope
No recording, group calls or screen sharing. Uses free public STUN servers.