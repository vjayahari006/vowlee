(() => {
  const cfg = window.VOWLEE_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const status = (text) => $('dashboardStatus').textContent = text;
  if (!window.supabase || !cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    $('loginError').textContent = 'Configure backend-config.js with your Supabase project URL and anon key first.';
    $('loginForm').addEventListener('submit', e => e.preventDefault());
    return;
  }
  const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  $('loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    $('loginError').textContent = '';
    const { data, error } = await client.auth.signInWithPassword({
      email: $('adminEmail').value.trim(), password: $('adminPassword').value
    });
    if (error) { $('loginError').textContent = error.message; return; }
    const role = data.user?.app_metadata?.role;
    if (role !== 'admin') {
      await client.auth.signOut();
      $('loginError').textContent = 'This account is not authorised as a VOWLEE administrator.';
      return;
    }
    $('loginPanel').classList.add('hidden');
    $('dashboardPanel').classList.remove('hidden');
    await loadOrders();
  });
  async function loadOrders() {
    status('Loading enquiries…');
    const { data: orders, error } = await client.from('enquiries').select('*').order('created_at',{ascending:false}).limit(100);
    if (error) { status(`Could not load orders: ${error.message}`); return; }
    const list = $('ordersList'); list.replaceChildren();
    for (const order of orders || []) {
      const card = document.createElement('article'); card.className='order-card';
      const title=document.createElement('h3'); title.textContent=`${order.customer_name} · ${order.occasion}`;
      const details=document.createElement('p'); details.className='muted';
      details.textContent=`Order: ${order.id}\\nWhatsApp: ${order.whatsapp_number}\\nDate: ${order.event_date}\\nNames: ${order.display_names}\\nLanguage: ${order.language}\\nDesign: ${order.design_preference}\\nPhotos: ${order.photo_count}\\nStatus: ${order.status}\\nMessage: ${order.message || '—'}`;
      details.style.whiteSpace='pre-line'; card.append(title,details);
      const photosWrap=document.createElement('div'); photosWrap.className='photos';
      const { data: photos, error: photoError } = await client.from('enquiry_photos').select('*').eq('enquiry_id',order.id);
      if (!photoError) for (const photo of photos || []) {
        const { data: signed } = await client.storage.from('vowlee-customer-photos').createSignedUrl(photo.storage_path,3600);
        if (signed?.signedUrl) {
          const link=document.createElement('a'); link.href=signed.signedUrl; link.target='_blank'; link.rel='noopener';
          const img=document.createElement('img'); img.src=signed.signedUrl; img.alt=photo.original_name; img.loading='lazy'; link.append(img); photosWrap.append(link);
        }
      }
      card.append(photosWrap);
      const select=document.createElement('select');
      ['new','contacted','in_progress','completed','cancelled'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v.replace('_',' ');o.selected=v===order.status;select.append(o)});
      select.addEventListener('change',async()=>{const {error}=await client.from('enquiries').update({status:select.value}).eq('id',order.id);status(error?`Status update failed: ${error.message}`:'Order status updated.')});
      card.append(select); list.append(card);
    }
    status(`${orders?.length || 0} recent enquiry/enquiries loaded. Photos are served with expiring signed URLs.`);
  }
  $('refreshOrders').addEventListener('click',loadOrders);
  $('signOut').addEventListener('click',async()=>{await client.auth.signOut();location.reload()});
})();
