# VOWLEE — Production photo delivery architecture

This package contains the GitHub Pages frontend plus a Supabase backend scaffold. The backend is **not live until you create a Supabase project, configure Meta WhatsApp Cloud API, set secrets, and deploy the Edge Function**.

## Included

- `index.html`, `styles.css`, `app.js` — customer-facing website
- `backend-config.js` — public Supabase URL + anon key placeholders only
- `admin.html`, `admin.js` — authenticated order/photo dashboard
- `supabase/schema.sql` — database tables, private storage bucket and admin-only RLS policies
- `supabase/functions/create-enquiry-upload/index.ts` — validates enquiry/photo manifest and issues short-lived signed upload tokens\n- `supabase/functions/finalize-enquiry/index.ts` — verifies uploads, sends WhatsApp template notifications
- `web1.html`, `web2.html`, `web3.html`, `logo.webp`, `hero-wedding.webp` — preserved frontend assets and samples

## Customer journey — four guided steps

The enquiry is now a four-step, mobile-friendly wizard rather than one long form:

1. **Occasion** — choose a category; an occasion-specific image popup appears (wedding, birthday cake, proposal, anniversary, memories or other celebration). Customer name and WhatsApp are collected here.
2. **Details** — event date, display names, language, design preference and optional message.
3. **Photos** — select up to 12 JPG/JPEG/PNG/WEBP images, 8 MB each; preview and remove individual images.
4. **Review** — check the summary and confirm. The final confirmation opens secure submission and WhatsApp delivery status.

The existing demo websites remain available in the Our Work section and continue to open in the preview modal.

## Architecture

1. Customer reviews the enquiry and chooses **Submit securely with photos**.
2. Browser posts multipart form data to the Supabase Edge Function.
3. Edge Function validates fields and images (JPG/JPEG/PNG/WEBP, max 8 MB each, max 12).
4. Files are stored in the private `vowlee-customer-photos` bucket. The database stores order and photo metadata.
5. WhatsApp Cloud API sends approved template notifications to both VOWLEE numbers. If the approved media template is configured, each uploaded photo is also sent as a WhatsApp image-header template.
6. Admin signs in at `/admin.html`, views enquiries, opens private photos through expiring signed URLs, and updates order status.

The frontend never contains a Supabase service-role key or WhatsApp access token.

## 1. Create Supabase project

Create a project at https://supabase.com. In **SQL Editor**, run the complete contents of `supabase/schema.sql`.

The schema creates:
- `enquiries`
- `enquiry_photos`
- `customer_feedback`
- private Storage bucket `vowlee-customer-photos`
- RLS policies that permit only admins to read/update orders and read photo metadata/files

No anonymous table or Storage read policy is created. Public uploads go through the Edge Function only.

## 2. Configure the website

Open `backend-config.js` and fill in only the public project URL and anon/publishable key:

```js
window.VOWLEE_CONFIG = {
  supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
  supabaseAnonKey: "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY",
  functionName: "submit-enquiry"
};
```

These public values are intended for browser use. Never put a service-role/secret key or WhatsApp token in this file.

## 3. Configure WhatsApp Cloud API

In Meta for Developers, create/configure a WhatsApp Business Platform Cloud API app and obtain:
- WhatsApp sender Phone Number ID
- Long-lived/system-user access token
- Graph API version supported by your Meta app

The two VOWLEE recipient numbers are configured as:
- `917092210880`
- `918610704653`

Both recipient numbers must be able to receive WhatsApp messages from the API sender and must have provided the required opt-in/consent.

Create and get approval for these message templates in WhatsApp Manager:

### Text order notification template
Suggested name: `vowlee_new_enquiry`

Language: English. Body text with exactly six body parameters:
`New VOWLEE enquiry from {{1}}. Occasion: {{2}}. Event date: {{3}}. Order ID: {{4}}. Photos: {{5}}. Admin dashboard: {{6}}.`

### Photo delivery media template (needed for automatic image attachments)
Suggested name: `vowlee_photo_delivery`

Create an **image header** template with body text:
`VOWLEE order {{1}} — photo {{2}} of {{3}}.`

The Edge Function supplies the uploaded image as the image header and the three body parameters. Meta must approve this template before automatic image delivery works.

