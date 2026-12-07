VOWLEE — THE ART OF SPECIAL MOMENTS
===================================

CONTENTS
- index.html       Home
- services.html    Celebration services
- process.html     How the service works
- demos.html       Three supplied wedding demos
- order.html       Customer enquiry and photo preview form
- pricing.html     Package structure (quote-based placeholders)
- contact.html     Contact details
- styles.css       Shared responsive styling
- app.js           Navigation, form handling and business configuration
- web1.html        Your original Tamil wedding surprise demo
- web2.html        Your original Tamil wedding invitation demo
- web3.html        Your original English wedding demo
- logo.svg         Replace this with your final brand logo if desired

RUN LOCALLY
Open index.html in a browser, or run:
  python -m http.server 8000
Then visit http://localhost:8000

GITHUB PAGES
Upload all files in this ZIP to the root of your GitHub repository.
Enable GitHub Pages from Settings > Pages and select the main branch/root.

IMPORTANT CONFIGURATION
Open app.js and replace:
  whatsappNumber: "919000000000"
with your WhatsApp business number in international format, digits only.
Replace:
  email: "hello@vowlee.com"
with your actual business email.

Open pricing.html and update the package wording and prices before publishing.
Update the contact details and any business policies before accepting paid orders.

PHOTO UPLOAD LIMITATION
This is a static, API-key-free website starter.
The order form previews selected photos locally in the customer's browser. It does
NOT upload, store, or send image files to a server. The WhatsApp enquiry opens
with text; the customer must attach the original photos manually in WhatsApp.
For automatic photo receiving/storage, connect a backend or storage provider
(e.g. Supabase Storage, Firebase Storage, or your own server). Do not put secret
keys in public frontend JavaScript.

DEMO FILES
The supplied demos are included as web1.html, web2.html and web3.html.
They are kept as standalone original pages and opened from the Live Demo Gallery.

EXTERNAL ASSETS
Google Fonts and Unsplash images are loaded from the internet. For offline use,
download and locally host licensed images and font files.

TESTING
Basic static checks were run when packaging. Please test your actual WhatsApp
number, email, demo links, mobile navigation and GitHub Pages deployment before
using this for real customer orders.
