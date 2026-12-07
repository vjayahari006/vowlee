/* VOWLEE site configuration: replace these sample values before publishing. */
const VOWLEE_CONFIG = {
  whatsappNumber: "919000000000", // International format, digits only; replace with your business number.
  email: "hello@vowlee.com"
};
const header = document.getElementById("site-header");
if (header) {
  const current = location.pathname.split("/").pop() || "index.html";
  const links = [["index.html","Home"],["services.html","Services"],["process.html","How it works"],["demos.html","Demos"],["pricing.html","Pricing"],["contact.html","Contact"]];
  header.innerHTML = `<nav class="site-nav"><a class="brand" href="index.html">VOWLEE<small>THE ART OF SPECIAL MOMENTS</small></a><button class="menu-toggle" id="menuToggle" aria-label="Toggle navigation" aria-expanded="false">MENU</button><div class="nav-links" id="navLinks">${links.map(([url,label])=>`<a href="${url}" class="${current===url?'active':''}">${label}</a>`).join("")}<a class="nav-cta" href="order.html">START AN ORDER ↗</a></div></nav>`;
  const toggle = document.getElementById("menuToggle");
  toggle.addEventListener("click",()=>{const nav=document.getElementById("navLinks");nav.classList.toggle("open");toggle.setAttribute("aria-expanded",nav.classList.contains("open")?"true":"false");});
}
const footer = document.getElementById("site-footer");
if (footer) footer.innerHTML = `<footer class="site-footer"><div class="footer-top"><div><div class="footer-brand">VOWLEE</div><div class="footer-tag">THE ART OF SPECIAL MOMENTS</div></div><div class="footer-links"><a href="services.html">SERVICES</a><a href="demos.html">DEMOS</a><a href="order.html">PLACE AN ORDER</a><a href="contact.html">CONTACT</a></div></div><div class="footer-bottom">© ${new Date().getFullYear()} VOWLEE. MADE FOR MOMENTS THAT MATTER.</div></footer>`;
const wa = `https://wa.me/${VOWLEE_CONFIG.whatsappNumber}`;
const emailLink = `mailto:${VOWLEE_CONFIG.email}`;
const contactWhatsApp = document.getElementById("contactWhatsApp");
if (contactWhatsApp) contactWhatsApp.href = wa;
const contactEmail = document.getElementById("contactEmail");
if (contactEmail) { contactEmail.href = emailLink; contactEmail.textContent = VOWLEE_CONFIG.email; }
const fileInput = document.getElementById("photos");
const preview = document.getElementById("photoPreview");
if (fileInput && preview) fileInput.addEventListener("change",()=>{preview.innerHTML="";[...fileInput.files].slice(0,20).forEach(file=>{if(!file.type.startsWith("image/"))return;const img=document.createElement("img");img.alt=file.name;img.src=URL.createObjectURL(file);preview.appendChild(img);});});
const form = document.getElementById("orderForm");
if (form) {
  const params = new URLSearchParams(location.search);
  const type = params.get("type");
  if(type && document.getElementById("eventType")) document.getElementById("eventType").value=type;
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const data = new FormData(form);
    const lines = [
      "VOWLEE WEBSITE ENQUIRY",
      `Customer: ${data.get("customer")}`,
      `Email: ${data.get("email")}`,
      `WhatsApp: ${data.get("phone")}`,
      `Celebration: ${data.get("type")}`,
      `Name(s): ${data.get("featured")||"Not provided"}`,
      `Event date: ${data.get("date")||"Not provided"}`,
      `Message: ${data.get("message")||"Not provided"}`,
      `Selected photos: ${fileInput?.files.length||0}`,
      "",
      "I will attach the original photos in this WhatsApp chat."
    ];
    const url = `https://wa.me/${VOWLEE_CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    document.getElementById("formStatus").textContent="Your enquiry is ready. WhatsApp will open in a new tab. Please attach your original photographs there.";
    window.open(url,"_blank","noopener");
  });
}
