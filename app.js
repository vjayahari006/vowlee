(() => {
  'use strict';
  const CONTACTS = { primary: '917092210880', alternate: '918610704653' };
  const $ = (id) => document.getElementById(id);
  const form = $('orderForm');
  const occasionSelect = $('occasionSelect');
  const photoInput = $('photoInput');
  const previewGrid = $('photoPreviews');
  const MAX_FILES = 12;
  const MAX_SIZE = 8 * 1024 * 1024;
  let selectedFiles = [];
  let objectUrls = [];
  let toastTimer;

  function toast(message) {
    const el = $('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }
  function setOccasion(value) {
    if (!value) return;
    occasionSelect.value = value;
    document.querySelectorAll('.occasion-card').forEach(card => {
      const active = card.dataset.occasion === value;
      card.classList.toggle('selected', active);
      card.setAttribute('aria-pressed', String(active));
    });
    $('selectedPill').textContent = `Occasion: ${value}`;
  }
  document.querySelectorAll('.occasion-card').forEach(card => {
    card.setAttribute('aria-pressed', 'false');
    card.addEventListener('click', () => {
      setOccasion(card.dataset.occasion);
      $('order').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => form.elements.customerName.focus({ preventScroll: true }), 450);
    });
  });
  occasionSelect.addEventListener('change', () => setOccasion(occasionSelect.value));

  const nav = $('mainNav');
  $('menuToggle').addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    $('menuToggle').setAttribute('aria-expanded', String(open));
    $('menuToggle').textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    $('menuToggle').setAttribute('aria-expanded', 'false');
    $('menuToggle').textContent = '☰';
  }));

  function revokeUrls() {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
    objectUrls = [];
  }
  function renderPhotos() {
    revokeUrls();
    previewGrid.replaceChildren();
    selectedFiles.forEach((file, index) => {
      const tile = document.createElement('div');
      tile.className = 'photo-thumb';
      const img = document.createElement('img');
      img.alt = file.name;
      const url = URL.createObjectURL(file);
      objectUrls.push(url);
      img.src = url;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${file.name}`);
      remove.addEventListener('click', () => {
        selectedFiles.splice(index, 1);
        renderPhotos();
      });
      tile.append(img, remove);
      previewGrid.append(tile);
    });
    $('photoStatus').textContent = selectedFiles.length
      ? `${selectedFiles.length} photo(s) selected. Photos are previewed in this browser; attach them in WhatsApp if file sharing is unavailable.`
      : 'No photos selected. You can also send photos in WhatsApp after opening your chat.';
    $('clearPhotos').hidden = selectedFiles.length === 0;
  }
  photoInput.addEventListener('change', () => {
    const files = Array.from(photoInput.files || []);
    if (files.length > MAX_FILES) {
      toast(`Please choose up to ${MAX_FILES} photos.`);
      photoInput.value = '';
      return;
    }
    const invalid = files.find(f => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type));
    if (invalid) {
      toast('Please choose JPG, PNG or WEBP images only.');
      photoInput.value = '';
      return;
    }
    const tooLarge = files.find(f => f.size > MAX_SIZE);
    if (tooLarge) {
      toast(`${tooLarge.name} is larger than 8 MB. Please choose a smaller image.`);
      photoInput.value = '';
      return;
    }
    selectedFiles = files;
    renderPhotos();
  });
  $('clearPhotos').addEventListener('click', () => {
    selectedFiles = [];
    photoInput.value = '';
    renderPhotos();
  });

  const demoModal = $('demoModal');
  function openDemo(file, title) {
    $('demoTitle').textContent = title || 'SAMPLE WEBSITE';
    $('demoFrame').src = file;
    $('demoNewTab').href = file;
    demoModal.classList.add('open');
    demoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('closeDemo').focus();
  }
  function closeDemo() {
    demoModal.classList.remove('open');
    demoModal.setAttribute('aria-hidden', 'true');
    $('demoFrame').src = 'about:blank';
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-demo]').forEach(button => {
    button.addEventListener('click', () => openDemo(button.dataset.demo, button.dataset.title));
  });
  $('closeDemo').addEventListener('click', closeDemo);
  demoModal.addEventListener('click', e => { if (e.target === demoModal) closeDemo(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && demoModal.classList.contains('open')) closeDemo(); });

  function getFormValues() {
    return Object.fromEntries(new FormData(form).entries());
  }
  function buildOrderMessage(values, contactLabel) {
    return [
      'Hello Vowlee! I would like to enquire about a personalised celebration website.',
      '',
      `Enquiry for: ${contactLabel}`,
      `Name: ${values.customerName}`,
      `WhatsApp number: ${values.phone}`,
      `Occasion: ${values.occasion}`,
      `Event date: ${values.eventDate || 'Not specified'}`,
      `Names to feature: ${values.names || 'Not specified'}`,
      `Preferred language: ${values.language}`,
      `Design preference: ${values.style}`,
      `Photos selected on website: ${selectedFiles.length}`,
      `Message: ${values.message || 'No additional message'}`,
      '',
      'Please share the available options, quotation and next steps.'
    ].join('\n');
  }
  function openWhatsApp(number, message) {
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) window.location.href = url;
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const values = getFormValues();
    if (!values.occasion) {
      toast('Please select an occasion.');
      occasionSelect.focus();
      return;
    }
    const message = buildOrderMessage(values, 'Vowlee');
    // Share selected files through the native share sheet when the browser supports it.
    if (selectedFiles.length && navigator.share && navigator.canShare) {
      try {
        const shareData = { title: 'Vowlee enquiry', text: message, files: selectedFiles };
        if (navigator.canShare({ files: selectedFiles })) {
          await navigator.share(shareData);
          toast('Share sheet opened. Choose WhatsApp, review the recipient and press Send.');
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    openWhatsApp(CONTACTS.primary, message);
    if (selectedFiles.length) {
      toast('WhatsApp opened with your enquiry. Attach the selected photos in the chat before sending.');
    } else {
      toast('WhatsApp opened. Review your enquiry and press Send.');
    }
  });

  $('feedbackForm').addEventListener('submit', e => {
    e.preventDefault();
    const message = $('feedbackText').value.trim();
    if (!message) {
      $('feedbackText').focus();
      return;
    }
    openWhatsApp(CONTACTS.primary, `Hello Vowlee, I would like to share feedback about your website:\n\n${message}`);
    toast('Feedback message prepared in WhatsApp. Please review and send it.');
  });

  // Keep the year current and release preview object URLs when leaving the page.
  $('year').textContent = new Date().getFullYear();
  window.addEventListener('pagehide', revokeUrls);
})();