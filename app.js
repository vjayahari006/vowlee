(() => {
  'use strict';

  const CONTACTS = {
    primary: { label: '+91 70922 10880', number: '917092210880' },
    alternate: { label: '+91 86107 04653', number: '918610704653' }
  };
  const MAX_PHOTOS = 12;
  const MAX_FILE_SIZE = 8 * 1024 * 1024;
  const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const state = { occasion: '', photos: [], enquiry: null, demoUrl: '' };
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

  document.querySelectorAll('.occasion-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.occasion = card.dataset.occasion;
      document.querySelectorAll('.occasion-card').forEach((item) => {
        const selected = item === card;
        item.classList.toggle('selected', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      $('occasionSelect').value = state.occasion;
      $('occasionHint').textContent = `${state.occasion} selected — we've added it to your enquiry. Continue below to tell us more.`;
      scrollToSection('enquire');
    });
  });

  $('occasionSelect').addEventListener('change', (event) => {
    state.occasion = event.target.value;
    document.querySelectorAll('.occasion-card').forEach((card) => {
      const selected = card.dataset.occasion === state.occasion;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
  });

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
    if (!form.reportValidity()) return null;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!validatePhone(data.whatsappNumber)) {
      $('whatsappNumber').setCustomValidity('Enter a valid 10-digit mobile number, optionally with +91.');
      $('whatsappNumber').reportValidity();
      $('whatsappNumber').setCustomValidity('');
      return null;
    }
    return data;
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
      ? `${state.photos.length} photo(s) are ready to share from this device. They have not been uploaded to VOWLEE online.`
      : 'No photos selected. You can still send the enquiry details.';
    openModal('reviewModal');
  }

  $('enquiryForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = collectEnquiry();
    if (!data) return;
    state.enquiry = data;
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
})();
