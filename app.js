(() => {
  'use strict';

  const CONTACTS = {
    primary: { label: '+91 70922 10880', number: '917092210880' },
    alternate: { label: '+91 86107 04653', number: '918610704653' }
  };
  const MAX_PHOTOS = 12;
  const MAX_FILE_SIZE = 8 * 1024 * 1024;
  const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const state = { occasion: '', photos: [], enquiry: null, demoUrl: '', secureSubmission: null, submitting: false };
  const $ = (id) => document.getElementById(id);
  const photoUrls = new Map();
  let toastTimer;

  function toast(message) {
    const node = $('toast');
    node.textContent = message;
    node.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => node.classList.remove('show'), 3800);
  }

  function scrollToSection(id) {
    const target = $(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setMenu(open) {
    const nav = $('mainNav');
    const toggle = $('menuToggle');
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  $('menuToggle').addEventListener('click', () => setMenu(!$('mainNav').classList.contains('open')));
  document.querySelectorAll('#mainNav a').forEach((link) => link.addEventListener('click', () => setMenu(false)));

  const occasionVisuals = {
    Wedding: { image: 'occasion-wedding.webp', title: 'A beautiful beginning.', description: 'A graceful wedding story with ceremony details, couple moments and a timeless celebration feel.' },
    Birthday: { image: 'occasion-birthday.webp', title: 'Make a wish. Make a memory.', description: 'A joyful birthday experience with cake-inspired details, photographs and a personal message.' },
    Proposal: { image: 'occasion-proposal.webp', title: 'One question. A lifetime.', description: 'A romantic, cinematic reveal designed around the moment you ask the question.' },
    Anniversary: { image: 'occasion-anniversary.webp', title: 'Every year, another chapter.', description: 'Celebrate the journey you have shared with a warm, intimate story.' },
    Memories: { image: 'occasion-memories.webp', title: 'Keep the moments close.', description: 'A beautiful collection of photographs, memories and little stories.' },
    'Other Celebration': { image: 'occasion-celebration.webp', title: 'Your moment, your way.', description: 'A custom celebration page shaped around your own idea and people.' }
  };

  let currentWizardStep = 1;
  function setWizardStep(step) {
    currentWizardStep = Math.max(1, Math.min(4, Number(step)));
    document.querySelectorAll('.wizard-panel').forEach(panel => {
      const active = Number(panel.dataset.step) === currentWizardStep;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
    document.querySelectorAll('.wizard-step').forEach(item => {
      const n = Number(item.dataset.goStep);
      item.classList.toggle('active', n === currentWizardStep);
      item.classList.toggle('completed', n < currentWizardStep);
      item.setAttribute('aria-current', n === currentWizardStep ? 'step' : 'false');
    });
    $('wizardProgressFill').style.width = `${(currentWizardStep - 1) * 33.333}%`;
    if (currentWizardStep === 4) updateWizardReview();
    const panel = document.querySelector(`.wizard-panel[data-step="${currentWizardStep}"]`);
    if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function updateOccasionVisual(occasion) {
    const visual = occasionVisuals[occasion] || occasionVisuals.Wedding;
    $('wizardSceneImage').src = visual.image;
    $('wizardSceneImage').alt = `${occasion || 'Celebration'} visual preview`;
    $('wizardSceneTitle').textContent = visual.title;
    $('wizardSceneCopy').textContent = visual.description;
  }

  function selectOccasion(occasion, showPreview = true) {
    if (!occasionVisuals[occasion]) return;
    state.occasion = occasion;
    $('occasionSelect').value = occasion;
    document.querySelectorAll('.occasion-card').forEach(card => {
      const selected = card.dataset.occasion === occasion;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
    $('occasionHint').textContent = `${occasion} selected. Continue to personalise your celebration.`;
    updateOccasionVisual(occasion);
    const visual = occasionVisuals[occasion];
    $('categoryModalImage').src = visual.image;
    $('categoryModalImage').alt = `${occasion} celebration`;
    $('categoryModalTitle').textContent = visual.title;
    $('categoryModalDescription').textContent = visual.description;
    if (showPreview) openModal('categoryModal');
  }

  document.querySelectorAll('.occasion-card').forEach(card => {
    card.addEventListener('click', () => selectOccasion(card.dataset.occasion, true));
  });

  $('occasionSelect').addEventListener('change', event => {
    if (event.target.value) {
      state.occasion = event.target.value;
      updateOccasionVisual(state.occasion);
      document.querySelectorAll('.occasion-card').forEach(card => {
        const selected = card.dataset.occasion === state.occasion;
        card.classList.toggle('selected', selected);
        card.setAttribute('aria-pressed', String(selected));
      });
    }
  });

  $('startCategoryWizard').addEventListener('click', () => {
    closeModal('categoryModal');
    setWizardStep(1);
    scrollToSection('enquire');
    window.setTimeout(() => $('customerName').focus({ preventScroll: true }), 450);
  });

  document.querySelectorAll('[data-next-step]').forEach(button => {
    button.addEventListener('click', () => {
      const panel = document.querySelector(`.wizard-panel[data-step="${currentWizardStep}"]`);
      const requiredFields = [...panel.querySelectorAll('[required]')];
      for (const field of requiredFields) {
        if (!field.checkValidity()) {
          field.reportValidity();
          return;
        }
      }
      if (currentWizardStep === 1 && !validatePhone($('whatsappNumber').value)) {
        $('whatsappNumber').setCustomValidity('Enter a valid 10-digit mobile number, optionally with +91.');
        $('whatsappNumber').reportValidity();
        $('whatsappNumber').setCustomValidity('');
        return;
      }
      setWizardStep(button.dataset.nextStep);
    });
  });
  document.querySelectorAll('[data-prev-step]').forEach(button => button.addEventListener('click', () => setWizardStep(button.dataset.prevStep)));
  document.querySelectorAll('[data-go-step]').forEach(button => button.addEventListener('click', () => {
    const target = Number(button.dataset.goStep);
    if (target < currentWizardStep) setWizardStep(target);
  }));

  function openModal(id) {
    const modal = $(id);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const focusTarget = modal.querySelector('button, a, input, textarea');
    if (focusTarget) window.setTimeout(() => focusTarget.focus(), 30);
  }

  function closeModal(id) {
    const modal = $(id);
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
    if (id === 'demoModal') {
      $('demoFrame').src = 'about:blank';
      state.demoUrl = '';
    }
  }

  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => closeModal(button.dataset.close));
  });

  document.querySelectorAll('.preview-demo').forEach((button) => {
    button.addEventListener('click', () => {
      const file = button.dataset.demo;
      const title = button.dataset.title || 'VOWLEE Sample';
      state.demoUrl = file;
      $('demoModalTitle').textContent = title;
      $('demoFileLabel').textContent = file;
      $('demoNewTab').href = file;
      $('demoFrame').src = file;
      openModal('demoModal');
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', () => {
      const modal = backdrop.closest('.modal');
      if (modal) closeModal(modal.id);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.modal.open').forEach((modal) => closeModal(modal.id));
    }
  });

  function revokePhotoUrl(file) {
    const url = photoUrls.get(file);
    if (url) URL.revokeObjectURL(url);
    photoUrls.delete(file);
  }

  function renderPhotos() {
    const grid = $('photoPreviewGrid');
    grid.replaceChildren();
    state.photos.forEach((file, index) => {
      let url = photoUrls.get(file);
      if (!url) {
        url = URL.createObjectURL(file);
        photoUrls.set(file, url);
      }
      const tile = document.createElement('div');
      tile.className = 'photo-tile';
      const image = document.createElement('img');
      image.src = url;
      image.alt = `Selected photo ${index + 1}: ${file.name}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${file.name}`);
      remove.addEventListener('click', () => {
        state.photos.splice(index, 1);
        revokePhotoUrl(file);
        renderPhotos();
      });
      const name = document.createElement('small');
      name.textContent = file.name;
      tile.append(image, remove, name);
      grid.append(tile);
    });
    $('photoCount').textContent = `${state.photos.length} / ${MAX_PHOTOS}`;
    $('photoStatus').textContent = state.photos.length
      ? `${state.photos.length} photo(s) selected. Previewed locally on this device.`
      : 'No photos selected. Photos are previewed on this device only.';
    $('removeAllPhotos').disabled = state.photos.length === 0;
    if (currentWizardStep === 4) updateWizardReview();
  }

  $('photoInput').addEventListener('change', (event) => {
    const incoming = [...event.target.files];
    const accepted = [];
    for (const file of incoming) {
      const extensionOk = /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!ALLOWED_TYPES.has(file.type) || !extensionOk) {
        toast(`${file.name}: please choose JPG, JPEG, PNG or WEBP images only.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast(`${file.name}: each image must be 8 MB or smaller.`);
        continue;
      }
      if (state.photos.length + accepted.length >= MAX_PHOTOS) {
        toast(`You can select a maximum of ${MAX_PHOTOS} photos.`);
        break;
      }
      accepted.push(file);
    }
    state.photos.push(...accepted);
    event.target.value = '';
    renderPhotos();
  });

  $('removeAllPhotos').addEventListener('click', () => {
    state.photos.forEach(revokePhotoUrl);
    state.photos = [];
    renderPhotos();
    toast('All selected photos have been removed.');
  });

  function normalisePhone(value) {
    return String(value || '').replace(/[\s()-]/g, '').replace(/^\+/, '');
  }

  function validatePhone(value) {
    const digits = normalisePhone(value);
    return /^\d{10}$/.test(digits) || /^91\d{10}$/.test(digits);
  }

  function collectEnquiry() {
    const form = $('enquiryForm');
    const requiredFields = [...form.querySelectorAll('[required]')];
    for (const field of requiredFields) {
      if (!field.checkValidity()) {
        const panel = field.closest('.wizard-panel');
        if (panel) setWizardStep(panel.dataset.step);
        window.setTimeout(() => field.reportValidity(), 100);
        return null;
      }
    }
    if (!validatePhone($('whatsappNumber').value)) {
      setWizardStep(1);
      $('whatsappNumber').setCustomValidity('Enter a valid 10-digit mobile number, optionally with +91.');
      $('whatsappNumber').reportValidity();
      $('whatsappNumber').setCustomValidity('');
      return null;
    }
    return Object.fromEntries(new FormData(form).entries());
  }

  function updateWizardReview() {
    const data = Object.fromEntries(new FormData($('enquiryForm')).entries());
    $('wizardReviewOccasion').textContent = data.occasion || 'Not selected';
    $('wizardReviewCustomer').textContent = data.customerName || '—';
    $('wizardReviewPhone').textContent = data.whatsappNumber || '—';
    $('wizardReviewDate').textContent = data.eventDate || '—';
    $('wizardReviewNames').textContent = data.displayNames || '—';
    $('wizardReviewStyle').textContent = [data.language, data.designPreference].filter(Boolean).join(' · ') || '—';
    $('wizardReviewPhotos').textContent = `${state.photos.length} photo(s)`;
  }

  function enquiryMessage(recipientLabel) {
    const data = state.enquiry;
    if (!data) return '';
    return [
      'Hello VOWLEE, I would like to enquire about a personalised celebration website.',
      '',
      'CUSTOMER DETAILS',
      `Name: ${data.customerName}`,
      `Customer WhatsApp: ${data.whatsappNumber}`,
      `Occasion: ${data.occasion}`,
      `Event date: ${data.eventDate}`,
      `Names to display: ${data.displayNames}`,
      `Preferred language: ${data.language}`,
      `Design preference: ${data.designPreference}`,
      `Photos selected: ${state.photos.length}`,
      `Photo file names: ${state.photos.map((file) => file.name).join(', ') || 'No photos selected'}`,
      `Additional message: ${data.message || 'Not provided'}`,
      '',
      `VOWLEE contact: ${recipientLabel}`,
      'Please review my requirements and let me know the next steps.'
    ].join('\n');
  }

  function showReview() {
    const data = state.enquiry;
    const rows = [
      ['Customer', data.customerName],
      ['WhatsApp', data.whatsappNumber],
      ['Occasion', data.occasion],
      ['Event date', data.eventDate],
      ['Names to display', data.displayNames],
      ['Language', data.language],
      ['Design preference', data.designPreference],
      ['Photos', `${state.photos.length} selected`],
      ['Message', data.message || 'Not provided']
    ];
    const summary = $('reviewSummary');
    summary.replaceChildren();
    rows.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'review-row';
      const left = document.createElement('span');
      left.textContent = label;
      const right = document.createElement('strong');
      right.textContent = value;
      row.append(left, right);
      summary.append(row);
    });
    $('reviewPhotoNote').textContent = state.photos.length
      ? `${state.photos.length} photo(s) selected. Secure submission uploads them to VOWLEE's private storage when configured.`
      : 'No photos selected. You can still submit the enquiry details.';
    const config = window.VOWLEE_CONFIG || {};
    const ready = Boolean(config.supabaseUrl && config.supabaseAnonKey && window.supabase);
    $('submitSecureEnquiryButton').disabled = !ready || state.submitting || Boolean(state.secureSubmission);
    $('submitSecureEnquiryButton').title = ready ? '' : 'Production backend is not configured yet. Follow README setup steps.';
    $('secureSubmitStatus').textContent = ready
      ? 'Secure upload is ready. One confirmation uploads the enquiry and photos, then requests WhatsApp notifications to both VOWLEE numbers.'
      : 'Backend setup required: configure Supabase URL and anon key in backend-config.js, then deploy the Edge Function and set server secrets.';
    openModal('reviewModal');
  }

  $('enquiryForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = collectEnquiry();
    if (!data) return;
    state.enquiry = data;
    state.secureSubmission = null;
    showReview();
  });

  function openWhatsApp(contact) {
    const url = `https://wa.me/${contact.number}?text=${encodeURIComponent(enquiryMessage(contact.label))}`;
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) window.location.href = url;
    if (state.photos.length) {
      toast('WhatsApp opened with your enquiry. Attach your selected photos manually, or use Share photos + enquiry where supported.');
    }
  }

  

  async function submitSecureEnquiry() {
    const config = window.VOWLEE_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase) {
      toast('Production backend is not configured. Follow the README setup steps.');
      return;
    }
    if (!state.enquiry || state.submitting || state.secureSubmission) return;
    state.submitting = true;
    const button = $('submitSecureEnquiryButton');
    const status = $('secureSubmitStatus');
    button.disabled = true;
    button.textContent = 'Preparing secure upload…';
    status.textContent = 'Creating a private upload session…';
    const supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    const endpoint = `${config.supabaseUrl.replace(/\/$/, '')}/functions/v1`;
    try {
      const photoManifest = state.photos.map((file) => ({ name: file.name, type: file.type, size: file.size }));
      const createResponse = await fetch(`${endpoint}/create-enquiry-upload`, {
        method: 'POST',
        headers: {
          apikey: config.supabaseAnonKey,
          Authorization: `Bearer ${config.supabaseAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...state.enquiry, photos: photoManifest })
      });
      const created = await createResponse.json().catch(() => ({}));
      if (!createResponse.ok) throw new Error(created.error || `Could not prepare upload (${createResponse.status}).`);

      for (let i = 0; i < state.photos.length; i++) {
        const file = state.photos[i];
        const target = created.uploads[i];
        if (!target) throw new Error(`Missing secure upload target for ${file.name}.`);
        status.textContent = `Uploading photo ${i + 1} of ${state.photos.length}…`;
        const { error } = await supabaseClient.storage
          .from('vowlee-customer-photos')
          .uploadToSignedUrl(target.path, target.token, file, {
            contentType: file.type,
            cacheControl: '3600',
            upsert: false
          });
        if (error) throw new Error(`Could not upload ${file.name}: ${error.message}`);
      }

      status.textContent = 'Photos uploaded. Finalising the order and WhatsApp notifications…';
      const finalResponse = await fetch(`${endpoint}/finalize-enquiry`, {
        method: 'POST',
        headers: {
          apikey: config.supabaseAnonKey,
          Authorization: `Bearer ${config.supabaseAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orderId: created.orderId, uploadToken: created.uploadToken })
      });
      const result = await finalResponse.json().catch(() => ({}));
      if (!finalResponse.ok) throw new Error(result.error || `Could not finalise order (${finalResponse.status}).`);

      state.secureSubmission = result;
      const wa = result.whatsapp || {};
      const delivery = wa.status === 'sent'
        ? 'WhatsApp order notifications and configured photo-template sends were accepted for both VOWLEE contacts.'
        : wa.status === 'partial'
          ? 'Order and photos saved. WhatsApp delivery was partly accepted; check the admin dashboard and Meta logs.'
          : 'Order and photos saved privately. WhatsApp templates are not fully configured yet.';
      status.textContent = `Order ${result.orderId || created.orderId}: ${delivery}`;
      button.textContent = 'Submitted securely ✓';
      toast('Your enquiry and photos were saved securely.');
    } catch (error) {
      status.textContent = `Secure submission issue: ${error.message}. If some photos already uploaded, contact VOWLEE with the order reference shown if available.`;
      button.disabled = false;
      button.textContent = 'Try secure submission again ↗';
      toast(error.message || 'Secure submission failed.');
    } finally {
      state.submitting = false;
    }
  }

  $('submitSecureEnquiryButton').addEventListener('click', submitSecureEnquiry);

$('sendPrimaryWhatsApp').addEventListener('click', () => openWhatsApp(CONTACTS.primary));
  $('sendAlternateWhatsApp').addEventListener('click', () => openWhatsApp(CONTACTS.alternate));

  $('sharePhotosButton').addEventListener('click', async () => {
    if (!state.enquiry) {
      toast('Please complete the enquiry form first.');
      closeModal('reviewModal');
      scrollToSection('enquire');
      return;
    }
    const shareText = enquiryMessage('VOWLEE enquiry desk');
    const shareData = { title: 'VOWLEE celebration enquiry', text: shareText };
    if (state.photos.length) shareData.files = state.photos;
    const canShareFiles = state.photos.length && navigator.share && navigator.canShare && navigator.canShare({ files: state.photos });
    if (navigator.share && (!state.photos.length || canShareFiles)) {
      try {
        await navigator.share(shareData);
        toast('Share sheet opened. Choose WhatsApp, select the VOWLEE contact and press Send. Repeat for the other number if needed.');
      } catch (error) {
        if (error && error.name !== 'AbortError') toast('Sharing could not be completed. Open a WhatsApp contact and attach the photos manually.');
      }
    } else {
      toast('This browser cannot share image files directly. Open a WhatsApp contact and attach the selected photos manually.');
      openWhatsApp(CONTACTS.primary);
    }
  });

  $('feedbackForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const feedback = $('feedbackText').value.trim();
    $('feedbackError').textContent = '';
    if (feedback.length < 3) {
      $('feedbackError').textContent = 'Please write a little more before sharing.';
      $('feedbackText').focus();
      return;
    }
    const message = `Hello VOWLEE, I would like to share feedback.\n\n${feedback}\n\nThank you.`;
    const url = `https://wa.me/${CONTACTS.primary.number}?text=${encodeURIComponent(message)}`;
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) window.location.href = url;
    toast('Review your feedback in WhatsApp and press Send.');
  });

  $('currentYear').textContent = new Date().getFullYear();
  const today = new Date();
  $('eventDate').min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  renderPhotos();
  if (state.occasion) updateOccasionVisual(state.occasion);
  setWizardStep(1);
})();
