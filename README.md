# LifeOS — Onboarding & Authentication Flow

Premium mobile onboarding experience for **LifeOS**, a futuristic AI-powered life operating system.

## Design Language

Inspired by Apple HIG, Material 3, Notion, Linear, OpenAI, and Arc Browser.

| Token | Value |
|-------|-------|
| Primary | `#2563EB` |
| Background | `#FFFFFF` |
| Cards | `#F9FAFB` |
| Typography | `#111827` |
| Corner radius | 16–20px |
| Shadows | Soft only |

## Screens

| # | Screen | Route | Description |
|---|--------|-------|-------------|
| 1 | Splash | `/` | Animated logo, tagline, loading dots |
| 2 | Welcome | `/welcome` | Create Account / Log In / Continue without account |
| 3 | Create Account | `/create-account` | Form + Google/Apple social login |
| 4 | Email Verification | `/verify-email` | 6-digit OTP with resend timer |
| 5 | Login | `/login` | Email/password + Google |
| 6 | Setup | `/setup` | **"Let's build your LifeOS."** — progress bar at 10% |

## Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `w` for web preview.

## Flow

```
Splash (2.8s) → Welcome → Create Account → Verify Email → Setup
                      └→ Login ─────────────────────────→ Setup
                      └→ Continue without account ─────→ Setup
```

## UX Features

- One-thumb reachable layout
- 52px minimum touch targets
- Haptic feedback on interactions
- Reanimated micro-animations
- Keyboard-aware forms
- Accessibility labels on all inputs
- No clutter, no popups, no ads

## Project Structure

```
app/
  index.tsx          # Splash
  welcome.tsx        # Welcome
  create-account.tsx # Sign up
  verify-email.tsx   # OTP verification
  login.tsx          # Sign in
  setup.tsx          # Post-auth "build your LifeOS"
components/
  LifeOSLogo.tsx     # Animated brand mark
  Button.tsx         # Primary / secondary / ghost / social
  Input.tsx          # Form fields with focus states
  ScreenContainer.tsx
constants/
  theme.ts           # Design tokens
```
