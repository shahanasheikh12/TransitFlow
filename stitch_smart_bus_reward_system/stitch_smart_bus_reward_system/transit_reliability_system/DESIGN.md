---
name: Transit Reliability System
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#43474e'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#455f88'
  primary: '#002045'
  on-primary: '#ffffff'
  primary-container: '#1a365d'
  on-primary-container: '#86a0cd'
  inverse-primary: '#adc7f7'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#311c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#4e2f00'
  on-tertiary-container: '#dd8d00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#adc7f7'
  on-primary-fixed: '#001b3c'
  on-primary-fixed-variant: '#2d476f'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for high-utility environments where information density must coexist with immediate legibility. The brand personality is **dependable, efficient, and encouraging**, targeting both daily commuters and professional transit operators. 

The visual style is **Corporate / Modern**, leaning heavily into functional minimalism. It prioritizes a "glanceable" interface that reduces cognitive load during travel or while operating a vehicle. The aesthetic utilizes generous whitespace, clear visual hierarchies, and a systematic approach to status indication to ensure the UI feels professional and trustworthy.

## Colors

This design system utilizes a high-contrast palette designed for outdoor visibility and quick status recognition.

- **Primary (Deep Transit Blue):** Used for navigation, primary actions, and branding elements to instill a sense of institutional reliability.
- **Success/Reward (Vibrant Emerald Green):** Dedicated to positive reinforcement, punctuality indicators, and driver reward balances.
- **Warning (Amber):** Reserved for minor delays or upcoming schedule shifts.
- **Error (Soft Red):** Used exclusively for critical failures, significant delays, or cancelled routes.
- **Neutral:** A range of cool grays provides the structural scaffolding, ensuring the background doesn't compete with functional color signals.

## Typography

The design system uses **Inter** exclusively to leverage its exceptional legibility and systematic weight distribution. 

- **Headlines:** Use SemiBold (600) or Bold (700) weights to anchor the page. In mobile views, display sizes scale down to prevent text wrapping on critical route names.
- **Body:** Standardized at 16px for optimal readability. 18px is used for primary instructional text.
- **Labels:** Small labels use a slightly heavier weight (500-600) and increased letter spacing to remain legible even at small sizes on low-resolution mobile displays.

## Layout & Spacing

The layout follows a **fluid grid** philosophy with a 4px baseline rhythm. 

- **Mobile:** A 4-column grid with 16px margins. Primary focus is on vertical stacking of schedule cards.
- **Tablet/Desktop:** A 12-column grid. The layout reflows to a "Master-Detail" view where the route list sits in a sidebar and the map expands to fill the remaining 8-9 columns.
- **Touch Targets:** All interactive elements maintain a minimum hit area of 44x44px to accommodate users on moving vehicles.

## Elevation & Depth

To maintain a clean and professional look, this design system uses **Tonal Layers** supplemented by **Low-contrast outlines**. 

- **Surface 0:** The primary background (Light Gray).
- **Surface 1:** Card containers and secondary navigation (White). These use a subtle 1px border (#E5E7EB) instead of heavy shadows.
- **Elevation High:** Floating Action Buttons (FABs) or active status modals use an ambient, low-opacity shadow (0px 4px 12px rgba(0,0,0,0.08)) to indicate interactivity without cluttering the interface.

## Shapes

The design system uses **Soft** geometry. This choice strikes a balance between the precision of a professional utility tool and the approachability of a modern service app.

- **Standard Elements:** 4px (0.25rem) radius for buttons and input fields.
- **Large Elements:** 8px (0.5rem) radius for cards and modal containers.
- **Badges/Chips:** 12px (0.75rem) or fully rounded for status indicators.

## Components

### Buttons
- **Primary:** Solid Deep Transit Blue with white text. High contrast is mandatory.
- **Success:** Solid Vibrant Emerald for "Claim Reward" or "Check-in" actions.
- **Ghost:** Transparent background with primary-colored border for secondary actions.

### Status Badges
Badges use a "tint-on-tint" approach: a light background version of the functional color with high-contrast text (e.g., Light Green background with Dark Green text for "On Time").

### Credit Progress Bars
Progress bars utilize a thick 8px track. The track is a neutral gray (#F3F4F6), while the progress fill uses the Success Emerald color to create a psychological link between driving performance and rewards.

### Route Cards
Cards feature a vertical "timeline" aesthetic on the left edge. The current bus position is indicated by a Primary Blue pulse icon. Information is tiered: Time (Headline-md), Destination (Body-lg), and Status (Label-sm).

### Input Fields
Inputs use a white background with a 1px neutral border. Upon focus, the border thickens to 2px and changes to Primary Blue. Labels are always persistent (not floating) to ensure clarity for beginners.