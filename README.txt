VOWLEE — THE ART OF SPECIAL MOMENTS
===================================

PAGES
- index.html       Premium home
- services.html    Birthday, wedding, anniversary, proposal and memories
- process.html     Customer journey
- demos.html       Four demo experiences
- web1.html        Original Tamil wedding surprise (provided by customer)
- web2.html        Original Tamil wedding invitation (provided by customer)
- web3.html        Original English wedding demo (provided by customer)
- web4.html        New bilingual birthday surprise with live countdown
- order.html       Customer enquiry, image preview and supported native file sharing
- pricing.html     Quote-based packages
- contact.html     Both VOWLEE WhatsApp contacts
- styles.css       Shared responsive design
- app.js           Navigation, WhatsApp and contact configuration
- logo.svg         Replace with the final brand logo

WHATSAPP CONTACTS
Configured numbers (India):
- 8610704653
- 7092210880

To change them, edit VOWLEE_CONFIG.whatsappNumbers in app.js.
The form lets the customer choose which number receives the enquiry.

IMAGE SHARING — IMPORTANT
WhatsApp click-to-chat links cannot attach local files automatically.
On supported Android/iOS browsers, this version uses the native Web Share API
to share selected image files plus enquiry text. The customer must choose
WhatsApp and confirm sending. This is browser/OS dependent and must be tested
on actual devices. If file sharing is unsupported (commonly desktop browsers),
the site opens WhatsApp with the text and asks the customer to attach the photos
manually. No secret API key is embedded.

AUTOMATIC ONLINE IMAGE COLLECTION
For uploads to arrive and be stored automatically without the customer manually
sharing them, a backend or cloud storage service is required. A static GitHub
Pages site cannot securely store customer files by itself. This ZIP does not
pretend to provide automatic storage. Connect a storage provider/backend later.

BIRTHDAY DEMO
web4.html is a bilingual Tamil/English birthday experience with sample images
and a live countdown to 15 January 2027. Edit the sample name/date/messages
inside web4.html for another demo.

LOCAL TEST
Run from this folder:
  python -m http.server 8000
Open http://localhost:8000

GITHUB PAGES
Upload every file at the repository root, then enable GitHub Pages from
Settings > Pages > Deploy from branch > main > /(root).

BEFORE PUBLIC LAUNCH
- Replace hello@vowlee.com in app.js with your real email.
- Replace the placeholder logo.svg with your final logo.
- Set real package prices and business policies in pricing.html.
- Test WhatsApp share with selected images on Android and iPhone.
- Test all page navigation and demo links on desktop and mobile.
- Use only photographs you own, have licensed, or have permission to use.
- External Unsplash images and Google Fonts require internet access.
