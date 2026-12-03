(() => {
  'use strict';
  const data = window.ORDERCONNECT_CONTENT;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const node = id => $(`[data-node-id="${id}"]`);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const icons = {
    headset: '<path d="M3 14v-3a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-3"/><rect x="2" y="11" width="4" height="7" rx="2"/><rect x="18" y="11" width="4" height="7" rx="2"/>',
    x: '<path d="m6 6 12 12M6 18 18 6"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h4"/>',
    bank: '<path d="m2 8 10-5 10 5H2Zm2 13h16M6 10v8m6-8v8m6-8v8M3 18h18"/>',
    'arrow-up-right': '<path d="M6 18 18 6M6 6h12v12"/>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;
  $$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  // 仅有按钮外观的控件使用扫光；导航、协议和文字操作保持静态。
  $$('.f33, .f60, .f101, .product-tab, .payment-tabs button, .dialog-footer button, .sticky-payment__mobile-actions button, .orderconnect-bank-button')
    .forEach(el => el.classList.add('shine-target'));
  $$('.f101, .f33, .dialog-confirm, .sticky-payment__upgrade, .orderconnect-bank-button')
    .forEach(el => el.classList.add('shine-always'));
  for (const [attribute, value] of [
    ['data-home', data.homeUrl], ['data-source', data.sourceUrl],
    ['data-transfer-source', data.payments.transfer.sourceUrl],
    ['data-agreement', data.agreementUrl], ['data-privacy', data.privacyUrl]
  ]) $$(`[${attribute}]`).forEach(el => { el.href = value; });

  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    const el = $('#toast');
    el.textContent = message;
    el.hidden = false;
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.append(field);
        field.select();
        const ok = document.execCommand('copy');
        field.remove();
        if (!ok) throw new Error('复制未完成');
      }
      toast('已复制');
    } catch { toast('复制未完成，请选择文字后手动复制'); }
  }

  // 吸顶只在滚动事件发生时更新，不设置常驻动画循环。
  const header = $('#site-header');
  let scrollPending = false;
  function updateHeader() {
    header.classList.toggle('scrolled', scrollY > 16);
    if (scrollY < 50 && header.dataset.current) setCurrentSection('plans');
    scrollPending = false;
  }
  addEventListener('scroll', () => {
    if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateHeader); }
  }, { passive: true });
  updateHeader();
  const navLinks = $$('[data-nav-link]');
  function setCurrentSection(id) {
    navLinks.forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    header.dataset.current = id;
  }
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      const hit = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top-b.boundingClientRect.top)[0];
      if (hit) setCurrentSection(hit.target.id);
    }, { rootMargin: '-12% 0px -65% 0px', threshold: 0 });
    ['plans','comparison','features','payment'].forEach(id => navObserver.observe($('#'+id)));
  }
  navLinks.forEach(a => a.addEventListener('click', () => setCurrentSection(a.hash.slice(1))));

  const animations = new Set();
  function fadeIn(el, duration = 180) {
    if (reducedMotion.matches || !el.animate) return;
    const animation = el.animate([{ opacity: .35 }, { opacity: 1 }], { duration, easing: 'ease-out' });
    animations.add(animation);
    animation.finished.catch(() => {}).finally(() => animations.delete(animation));
  }
  // 参考 React Bits 的 Fade Content / Animated Content，使用原生观察器与 Web Animations。
  // 完成后释放观察和动画对象；静止状态保持原图稿，不持续计算位置。
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        if (reducedMotion.matches || !entry.target.animate) return;
        const animation = entry.target.animate([
          { opacity: .55, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 420, easing: 'cubic-bezier(.2,.7,.25,1)' });
        animations.add(animation);
        animation.finished.catch(() => {}).finally(() => animations.delete(animation));
      });
    }, { threshold: .12 });
    $$('.plan-card, .faq-card, .comparison-section h2, .features-section h2, .payment-section h2').forEach(el => revealObserver.observe(el));
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) { animations.forEach(animation => animation.cancel()); animations.clear(); }
  });

  function tabKeyboard(buttons, select) {
    buttons.forEach((button, index) => button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next !== undefined) { event.preventDefault(); select(next); buttons[next].focus({ preventScroll: true }); }
    }));
  }

  const productTabs = $$('[data-view]');
  const productImage = $('#product-image');
  const originalImage = productImage.getAttribute('src');
  const titleNode = node('40:6931');
  const descriptionNode = node('40:7439');
  const originalTitle = titleNode.innerHTML;
  const originalDescription = descriptionNode.innerHTML;
  let selectedProduct = 0;
  function selectProduct(index) {
    if (index === selectedProduct) return;
    selectedProduct = index;
    const view = data.views[index];
    productTabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tab.querySelector('.tab-bullets')?.remove();
      if (selected && i > 0) {
        const list = document.createElement('ul');
        list.className = 'tab-bullets';
        view.bullets.forEach(copy => { const li = document.createElement('li'); li.textContent = copy; list.append(li); });
        tab.append(list);
      }
    });
    $('#product-panel').setAttribute('aria-labelledby', 'product-tab-'+index);
    titleNode.setAttribute('aria-label', view.title);
    if (index === 0) {
      titleNode.innerHTML = originalTitle;
      descriptionNode.innerHTML = originalDescription;
      productImage.src = originalImage;
      productImage.classList.remove('dynamic-panel-image');
    } else {
      const title = document.createElement('span'); title.className = 'dynamic-panel-title'; title.textContent = view.title; titleNode.replaceChildren(title);
      const description = document.createElement('span'); description.className = 'dynamic-panel-description'; description.textContent = view.description; descriptionNode.replaceChildren(description);
      productImage.src = view.image;
      productImage.classList.add('dynamic-panel-image');
    }
    productImage.alt = view.title + '：订单通专业版功能界面';
    fadeIn(productImage);
  }
  productTabs.forEach((tab, i) => tab.addEventListener('click', () => selectProduct(i)));
  tabKeyboard(productTabs, selectProduct);

  const bank = data.payments.transfer;
  const stickyPrice = $('[data-sticky-price]');
  if (stickyPrice) {
    const formattedPrice = new Intl.NumberFormat('zh-CN').format(data.price);
    stickyPrice.innerHTML = formattedPrice.replaceAll(',', '<span class="sticky-payment__comma">,</span>');
    $('[data-dialog-price]').textContent = formattedPrice;
  }
  for (const [selector, value] of [
    ['[data-bank-dialog-account-name]', bank.accountName],
    ['[data-bank-dialog-bank-name]', bank.bankName],
    ['[data-bank-dialog-account-number]', bank.accountNumber]
  ]) {
    const field = $(selector);
    if (field) field.textContent = value;
  }
  const receiptEmail = $('[data-bank-dialog-email]');
  if (receiptEmail) {
    receiptEmail.textContent = bank.receiptEmail;
    receiptEmail.href = 'mailto:' + bank.receiptEmail;
  }
  $$('[data-copy-bank-field]').forEach(button => button.addEventListener('click', () => copyText(bank[button.dataset.copyBankField])));
  const bankFields = [
    { key: 'accountName', label: '账户名', value: bank.accountName },
    { key: 'bankName', label: '开户行', value: bank.bankName },
    { key: 'accountNumber', label: '银行账号', value: bank.accountNumber }
  ];
  [$('#bank-details')].filter(Boolean).forEach(bankList => {
    bankFields.forEach(field => {
      const row = document.createElement('div'); row.className = 'bank-field';
      const label = document.createElement('dt'); label.textContent = field.label;
      const value = document.createElement('dd'); value.textContent = field.value;
      const button = document.createElement('button'); button.type = 'button'; button.setAttribute('aria-label', '复制'+field.label); button.innerHTML = icon('copy');
      button.addEventListener('click', () => copyText(field.value));
      row.append(label,value,button);bankList.append(row);
    });
  });
  $$('[data-copy-bank="all"]').forEach(button => button.addEventListener('click', () => copyText(bankFields.map(field => field.label+'：'+field.value).join('\n'))));
  const paymentTabs = $$('[data-method]');
  function selectPayment(index) {
    paymentTabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));tab.tabIndex = selected ? 0 : -1;
      const panel = $('#payment-panel-'+tab.dataset.method);panel.hidden = !selected;
      if (selected) fadeIn(panel);
    });
  }
  paymentTabs.forEach((tab, i) => tab.addEventListener('click', () => selectPayment(i)));
  tabKeyboard(paymentTabs, selectPayment);
  const paymentDialog = $('#online-payment-dialog');
  const bankDialog = $('#bank-transfer-dialog');
  let paymentPreviousFocus;
  let bankPreviousFocus;
  const syncModalState = () => document.body.classList.toggle('modal-open', paymentDialog.open || bankDialog.open || $('#contact-dialog').open);
  $$('[data-online-payment], [data-upgrade-payment]').forEach(button => button.addEventListener('click', () => {
    paymentPreviousFocus = document.activeElement;
    paymentDialog.showModal();
    paymentDialog.scrollTop = 0;
    syncModalState();
  }));
  $$('[data-bank-transfer]').forEach(button => button.addEventListener('click', () => {
    bankPreviousFocus = paymentDialog.open ? paymentPreviousFocus : document.activeElement;
    if (paymentDialog.open) paymentDialog.close();
    bankDialog.showModal();
    bankDialog.scrollTop = 0;
    syncModalState();
  }));
  $$('[data-bank-transfer-close]').forEach(button => button.addEventListener('click', () => bankDialog.close()));
  bankDialog.addEventListener('click', event => {
    const rect = bankDialog.getBoundingClientRect();
    if (event.target === bankDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) bankDialog.close();
  });
  bankDialog.addEventListener('close', () => {
    syncModalState();
    bankPreviousFocus?.focus({ preventScroll: true });
  });
  $('[data-payment-close]').addEventListener('click', () => paymentDialog.close());
  paymentDialog.addEventListener('click', event => {
    const rect = paymentDialog.getBoundingClientRect();
    if (event.target === paymentDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) paymentDialog.close();
  });
  paymentDialog.addEventListener('close', () => {
    syncModalState();
    if (!bankDialog.open) paymentPreviousFocus?.focus({ preventScroll: true });
  });

  const dialog = $('#contact-dialog');
  let previousFocus;
  $$('[data-contact]').forEach(button => button.addEventListener('click', () => {
    previousFocus = document.activeElement;dialog.showModal();
    document.body.classList.add('modal-open');
  }));
  $$('[data-dialog-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    syncModalState();
    previousFocus?.focus({ preventScroll: true });
  });
  $('#copy-phone').addEventListener('click', () => copyText('189-0640-0505'));
})();
