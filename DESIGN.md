---
name: Estética CHILSBEL Design System
colors:
  surface: '#f5fafd'
  surface-dim: '#d6dbde'
  surface-bright: '#f5fafd'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4f7'
  surface-container: '#eaeff2'
  surface-container-high: '#e4e9ec'
  surface-container-highest: '#dee3e6'
  on-surface: '#171c1f'
  on-surface-variant: '#3f4850'
  inverse-surface: '#2c3134'
  inverse-on-surface: '#ecf1f4'
  outline: '#6f7881'
  outline-variant: '#bfc7d2'
  surface-tint: '#006497'
  primary: '#006193'
  on-primary: '#ffffff'
  primary-container: '#007bb9'
  on-primary-container: '#fdfcff'
  inverse-primary: '#92ccff'
  secondary: '#495f84'
  on-secondary: '#ffffff'
  secondary-container: '#bcd2fe'
  on-secondary-container: '#445a7f'
  tertiary: '#006767'
  on-tertiary: '#ffffff'
  tertiary-container: '#008283'
  on-tertiary-container: '#f3fffe'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cce5ff'
  primary-fixed-dim: '#92ccff'
  on-primary-fixed: '#001d31'
  on-primary-fixed-variant: '#004b73'
  secondary-fixed: '#d6e3ff'
  secondary-fixed-dim: '#b1c7f2'
  on-secondary-fixed: '#001b3d'
  on-secondary-fixed-variant: '#31476b'
  tertiary-fixed: '#56f9f9'
  tertiary-fixed-dim: '#26dcdd'
  on-tertiary-fixed: '#002020'
  on-tertiary-fixed-variant: '#004f50'
  background: '#f5fafd'
  on-background: '#171c1f'
  surface-variant: '#dee3e6'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
  space-xxl: 4rem
---

## Brand & Style

This design system establishes a clinical yet luxurious aesthetic for advanced dental cosmetic care. Rooted in three pillars—**Salud (Health), Belleza (Beauty), and Confianza (Trust)**—the visual tone combines surgical precision with boutique spa indulgence. 

The design style marries **Modern Clinical Minimalism** with **Luminous Glassmorphism**. Layouts leverage generous negative space, sparkling clean white backgrounds, and deep, grounding oceanic navy tones that communicate authority and medical competence. Secondary moments utilize vibrant cerulean gradients, soft atmospheric aqua halos, and pristine glass surfaces to evoke clarity, freshness, and cosmetic enhancement. The user experience is serene, reliable, and decidedly upscale.

## Colors

The color palette directly references sterile clinical purity elevated by premium cosmetic vitality:

- **Primary (`#0088CC` - Vivid Cerulean):** Represents modern health innovation and vitality. Used for primary CTAs, active highlights, key iconography, and dynamic focus states.
- **Secondary (`#052042` - Deep Navy Blue):** Represents institutional trust, depth, and medical permanence. Applied to primary typography, hero headers, structural navigational panels, and grounding card frames.
- **Tertiary (`#00D2D3` - Luminous Aqua/Cyan):** Represents pristine aesthetic brilliance and rejuvenation. Reserved for subtle accent glints, badges, secondary button hover glows, and gradient terminations.
- **Neutral (`#F4F9FC` - Clean Mint-Tinted White):** A specialized background tint that softens glare while maintaining a sterile, ultra-hygienic atmosphere. Paired with pure `#FFFFFF` card layers to construct clean dimensionality.

### Semantic & Surface Intent
- **Canvas Base:** `#F4F9FC`
- **Surface Elevation 1 (Cards & Modals):** `#FFFFFF`
- **Surface Elevation 2 (Subtle Infills & Table Headers):** `#EAF4F9`
- **Text Primary:** `#052042`
- **Text Muted:** `#5B7591`
- **Accent Glow Gradient:** Linear gradient from `#0088CC` to `#00D2D3`

## Typography

**Plus Jakarta Sans** is the single typographic voice across headlines, body copy, and UI controls. Its contemporary geometric geometry balances clinical clarity with friendly, approachable human curves. 

- **Display & Headlines:** Set in bold and extrabold weights with slight negative tracking to deliver punchy, confident value propositions.
- **Service Listings & Titles:** Medium and semibold weights retain high legibility even when coupled with medical icons and badge indicators.
- **Body & Captions:** Ample line heights (1.5x) prevent cognitive fatigue when reviewing procedure explanations, patient instructions, or clinical certifications.
- **Brand Subtitles & Micro-badges:** Employ uppercase letter-spacing (`0.04em` to `0.08em`) to echo high-end aesthetic clinic branding.

## Layout & Spacing

The design system implements a flexible 12-column responsive grid on desktop and tablet, converting to a single or dual-column flow on mobile viewports.

