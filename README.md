# VOWLEE Website

A responsive, multi-step celebration-page enquiry website based on the supplied hand-drawn page sketches.

## Included
- `index.html` — page structure and all screens
- `styles.css` — responsive styling and model previews
- `app.js` — category/model/photo selection, photo previews, contact summary and WhatsApp handoff
- `assets/logo.png` — Vowlee logo

## Run locally
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Run a local server, for example:
   `python -m http.server 8000`
4. Open `http://localhost:8000`.

You can also open `index.html` directly in a browser, but a local server is recommended.

## Before publishing
1. WhatsApp request buttons are configured for both contacts: +91 70922 10880 and +91 86107 0406530. Click each button and press Send in WhatsApp to notify both.
2. The current version is a front-end prototype. Uploaded photos are previewed in the visitor's browser; they are not uploaded to a server or stored for your business.
3. To receive enquiries and uploaded images online, connect a backend/storage service (for example Supabase or Firebase) and configure secure upload rules.
4. Replace the placeholder email address in the footer if needed.

No build tools or npm packages are required.


## New category demo flow
When a visitor selects an occasion, Vowlee asks whether they want to see a sample demo page.
- "Yes, show me a demo" opens a category-specific sample preview.
- "Continue with this occasion" moves to the six design models.
- "No, continue without preview" closes the prompt; the visitor can use the normal Continue button.
The demo uses illustrative sample artwork blocks, not real customer photographs.
