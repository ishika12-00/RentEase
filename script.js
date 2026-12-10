const $ = id => document.getElementById(id);

const months = [
'April','May','June','July','August','September',
'October','November','December','January','February','March'
];

let currentUser = null;
let authMode = 'login';
let activeReceipt = null;

const monthGrid = $('monthGrid');

months.forEach((m, i) => {
let d = document.createElement('label');
d.className = 'month';
d.innerHTML = `<input type="checkbox" value="${m}" checked> ${m}`;
monthGrid.appendChild(d);
});

function getUsers() {
return JSON.parse(localStorage.getItem('rentease_users') || '{}');
}

function getDocs() {
return JSON.parse(localStorage.getItem('rentease_docs') || '{}');
}

function docsForUser() {
return getDocs()[currentUser || 'guest'] || [];
}

function setDocs(docs) {
let all = getDocs();
all[currentUser || 'guest'] = docs;
localStorage.setItem('rentease_docs', JSON.stringify(all));
refreshDashboard();
}

function toast(msg) {
$('toast').textContent = msg;
$('toast').classList.add('show');
setTimeout(() => $('toast').classList.remove('show'), 2600);
}

function openAuth() {
authMode = 'login';
renderAuth();
$('authModal').classList.add('show');
}

function closeAuth() {
$('authModal').classList.remove('show');
}

function toggleAuthMode() {
authMode = authMode === 'login' ? 'signup' : 'login';
renderAuth();
}

function renderAuth() {
$('authTitle').textContent =
authMode === 'login' ? 'Welcome back' : 'Create your account';

$('authDesc').textContent =
authMode === 'login'
? 'Sign in to access your saved agreements and receipts.'
: 'Create an account to keep your rental documents organised.';

$('authSubmit').textContent =
authMode === 'login' ? 'Sign in' : 'Create account';

$('confirmField').classList.toggle('hidden', authMode === 'login');

$('switchText').textContent =
authMode === 'login' ? 'New to RentEase?' : 'Already have an account?';

$('switchAuth').textContent =
authMode === 'login' ? 'Create an account' : 'Sign in';
}

$('authForm').addEventListener('submit', e => {
e.preventDefault();

let email = $('authEmail').value.trim().toLowerCase();
let pass = $('authPassword').value;
let users = getUsers();

if (authMode === 'signup') {

if (pass !== $('authConfirm').value) {
toast('Passwords do not match.');
return;
}

if (users[email]) {
toast('Account already exists. Please sign in.');
return;
}

users[email] = pass;

localStorage.setItem('rentease_users', JSON.stringify(users));

toast('Account created successfully.');

} else if (users[email] !== pass) {

toast('Email or password is incorrect.');
return;

}

currentUser = email;

closeAuth();
updateAccount();
refreshDashboard();
});

function updateAccount() {
$('userLabel').textContent = currentUser || 'Demo workspace';

$('accountBtn').classList.toggle('hidden', !!currentUser);
$('logoutBtn').classList.toggle('hidden', !currentUser);
}

function logout() {
currentUser = null;
updateAccount();
refreshDashboard();
openAuth();
}

function validatePAN(input) {

let ok = !input.value || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(input.value);

input.setCustomValidity(
ok ? '' : 'Enter a valid PAN, e.g. ABCDE1234F'
);

let hint = $(input.id === 'rPAN' ? 'rPANHint' : 'panAgreementHint');

if (hint) {
hint.textContent = ok
? (input.value ? 'PAN format looks valid.' : 'PAN format: 5 letters, 4 digits, 1 letter.')
: 'Invalid PAN format. Example: ABCDE1234F';

hint.style.color = ok ? '' : '#b33';
}

return ok;
}

const val = id => $(id).value.trim();

const money = n =>
'₹' + Number(n || 0).toLocaleString('en-IN');