- **Grid Architecture:** 
  - **Desktop (1200px+):** 12 columns, 24px gutters, max-width 1280px with 48px outer canvas margin.
  - **Tablet (768px - 1199px):** 8 columns, 20px gutters, 32px canvas margins.
  - **Mobile (Below 768px):** 4 columns, 16px gutters, 20px canvas margins.
- **Rhythm & Density:** Spacious and relaxed. Medical aesthetic platforms benefit from high negative space around treatment packages, consultation booking funnels, and before/after comparisons to instill calm confidence.
- **Stacking Sequences:** Vertical page sections leverage `space-xxl` separation to present distinct conceptual zones (e.g., Services, Specialists, Testimonials, Emergency Callout).

## Elevation & Depth

Visual hierarchy uses **Luminous Ambient Depth** rather than harsh physical drop shadows, conveying high-tech sterility and polished cleanliness.

- **Level 0 (Flat Canvas):** `#F4F9FC` tinted neutral foundation.
- **Level 1 (Card & List Elements):** Pure `#FFFFFF` surface accompanied by a dual-shadow stack: a razor-thin border (`rgba(0, 136, 204, 0.08)`) coupled with an ambient blur (`0 10px 30px -10px rgba(5, 32, 66, 0.06)`).
- **Level 2 (Hover States & Interactive Widgets):** Elevated cards gain subtle cyan refraction (`0 16px 36px -12px rgba(0, 136, 204, 0.18)`), creating a responsive, hygienic float.
- **Level 3 (Sticky Booking Navigation & Overlays):** Frosted glassmorphism using `backdrop-filter: blur(16px)` over `rgba(255, 255, 255, 0.85)` framed with a 1px border of `rgba(255, 255, 255, 0.6)`.
- **Glint Accents:** Key banners and focal cards incorporate subtle top-right ambient gradients mimicking the clinic's dental sparkle iconography.

## Shapes

The shape system adopts **Level 2 (Rounded)** with purposeful high-radius accents:

- **Core Components & Service Cards:** Styled with `rounded-lg` (16px / 1rem) to `rounded-xl` (24px / 1.5rem), creating welcoming, organic contours that evoke healthy smiles and eliminate sharp, anxiety-inducing medical angles.
- **Interactive Badges & Quick Filters:** Full pill geometries (`rounded-full` / 9999px) for patient status, tags, and category chips.
- **Signature Enclosures:** Distinctive hero containers and contact modules use asymmetric dual-radius borders (e.g., top-left and bottom-right rounded at 32px) reflecting the flowing tooth/heart contour found in the brand mark.

## Components

### Buttons & CTAs
- **Primary Action (Agendar Cita / Book):** Rich gradient fill from Cerulean (`#0088CC`) to Bright Aqua (`#00D2D3`) with white bold text, pill-shaped (`rounded-full`), padded `12px 28px`. Hover adds an ethereal cyan glow (`box-shadow: 0 4px 20px rgba(0, 210, 211, 0.4)`).
- **Secondary Action (Emergency / Contact Dial):** Deep Navy (`#052042`) solid background with white text, accented by high-contrast cyan phone/chat icons.
- **Ghost/Tertiary:** Pure white surface with a 1.5px border of `#0088CC`, text styled in `#0088CC`.

### Service Cards
- Clean pure white containers with 20px border radius, framed by a soft 1.5px border (`#E0EDF5`).
- Icons sit inside circular gradient or tinted discs (`#EAF4F9`) sporting electric cerulean line iconography.
- Subtle inner glow transitions on hover with an upward 4px translation.

### Value Badges (Salud, Belleza, Confianza)
- Circular or pill enclosures with dual-tone ring borders.
- Topography includes a centered glyph (Plus, Lotus/Feather, Shield) backed by soft teal-to-navy drop gradients.

### Chips & Filter Tags
- Height: 36px. Border radius: 9999px.
- Inactive: Background `#EAF4F9`, text `#052042`, no border.
- Active: Background `#0088CC`, text `#FFFFFF`, accompanied by a subtle turquoise drop shadow.

### Input Fields & Booking Forms
- Background `#FFFFFF` with a 1.5px border in `#D4E6F1`.
- Height: 48px, inner horizontal padding: 16px, border radius: 10px.
- Focus state: Border transitions to `#0088CC` with a 3px outward focus halo in `rgba(0, 136, 204, 0.15)`.

### Checkboxes & Radios
- Checkboxes feature rounded corners (4px); radio buttons are fully circular.
- Unchecked: 1.5px border in `#B7D4E7`, white fill.
- Checked: Solid `#0088CC` fill featuring a crisp white SVG checkmark.