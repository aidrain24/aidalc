# aidra.in

Personal portfolio website for Aidrain Alcantara — RM / Technician at OSE,
Taiwan, with previous experience as a Junior Zoho Developer. Open to remote
Zoho freelance or part-time work.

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
```

The same variables must be set in the Vercel project for the live form to
work.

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