function agreementHTML() {

let landlord = val('landlord') || '________________';
let tenant = val('tenant') || '________________';
let address = val('address') || '________________';
let rent = val('rent');
let deposit = val('deposit');
let start = val('startDate');
let end = val('endDate');

return `
<h3>RENTAL AGREEMENT</h3>

<p>
This Rental Agreement is made between
<b>${landlord}</b> (Landlord) and
<b>${tenant}</b> (Tenant) for the premises described below.
</p>

<h4>1. PROPERTY</h4>
<p>${address}</p>

<h4>2. TERM</h4>
<p>
The tenancy shall commence on
<b>${start || '__________'}</b> and end on
<b>${end || '__________'}</b>,
subject to the terms agreed by both parties.
</p>

<h4>3. MONTHLY RENT</h4>
<p>
The Tenant shall pay monthly rent of
<b>${rent ? money(rent) : '₹________'}</b>,
due on or before the
<b>${val('dueDay') || '1st'}</b> of each month.
</p>

<h4>4. SECURITY DEPOSIT</h4>
<p>
A refundable security deposit of
<b>${deposit ? money(deposit) : '₹________'}</b>
shall be held and returned subject to lawful deductions
and settlement of dues.
</p>

<h4>5. NOTICE PERIOD</h4>
<p>
Either party shall provide
<b>${val('notice') || '30 days'}</b>
written notice to terminate the tenancy,
subject to applicable law and this agreement.
</p>

<h4>6. USE AND MAINTENANCE</h4>
<p>
The premises shall be used for lawful residential purposes.
The Tenant shall take reasonable care of the property
and report maintenance issues to the Landlord.
</p>

<h4>7. UTILITIES AND OTHER TERMS</h4>
<p>
Utility payments and other responsibilities shall be
as mutually agreed.
${val('terms') || 'Any additional terms should be recorded here in writing.'}
</p>

<p style="margin-top:17px">
Both parties confirm that they have read and understood
this agreement and agree to its terms.
</p>

<div class="signature">
<div class="sig">Landlord signature & date</div>
<div class="sig">Tenant signature & date</div>
</div>

<p style="margin-top:24px">
Witness 1: ____________________
&nbsp;&nbsp; Witness 2: ____________________
</p>

<p style="font-size:10px;color:#777;margin-top:22px">
Prepared using RentEase • Review local stamp duty and
registration requirements before execution.
</p>
`;
}

function updateAgreementPreview() {
$('agreementPreview').innerHTML = agreementHTML();
}

$('agreementForm').addEventListener('input', updateAgreementPreview);
$('agreementForm').addEventListener('change', updateAgreementPreview);

function saveAgreement() {

if (!$('agreementForm').reportValidity()) return;

if (!validatePAN($('panAgreement'))) return;

let doc = {
id: Date.now(),
type: 'Agreement',
title: 'Rent agreement – ' + val('tenant'),
date: new Date().toLocaleDateString('en-IN'),
html: agreementHTML(),
data: {
landlord: val('landlord'),
tenant: val('tenant')
}
};

let docs = docsForUser();

docs.unshift(doc);

setDocs(docs);

toast('Agreement saved to My Documents.');
}

function printDoc() {
updateAgreementPreview();
window.print();
}

function selectAllMonths() {
monthGrid.querySelectorAll('input').forEach(x => x.checked = true);
}

function clearMonths() {
monthGrid.querySelectorAll('input').forEach(x => x.checked = false);
}

function generateReceipts() {

let fields = ['rTenant', 'rLandlord', 'rAddress', 'rRent'];

if (fields.some(id => !val(id))) {
toast('Please complete the required receipt details.');
return;
}

if (!validatePAN($('rPAN'))) return;

let selected = [
...monthGrid.querySelectorAll('input:checked')
].map(x => x.value);

if (!selected.length) {
toast('Select at least one month.');
return;
}

let docs = docsForUser();
let created = [];

selected.forEach(m => {

let html = receiptHTML(m);

let doc = {
id: Date.now() + created.length,
type: 'Receipt',
title: `Rent receipt – ${m} ${$('fy').value}`,
date: new Date().toLocaleDateString('en-IN'),
html
};

docs.unshift(doc);
created.push(doc);

});

setDocs(docs);

activeReceipt = created[0];

$('receiptPreview').innerHTML =
activeReceipt.html +
'<div class="actions no-print"><button class="btn gold" onclick="window.print()">Print / Save PDF</button></div>';

toast(`${created.length} receipt(s) saved.`);
}

