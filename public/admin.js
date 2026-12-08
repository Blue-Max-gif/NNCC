const login = document.getElementById('login');
const panel = document.getElementById('panel');
const message = login.querySelector('.status');
const search = document.getElementById('search');
const editor = document.getElementById('editor');
const editForm = editor.querySelector('form');
const editMessage = editForm.querySelector('.status');
let members = [];
let editingId = null;

// Creates an element. Member details are always shown as plain text, never as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

async function load() {
  const res = await fetch('/api/admin/members');
  login.hidden = res.ok;
  panel.hidden = !res.ok;
  if (!res.ok) {
    if (res.status !== 401) message.textContent = 'Could not load members. Please refresh.';
    editor.close();
    return;
  }
  members = await res.json();
  document.getElementById('count').textContent = `Registered members: ${members.length}`;
  draw();
}

function draw() {
  const term = search.value.trim().toLowerCase();
  const shown = members.filter((m) =>
    [m.memberId, m.fullName, m.phone, m.email, m.institution, m.course, m.location].join(' ').toLowerCase().includes(term));
  panel.querySelector('tbody').replaceChildren(...shown.map((m) => {
    const joined = new Date(m.createdAt).toLocaleDateString('en-GB');
    const cells = [m.memberId, m.fullName, m.phone, m.email, m.institution, m.course, m.yearOfStudy, m.location, joined];
    return el('tr', {},
      ...cells.map((value) => el('td', { textContent: value })),
      el('td', { className: 'actions' },
        el('button', { className: 'link', textContent: 'Edit', onclick: () => openEditor(m) }),
        el('a', { textContent: 'Form', href: `/api/admin/members/${m._id}/form.pdf` }),
        el('button', { className: 'link bad', textContent: 'Delete', onclick: () => remove(m) })));
  }));
}

function openEditor(member) {
  editingId = member._id;
  document.getElementById('editing-id').textContent = member.memberId;
  editMessage.textContent = '';
  for (const input of editForm.querySelectorAll('[name]')) input.value = member[input.name];
  editor.showModal();
}

async function remove(member) {
  if (!confirm(`Delete ${member.fullName} (${member.memberId})? This cannot be undone.`)) return;
  const res = await fetch(`/api/admin/members/${member._id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 401) alert((await res.json()).error);
  load();
}

editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch(`/api/admin/members/${editingId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(editForm)))
  });
  if (!res.ok && res.status !== 401) {
    editMessage.textContent = (await res.json()).error;
    return;
  }
  editor.close();
  load();
});

document.getElementById('cancel').addEventListener('click', () => editor.close());
search.addEventListener('input', draw);

login.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(login)))
  });
  message.textContent = res.ok ? '' : (await res.json()).error;
  if (res.ok) { login.reset(); load(); }
});

document.getElementById('logout').addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  load();
});

load();
