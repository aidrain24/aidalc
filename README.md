# aidra.in

Personal portfolio website for Aidrain Alcantara — RM / Technician at OSE,
Taiwan, with previous experience as a Junior Zoho Developer. A personal
record of work, background, and tools — not a job-application site.

Live site: [www.aidra.in](https://www.aidra.in)

## Tech stack

- Next.js 14 (App Router) and React 18
- TypeScript and Tailwind CSS
- Framer Motion for subtle reveal animations
- React Hook Form and EmailJS for the contact form
- Deployed on Vercel (with Vercel Analytics and Speed Insights)

## Getting started

```bash
git clone https://github.com/aidrain24/aidalc.git
cd aidalc
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Environment variables

The contact form sends through EmailJS. Create a `.env.local` file (never
commit it) with:

```bash
NEXT_PUBLIC_SERVICE_ID=
NEXT_PUBLIC_TEMPLATE_ID=
NEXT_PUBLIC_PUBLIC_KEY=
NEXT_PUBLIC_CRISP_WEBSITE_ID=
```

The same variables must be set in the Vercel project for the live form and
chat to work.

## Live chat (Crisp)

Visitor chat uses [Crisp](https://crisp.chat) (free plan). The widget is
loaded by `app/components/ui/CrispChat.tsx` and only appears when
`NEXT_PUBLIC_CRISP_WEBSITE_ID` is set — without it, no chat bubble is
rendered. The bubble is hidden on `/contactme` so the QR finder page stays
focused on the contact buttons.

To set it up:

1. Create a free Crisp workspace for aidra.in at
   [crisp.chat](https://crisp.chat).
2. In Crisp, go to **Settings → Workspace → Information** (or
   **Setup & Integrations → Chatbox setup instructions**) and copy the
   **Website ID** shown there.
3. Add it as `NEXT_PUBLIC_CRISP_WEBSITE_ID` in `.env.local` for local
   development, and in the Vercel project (**Settings → Environment
   Variables**) for production, then redeploy.
4. Install the Crisp mobile app and enable notifications to get alerted
   when a visitor writes, and reply from your phone.

## Scripts

```bash
npm run dev        # start the development server
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (Next.js config)
npm run typecheck  # TypeScript, no emit
```

## Project structure

- `app/` — routes, layout, global styles, fonts
- `app/components/` — header, hero, work, about, contact/footer, shared UI
- `app/data/site.ts` — navigation, social links, certificates, timeline data
- `app/hooks/` — shared hooks (active-section tracking)
- `contexts/` — active-section context for the header navigation
- `public/` — images and icons used by the site
