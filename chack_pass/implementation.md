
## implementation.md: VisPass Estate VMS Project Plan
Phase 1: Project Initiation & Architecture (The Scaffolding)
Goal: Setup a clean Flutter project with a role-based structure.

Agent Mission: * Execute flutter create vis_pass.

Structure the lib/ directory using Clean Architecture (data, domain, presentation).

Create a user_role provider to switch between Resident and Security views.

Antigravity Artifact: PROJECT_SKELETON.md showing the directory map.

### Navigation & Entry Flow
Goal: Create a visually engaging Welcome screen that dynamically routes and themes the app based on the user's role (Resident vs. Security).

Agent Mission:
* Create `welcome_selection_page.dart` functioning as the primary entry point (The Portal).
* Create `resident_login_page.dart` featuring a clean, glassmorphic Light Theme.
* Create `security_login_page.dart` featuring a high-tech, grid-based Dark Theme.
* Implement **Dynamic Theme Switching** logic: When a user selects a role, the application context should transition cleanly to the respective aesthetic and authentication view before injecting the main `ResidentShell` or `SecurityShell`.

Phase 2: The Cryptographic Core (The "STS" Engine)
Goal: Build the AES-256 encryption/decryption service for offline security.

Agent Mission: * Research and add encrypt and qr_flutter packages.

Build SecurityService with a static SECRET_KEY (placeholder for vault integration).

Auto-Verification: The agent must write and run a test/security_test.dart to verify that a generated token decrypts perfectly before proceeding.

Antigravity Artifact: ENCRYPTION_LOGIC_DIFF.md showing the tested core logic.

Phase 3: Resident Interface (The "Vending" Module)
Goal: Create the UI for residents to invite guests, manage settings, and share passes via a persistent navigation system.

Agent Mission:

Implement a **Bottom Navigation Bar** for the Resident module with 'Home', 'Passes', and 'Settings' tabs.

Build the 'Home' tab containing a prominent "Generate New Pass" glassmorphic card (housing the Create Pass button) and a list of recently generated passes below it.

Design the resident's "Generate New Pass" screen (the form for Guest Name, Entry Date, Contact) to match the **exact design and aesthetic** of the **"Manual Pass Entry Screen"** generated in the Google Stitch project.

Build the 'Passes' tab to display recent passes, separated logically into **Active** and **Expired** passes based on the Stitch layout.

Build the 'Settings' tab for user profile management.

Implement the QR code generator widget.

Use the Antigravity Browser to research the latest share_plus WhatsApp deep-link protocols for sending images + text.

Antigravity Artifact: SCREENSHOT_RESIDENT_DASHBOARD.png showing the UI.

Phase 4: Security Interface (The "Scanner" Module)
Goal: Build a high-speed, offline-capable scanner and dashboard for the gate with structured navigation.

Agent Mission:

Implement a **Bottom Navigation Bar** for the Security module with 'Scan', 'History', and 'Settings' tabs.

Integrate mobile_scanner into the primary 'Scan' tab.

Design specific **'Access Granted'** (Green) and **'Access Denied'** (Red) screens/overlays to match the Stitch design states based on the scan result.

Build the 'History' tab to display recently scanned passes based on the local database.

Build the 'Settings' tab to display the Security Guard's profile information (e.g., Badge ID) and scanner preferences.

Create a local sqflite database to store "Used Pass IDs" to prevent replay attacks (anti-fraud).

Implement a "Sync" logic that pushes offline scans to the cloud when the network is available.

Antigravity Artifact: WALKTHROUGH_SCAN_FLOW.mp4 (Agent-generated video of the scan/validate loop).

Phase 5: Vibe-Coding Polish & Branding
Goal: Refine the UI/UX and prepare for deployment.

Agent Mission:

Use Google Stitch to generate high-fidelity UI screens for the application. 
Stitch Project: [VisPass Mobile (ID: 15865125816359155481)](https://stitch.withgoogle.com/projects/15865125816359155481)
- Generated Screen: VisPass Resident Dashboard
- Generated Screen: VisPass Security Scanner

Run a full flutter build apk to verify the production build is stable.