function receiptHTML(month) {

return `
<div style="text-align:center">

<div style="font:700 10px Arial;letter-spacing:2px;color:#a77935">
RENTEASE · RENT RECORD
</div>

<h3 style="margin-top:8px">RENT RECEIPT</h3>

<p>Financial Year ${$('fy').value} · ${month}</p>

</div>

<hr style="border:0;border-top:1px solid #ddd;margin:18px 0">

<p><b>Received from:</b> ${val('rTenant')}</p>

<p><b>Amount:</b> ${money(val('rRent'))}</p>

<p><b>For property:</b> ${val('rAddress')}</p>

<p><b>Rent paid to:</b> ${val('rLandlord')}</p>

<p><b>Payment mode:</b> ${val('rMode')}</p>

<p><b>Landlord PAN:</b> ${val('rPAN') || 'Not provided'}</p>

<p style="margin-top:20px">
Received the above amount towards rent for the month of
<b>${month}</b>.
</p>

<div class="signature">
<div class="sig">Tenant signature</div>
<div class="sig">Landlord signature</div>
</div>

<p style="font-size:10px;color:#777;margin-top:25px">
Please retain this receipt with proof of payment.
This receipt should only be used where rent has actually been paid.
</p>
`;
}

function refreshDashboard() {

let docs = docsForUser();

$('statDocs').textContent = docs.length;

$('statAgreements').textContent =
docs.filter(d => d.type === 'Agreement').length;

$('statReceipts').textContent =
docs.filter(d => d.type === 'Receipt').length;

let list = $('documentsList');

if (!docs.length) {

list.innerHTML = `
<div class="empty">
No saved documents yet.<br>
Create an agreement or rent receipt to see it here.
</div>`;

return;
}

list.innerHTML = docs.map(d => `
<div class="doc-item">

<div>
<strong>${escapeHTML(d.title)}</strong>
<small>${d.type} · ${d.date}</small>
</div>

<div style="display:flex;gap:7px">

<button class="btn secondary" onclick="openSaved(${d.id})">
Open
</button>

<button class="btn outline" onclick="deleteDoc(${d.id})">
Delete
</button>

</div>
</div>
`).join('');

}

function escapeHTML(s) {

return String(s).replace(/[&<>"']/g, c => ({
'&': '&amp;',
'<': '&lt;',
'>': '&gt;',
'"': '&quot;',
"'": '&#39;'
}[c]));

}

function openSaved(id) {

let d = docsForUser().find(x => x.id === id);

if (!d) return;

switchTab(d.type === 'Agreement' ? 'agreement' : 'receipt');

if (d.type === 'Agreement') {
$('agreementPreview').innerHTML = d.html;
} else {
$('receiptPreview').innerHTML = d.html;
activeReceipt = d;
}

window.scrollTo({
top: 0,
behavior: 'smooth'
});

}

function deleteDoc(id) {

if (!confirm('Delete this saved document?')) return;

setDocs(docsForUser().filter(d => d.id !== id));

toast('Document deleted.');
}

function switchTab(tab) {

document.querySelectorAll('.tab').forEach(b =>
b.classList.toggle('active', b.dataset.tab === tab)
);

['agreement', 'receipt', 'documents'].forEach(t =>
$(t + 'View').classList.toggle('hidden', t !== tab)
);

if (tab === 'documents') refreshDashboard();

}

document.querySelectorAll('.tab').forEach(b =>
b.addEventListener('click', () => switchTab(b.dataset.tab))
);

updateAgreementPreview();
updateAccount();
refreshDashboard();

setTimeout(() => {
if (!currentUser) openAuth();
}, 3000);
