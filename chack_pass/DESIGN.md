# VisPass Design System (DESIGN.md)

**Stitch Project Reference:** [https://stitch.withgoogle.com/projects/15865125816359155481](https://stitch.withgoogle.com/projects/15865125816359155481)

## Aesthetic Identity: "Lagos-Modern"
The VisPass entry flow employs a cohesive yet role-distinctive visual language. We utilize soft glassmorphism for the resident-facing elements and a high-contrast, tech-focused dark theme for security-facing elements.

## 1. Welcome Selection Screen (The Portal)
- **Background**: Soft gradient ranging from Light Blue to Light Purple (`#F0F4FF` to `#E8EAF6` approx).
- **Typography:** Sans-serif (Manrope), clean weights.
  - Title: "Welcome", High-contrast dark blue/slate (`#1A2B4C`).
  - Subtitle: "Please select your portal to continue." (Grey).
- **Cards (Glassmorphism & Contrast):**
  - **Resident Card**: Pure white (`#FFFFFF`) background, soft drop shadow (`blurRadius: 20`, light opacity). Light blue icon in a soft blue rounded container.
  - **Security Card**: Deep dark blue/black (`#101828` or `#0B132B`) background. Features a rich gradient/glow icon container. White text for maximum contrast. Arrow indicator for progression.
- **Footer**: "Learn More About VisPass" with a small help icon.

## 2. Resident Login Screen (Light Theme)
- **Background**: Soft blue/white gradient (matches Welcome).
- **Main Container**: Elevated White Card (`#FFFFFF`), rounded borders (`BorderRadius.circular(24)`).
- **Header**: "Resident Access" (Dark Slate), separated by a subtle divider.
- **Greeting**: "Welcome Home" in bold dark typography.
- **Input Fields**:
  - Clean lined borders (`Colors.grey.shade300`).
  - White background.
  - Prefix icons (e.g., person outline, dialpad) in grey.
- **Action Button**: Primary Blue (`#1152d4`) with high opacity, pill-shaped or softly rounded edges. Includes a right-facing arrow.
- **Footer within Card**: "Powered by VisPass" with a small shield icon.

## 3. Security Login Screen (Dark Theme)
- **Background**: Dark Forest/Grid Matrix (`#0B1B15` with a subtle grid overlay pattern `Colors.white.withOpacity(0.05)`).
- **Logo/Branding**: A glowing neon-green shield icon in the upper center, encircled by thin glowing borders.
- **Typography**: Tracking/letter-spaced "SECURITY PORTAL" (uppercase, white).
- **Input Fields**:
  - Dark transparent fill (`Colors.black45` or `Color(0xFF0F251E)`).
  - Borders: Thin, subtle dark green or grey-green.
  - Prefix icons: Light grey/green.
- **Action Button**: Bright Neon Green (`#2EED59` or similar vibrant hex). High contrast dark text ("Initialize Scanner") and a QR icon.
- **Footer**: "Encrypted Connection Active" with a small lock icon.

## Global Components Specs
- **Border Radius**: 
  - Main Cards: `24px`.
  - Input Fields: `12px` or `16px`.
  - Buttons: `12px` or `16px`.
- **Shadows**:
  - Light mode: Low opacity black (`withAlpha(15)` to `25`), high blur radius (`20-30px`).
  - Dark mode: Green glows or deep black shadows depending on the element.