Template rules and WhatsApp policy apply. For business-initiated messages, an approved template is generally required outside the customer-service window. The recipient must have opted in. API acceptance means Meta accepted the send request; it does not prove the recipient read the message.

## 4. Deploy Supabase Edge Function

Install Supabase CLI and log in:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
```

Set secrets (replace every placeholder; do not commit these values):

```bash
supabase secrets set \
  ALLOWED_ORIGIN="https://YOUR_GITHUB_USERNAME.github.io" \
  WHATSAPP_PHONE_NUMBER_ID="YOUR_SENDER_PHONE_NUMBER_ID" \
  WHATSAPP_ACCESS_TOKEN="YOUR_LONG_LIVED_TOKEN" \
  WHATSAPP_GRAPH_API_VERSION="vXX.X" \
  WHATSAPP_ORDER_TEMPLATE="vowlee_new_enquiry" \
  WHATSAPP_PHOTO_TEMPLATE="vowlee_photo_delivery" \
  WHATSAPP_TEMPLATE_LANGUAGE="en" \
  VOWLEE_PRIMARY_WA="917092210880" \
  VOWLEE_ALTERNATE_WA="918610704653" \
  VOWLEE_ADMIN_URL="https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY/admin.html"
```

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge Functions in its managed environment. If your project runtime requires explicit secrets, configure them in Supabase Function Secrets. Never expose them to the browser.

Deploy:

```bash
supabase functions deploy create-enquiry-upload --no-verify-jwt\nsupabase functions deploy finalize-enquiry --no-verify-jwt
```

Both upload-session and finalisation functions are public because GitHub Pages visitors do not have Supabase Auth sessions. It validates every field/file, uses a hidden honeypot, applies a basic hashed-IP limit of five submissions per hour, and uses the service key only server-side. For a public launch, add Cloudflare Turnstile or another CAPTCHA as an additional anti-abuse layer.

## 5. Create the admin account

1. In Supabase Dashboard → Authentication → Users, create an admin user with your own email.
2. In SQL Editor, assign the admin role to that exact account:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR_ADMIN_EMAIL';
```

3. Sign in at `https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY/admin.html`.

The dashboard checks `app_metadata.role = admin`. RLS policies enforce the same role in the database and Storage. Do not grant this role to customer accounts.

## 6. Deploy frontend to GitHub Pages

Upload the website root files to your repository. You may keep the `supabase/` folder in the repository; GitHub Pages serves the root `index.html` and does not execute the Edge Function itself. The Edge Function runs on Supabase.

Enable Settings → Pages → Deploy from branch → `main` → `/ (root)`.

## Important behaviour and limits

- Private photos are not public. The admin dashboard creates signed download URLs that expire after one hour.
- The photo media template is what enables automatic WhatsApp image delivery to both VOWLEE numbers. Without its Meta approval/configuration, photos still upload securely and appear in the admin dashboard, but are not automatically sent as WhatsApp attachments.
- WhatsApp API messages are sent by the configured Meta Business sender, not from the customer's own WhatsApp account.
- Both recipients must opt in. Template approval, account quality, recipient eligibility, and Meta messaging rules apply. Delivery can fail independently for one recipient; the Edge Function reports per-recipient results.
- Customer-facing WhatsApp `wa.me` links and manual share remain available as fallback.
- The current static website does not create customer login accounts. Admin login is separate.
- Set a retention policy and privacy notice before accepting real customer photos. Only collect images the customer has permission to share.
- The `customer_feedback` table is reserved for future server-side feedback storage; the current feedback form continues to open a WhatsApp draft.

## Local test

From the project root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`. Secure upload stays disabled until backend-config.js and both Supabase Edge Functions are configured.

## References

- Supabase Storage access control: https://supabase.com/docs/guides/storage/security/access-control
- Supabase private buckets: https://supabase.com/docs/guides/storage/buckets/fundamentals
- Supabase signed uploads: https://supabase.com/docs/guides/storage/uploads/standard-uploads
- Meta WhatsApp message templates: https://developers.facebook.com/docs/whatsapp/api/messages/message-templates/interactive-message-templates/


## Category-specific visual previews

The six occasion artwork files are locally bundled WEBP images, so the popup and wizard preview do not depend on remote image search or external image URLs. The birthday choice shows a cake-themed scene; wedding, proposal, anniversary, memories and other celebration each use their matching artwork.
