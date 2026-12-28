# JAGMAAN — Web Development & AI Automation Portfolio

A dark-themed, futuristic, responsive personal portfolio and digital agency showcase built for **JAGMAAN** (`BUILD. AUTOMATE. GROW.`).

## Quick Preview
Open `index.html` directly in any modern browser — no build step or `npm install` required.

## Customize Your Contact Info & Social Links
Edit a single file: `js/config.js`
- `email`: Your real business email address
- `whatsappNumber`: Country code + phone digits (no `+` or spaces, e.g. `919876543210`)
- `whatsappDisplay`: Formatted display phone number
- `socials`: Your GitHub, LinkedIn, Instagram, and X profile links

## Bundle Images for Deployment (Netlify / Vercel / GitHub Pages)
Right now, `js/config.js` points directly to the generated images inside the conversation folder so local preview works immediately.

Before uploading this folder to hosting, run:
```powershell
.\copy-assets.ps1
```
This copies all 7 generated images into `./assets/` and sets `useLocalAssets: true` in `js/config.js` so the entire `jagmaan-portfolio` folder becomes 100% self-contained.

## Included Sections & Features
- **Sticky Glass Navbar** with custom SVG+text `JAGMAAN` wordmark, smooth scroll, active section tracking, glowing `"Let's Talk"` CTA, and animated mobile hamburger drawer.
- **Hero Section** with pulsing availability badge, gradient typography, 4 highlight cards, and an interactive 3D-tilt developer & AI workspace visual.
- **About Me** featuring developer profile card, core stack pills, and 4 numbered capability cards (`01`–`04`).
- **Services** with interactive business-type switcher (`Restaurants & Cafés`, `Gyms & Fitness`, `Coaching Centres`, `Shops & Brands`) and direct service pre-fill CTAs.
- **Projects Showcase** with category filters, 6 bespoke showcase concepts, and accessible case-study detail modal.
- **AI Automation Interactive Lab** with 4 business scenarios, animated 5-step pipeline simulation, interactive WhatsApp/AI demo chat (with quick prompts and custom input), and live Google Sheets row sync preview.
- **Contact Section** with copy-email button, real-time form validation, and instant WhatsApp & Email brief generation.
