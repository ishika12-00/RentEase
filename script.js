document.addEventListener('DOMContentLoaded', () => {
  // Set today's date as default on date inputs
  const todayISO = new Date().toISOString().split('T')[0];
  document.getElementById('recDate').value = todayISO;
  document.getElementById('agrStartDate').value = todayISO;

  // Tab switching elements
  const tabs = document.querySelectorAll('.doc-tab');
  const receiptForm = document.getElementById('receiptForm');
  const agreementForm = document.getElementById('agreementForm');
  const sidebarHintText = document.getElementById('sidebarHintText');

  function switchDocumentTab(target) {
    tabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === target);
    });

    if (target === 'receipt') {
      receiptForm.classList.add('active');
      agreementForm.classList.remove('active');
      sidebarHintText.textContent =
        'Have your tenant details, property address and payment information ready.';
    } else {
      agreementForm.classList.add('active');
      receiptForm.classList.remove('active');
      sidebarHintText.textContent =
        'Have landlord and tenant names, property address, rent, deposit and lease dates ready.';
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => switchDocumentTab(tab.dataset.tab));
  });

  // Hero quick-jump buttons
  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-jump-tab');
      switchDocumentTab(targetTab);
      document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Live Hero Card Preview binding (Monthly Receipt inputs)
  const recTenantInput = document.getElementById('recTenant');
  const recAddressInput = document.getElementById('recAddress');
  const recMonthInput = document.getElementById('recMonth');
  const recAmountInput = document.getElementById('recAmount');
  const recCurrencyInput = document.getElementById('recCurrency');

  const heroMonth = document.getElementById('heroPreviewMonth');
  const heroTenant = document.getElementById('heroPreviewTenant');
  const heroAddress = document.getElementById('heroPreviewAddress');
  const heroAmount = document.getElementById('heroPreviewAmount');

  function updateHeroPreview() {
    heroMonth.textContent = recMonthInput.value || 'November 2026';
    heroTenant.textContent = recTenantInput.value.trim() || '[Tenant name]';
    heroAddress.textContent = recAddressInput.value.trim() || '[Rental property address]';

    const rawAmount = parseFloat(recAmountInput.value);
    if (!isNaN(rawAmount) && rawAmount > 0) {
      heroAmount.textContent = `${recCurrencyInput.value}${rawAmount.toLocaleString()}`;
    } else {
      heroAmount.textContent = '[Amount]';
    }
  }

  [recTenantInput, recAddressInput, recMonthInput, recAmountInput, recCurrencyInput].forEach(
    (el) => el.addEventListener('input', updateHeroPreview)
  );

  // Modal & Document Generation
  const modal = document.getElementById('previewModal');
  const printableArea = document.getElementById('printableArea');
  const modalDocType = document.getElementById('modalDocType');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const printDocBtn = document.getElementById('printDocBtn');
  const copyDocBtn = document.getElementById('copyDocBtn');

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  function openPreviewModal(badgeText, htmlContent) {
    modalDocType.textContent = badgeText;
    printableArea.innerHTML = htmlContent;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closePreviewModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  closeModalBtn.addEventListener('click', closePreviewModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePreviewModal();
  });

  printDocBtn.addEventListener('click', () => {
    window.print();
  });

  copyDocBtn.addEventListener('click', () => {
    const plainText = printableArea.innerText;
    navigator.clipboard.writeText(plainText).then(() => {
      const original = copyDocBtn.textContent;
      copyDocBtn.textContent = 'Copied!';
      setTimeout(() => (copyDocBtn.textContent = original), 1800);
    });
  });

  // Generate Monthly Rent Receipt
  receiptForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const landlord = escapeHTML(document.getElementById('recLandlord').value.trim());
    const tenant = escapeHTML(recTenantInput.value.trim());
    const address = escapeHTML(recAddressInput.value.trim());
    const month = escapeHTML(recMonthInput.value);
    const currency = escapeHTML(recCurrencyInput.value);
    const amount = parseFloat(recAmountInput.value).toLocaleString();
    const payDate = formatDate(document.getElementById('recDate').value);
    const method = escapeHTML(document.getElementById('recMethod').value);
    const receiptId = 'RE-' + Math.floor(100000 + Math.random() * 900000);

    const receiptHTML = `
      <div class="doc-header-bar">
        <div>
          <h2>RENT RECEIPT</h2>
          <p style="color:#75625d; font-size:0.85rem;">Official Payment Acknowledgement</p>
        </div>
        <div class="doc-meta-tag">
          <strong>Receipt No:</strong> ${receiptId}<br />
          <strong>Date Issued:</strong> ${payDate}
        </div>
      </div>

      <div class="doc-summary-box">
        <div>
          <span style="font-size:0.75rem; color:#75625d; display:block;">RENTAL PERIOD</span>
          <strong style="font-size:1.1rem; color:#432820;">${month}</strong>
        </div>
        <div style="text-align:right;">
          <span style="font-size:0.75rem; color:#75625d; display:block;">AMOUNT RECEIVED</span>
          <strong style="font-size:1.4rem; color:#432820;">${currency}${amount}</strong>
        </div>
      </div>

      <table class="doc-table">
        <tr><td>Received From (Tenant)</td><td>${tenant}</td></tr>
        <tr><td>Received By (Landlord)</td><td>${landlord}</td></tr>
        <tr><td>Rental Property Address</td><td>${address}</td></tr>
        <tr><td>Payment Date</td><td>${payDate}</td></tr>
        <tr><td>Payment Method</td><td>${method}</td></tr>
      </table>

      <p style="font-size:0.88rem; color:#4a3b37; margin-top:20px;">
        Received with thanks the sum of <strong>${currency}${amount}</strong> from <strong>${tenant}</strong> towards monthly rent for the property located at <strong>${address}</strong> for the period of <strong>${month}</strong>.
      </p>

      <div class="signature-row">
        <div class="sig-box">Landlord Signature (${landlord})</div>
        <div class="sig-box">Date: ${payDate}</div>
      </div>
    `;

    openPreviewModal('MONTHLY RENT RECEIPT', receiptHTML);
  });

  // Generate Tenant Rent Agreement
  agreementForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const landlord = escapeHTML(document.getElementById('agrLandlord').value.trim());
    const tenant = escapeHTML(document.getElementById('agrTenant').value.trim());
    const address = escapeHTML(document.getElementById('agrAddress').value.trim());
    const currency = escapeHTML(document.getElementById('agrCurrency').value);
    const rent = parseFloat(document.getElementById('agrRent').value).toLocaleString();
    const deposit = parseFloat(document.getElementById('agrDeposit').value).toLocaleString();
    const startDate = formatDate(document.getElementById('agrStartDate').value);
    const duration = escapeHTML(document.getElementById('agrDuration').value);
    const notice = escapeHTML(document.getElementById('agrNotice').value);
    const customTerms = escapeHTML(document.getElementById('agrTerms').value.trim());

    const agreementHTML = `
      <div class="doc-header-bar">
        <div>
          <h2>RESIDENTIAL RENT AGREEMENT</h2>
          <p style="color:#75625d; font-size:0.85rem;">Standard Tenancy Terms &amp; Conditions</p>
        </div>
        <div class="doc-meta-tag">
          <strong>Effective Date:</strong> ${startDate}<br />
          <strong>Term:</strong> ${duration}
        </div>
      </div>

      <p style="font-size:0.92rem; margin-bottom:16px;">
        This Rent Agreement is made and executed on <strong>${startDate}</strong> between <strong>${landlord}</strong> (hereinafter referred to as the "Landlord") and <strong>${tenant}</strong> (hereinafter referred to as the "Tenant").
      </p>

      <table class="doc-table">
        <tr><td>Premises Address</td><td>${address}</td></tr>
        <tr><td>Tenancy Duration</td><td>${duration} starting ${startDate}</td></tr>
        <tr><td>Monthly Rent</td><td>${currency}${rent} per month</td></tr>
        <tr><td>Security Deposit</td><td>${currency}${deposit} (Refundable upon vacation)</td></tr>
        <tr><td>Termination Notice</td><td>${notice} prior written notice by either party</td></tr>
      </table>

      <h4 style="color:#432820; margin-top:20px; font-size:0.95rem;">Agreed Terms &amp; Covenants:</h4>
      <ol class="doc-clause-list">
        <li>The Tenant agrees to pay the monthly rent of <strong>${currency}${rent}</strong> promptly on or before the 5th day of each calendar month.</li>
        <li>The refundable security deposit of <strong>${currency}${deposit}</strong> shall be returned at the end of the tenancy after deducting any unpaid dues or damages beyond normal wear and tear.</li>
        <li>The premises shall be used strictly for residential purposes and shall not be sublet without the Landlord's prior written consent.</li>
        <li>Either party may terminate this agreement by providing <strong>${notice}</strong> written notice.</li>
        ${customTerms ? `<li>${customTerms}</li>` : ''}
      </ol>

      <div class="signature-row">
        <div class="sig-box">Landlord Signature<br /><strong>${landlord}</strong></div>
        <div class="sig-box">Tenant Signature<br /><strong>${tenant}</strong></div>
      </div>
    `;

    openPreviewModal('TENANT RENT AGREEMENT', agreementHTML);
  });
});