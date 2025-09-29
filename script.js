// Phonebook app using Fetch API and async JavaScript
// Features: load contacts (fetch), add, update, delete, search
// Uses localStorage to persist changes after initial fetch (since there's no real backend).

// DOM elements
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('nameInput');
const phoneInput = document.getElementById('phoneInput');
const contactId = document.getElementById('contactId');
const contactsBody = document.getElementById('contactsBody');
const searchInput = document.getElementById('searchInput');
const statusEl = document.getElementById('status');

// In-memory contacts array (will be populated by fetch or fallback)
let contacts = [];

// Utility to render contacts (with optional filtering)
function renderContacts(filter='') {
  const q = filter.trim().toLowerCase();
  contactsBody.innerHTML = '';
  const list = contacts.filter(c => {
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q);
  });
  if (list.length === 0) {
    contactsBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No contacts found</td></tr>';
    return;
  }
  list.forEach(contact => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(contact.name)}</td>
      <td>${escapeHtml(contact.phone)}</td>
      <td>
        <div class="btn-group" role="group">
          <button class="btn btn-sm btn-warning edit-btn" data-id="${contact.id}">Edit</button>
          <button class="btn btn-sm btn-danger delete-btn" data-id="${contact.id}">Delete</button>
        </div>
      </td>
    `;
    contactsBody.appendChild(tr);
  });
}

// Basic HTML escaping
function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Save contacts to localStorage
function persist() {
  localStorage.setItem('phonebook_contacts', JSON.stringify(contacts));
}

// Load contacts from localStorage if present
function loadFromStorage() {
  const raw = localStorage.getItem('phonebook_contacts');
  if (raw) {
    try {
      contacts = JSON.parse(raw);
      return true;
    } catch(e) { return false; }
  }
  return false;
}

// Initial fetch to get sample data (async)
async function loadContacts() {
  statusEl.textContent = 'Loading contacts...';
  // If we have data in localStorage, use it (so edits persist between reloads)
  if (loadFromStorage()) {
    renderContacts();
    statusEl.textContent = 'Loaded contacts from local storage.';
    return;
  }

  try {
    // Fetch initial data from the bundled JSON file (simulates an API)
    const res = await fetch('data/contacts.json');
    if (!res.ok) throw new Error('Network response not OK: ' + res.status);
    const data = await res.json();
    // Ensure each contact has an id
    contacts = data.map((c, i) => ({ id: c.id ?? generateId(), name: c.name, phone: c.phone }));
    persist();
    renderContacts();
    statusEl.textContent = 'Contacts loaded from data/contacts.json';
  } catch (err) {
    // Fallback: start with empty list
    console.error('Failed to fetch contacts:', err);
    contacts = [];
    renderContacts();
    statusEl.textContent = 'Failed to load remote data — using empty phonebook.';
  }
}

// Generate simple unique id
function generateId() {
  return 'id-' + Math.random().toString(36).slice(2, 9);
}

// Add or update contact
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  if (!name || !phone) {
    alert('Please enter both name and phone number.');
    return;
  }

  const id = contactId.value;
  if (id) {
    // update
    const idx = contacts.findIndex(c => c.id === id);
    if (idx !== -1) {
      contacts[idx].name = name;
      contacts[idx].phone = phone;
      statusEl.textContent = 'Contact updated.';
    }
    contactId.value = '';
    saveFormReset();
  } else {
    // add new
    const newContact = { id: generateId(), name, phone };
    contacts.push(newContact);
    statusEl.textContent = 'Contact added.';
  }
  persist();
  renderContacts(searchInput.value);
  contactForm.reset();
});

// Handle edit / delete via event delegation
contactsBody.addEventListener('click', (e) => {
  const editBtn = e.target.closest('.edit-btn');
  if (editBtn) {
    const id = editBtn.getAttribute('data-id');
    const contact = contacts.find(c => c.id === id);
    if (contact) {
      nameInput.value = contact.name;
      phoneInput.value = contact.phone;
      contactId.value = contact.id;
      statusEl.textContent = 'Editing contact...';
    }
    return;
  }
  const delBtn = e.target.closest('.delete-btn');
  if (delBtn) {
    const id = delBtn.getAttribute('data-id');
    if (confirm('Delete this contact?')) {
      contacts = contacts.filter(c => c.id !== id);
      persist();
      renderContacts(searchInput.value);
      statusEl.textContent = 'Contact deleted.';
    }
    return;
  }
});

// Search input
searchInput.addEventListener('input', (e) => {
  renderContacts(e.target.value);
});

// helper to reset form
function saveFormReset() {
  contactForm.reset();
  contactId.value = '';
}

// On load
loadContacts();
