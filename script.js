/* DesignDesk – Requester Dashboard
   Demo build: data is kept in the browser (localStorage).
   For production, replace the load/save helpers with calls to your backend
   and store passwords hashed on the server, never in plain text. */

// Replace `color` with a `photo` URL and swap av() for an <img> to show real profile photos.
const DESIGNERS = [
  { id: 1, name: 'Aarav Sharma', role: 'UI/UX Designer',       color: '#2f5bea' },
  { id: 2, name: 'Meera Nair',   role: 'Graphic Designer',     color: '#c2417a' },
  { id: 3, name: 'Rohan Iyer',   role: 'Motion Designer',      color: '#1f9d6b' },
  { id: 4, name: 'Sana Khan',    role: 'Product Designer',     color: '#b7780a' },
  { id: 5, name: 'Dev Patel',    role: 'Brand Designer',       color: '#7a4fd1' },
  { id: 6, name: 'Isha Rao',     role: 'Illustrator',          color: '#16212e' }
];

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('Storage failed', e); } };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const des = id => DESIGNERS.find(d => d.id == id);
const av = (d, size = '') => `<span class="av ${size}" style="background:${d.color}">${d.name.split(' ').map(n => n[0]).join('')}</span>`;

let users = load('dd_users', []), me = load('dd_me', null), tasks = load('dd_tasks', []),
    chats = load('dd_chats', {}), notes = load('dd_notes', []), current = null, signup = false;

/* ---------- Auth ---------- */
$('#authSwitch').onclick = e => {
  e.preventDefault(); signup = !signup;
  $('#authTitle').textContent = $('#authBtn').textContent = signup ? 'Create account' : 'Log in';
  $('#authSwitchText').textContent = signup ? 'Already have an account?' : 'New here?';
  $('#authSwitch').textContent = signup ? 'Log in' : 'Create an account';
  $('#authErr').textContent = '';
};
$('#authForm').onsubmit = e => {
  e.preventDefault();
  const em = $('#email').value.trim().toLowerCase(), pw = $('#password').value, err = $('#authErr');
  if (!/^\S+@\S+\.\S+$/.test(em)) return err.textContent = 'Enter a valid email address.';
  if (pw.length < 6) return err.textContent = 'Use a password with at least 6 characters.';
  const u = users.find(x => x.email === em);
  if (signup) {
    if (u) return err.textContent = 'This email already has an account. Log in instead.';
    users.push({ email: em, pw }); save('dd_users', users);
  } else if (!u || u.pw !== pw) return err.textContent = 'Email or password is incorrect.';
  me = em; save('dd_me', me); $('#authForm').reset(); boot();
};
$('#logout').onclick = () => { me = null; save('dd_me', null); location.reload(); };

function boot() {
  $('#auth').hidden = true; $('#app').hidden = false;
  $('#meAv').textContent = me[0].toUpperCase(); $('#meAv').style.background = '#2f5bea';
  $('#meEmail').textContent = me;
  go('home'); renderNotes();
}

/* ---------- Navigation ---------- */
const titles = { home: 'Home', designers: 'Designers', chat: 'Chat' };
function go(view) {
  $$('.view').forEach(v => v.hidden = v.id !== 'view-' + view);
  $$('.sidebar nav button').forEach(b => b.classList.toggle('active', b.dataset.view === (view === 'chat' ? 'designers' : view)));
  $('#pageTitle').textContent = titles[view];
  if (view === 'home') renderHome();
  if (view === 'designers') renderDesigners();
}
$$('.sidebar nav button').forEach(b => b.onclick = () => go(b.dataset.view));
$('#backBtn').onclick = () => go('designers');

/* ---------- Home ---------- */
const mine = () => tasks.filter(t => t.owner === me);
function renderHome() {
  const t = mine(), done = t.filter(x => x.status === 'Completed').length;
  $('#sTotal').textContent = t.length; $('#sDone').textContent = done; $('#sPend').textContent = t.length - done;
  $('#homeDesigners').innerHTML = DESIGNERS.map(d =>
    `<button class="chip" data-id="${d.id}">${av(d)}<span><b>${esc(d.name)}</b><small>${esc(d.role)}</small></span></button>`).join('');
  $$('#homeDesigners .chip').forEach(c => c.onclick = () => openChat(c.dataset.id));
  $('#taskList').innerHTML = t.length
    ? `<table><thead><tr><th>Project</th><th>Task</th><th>Designer</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>` +
      t.slice().reverse().map(x => `<tr><td>${esc(x.project)}</td><td>${esc(x.name)}${x.files.length ? ' 📎' + x.files.length : ''}</td>
        <td>${esc(des(x.designer).name)}</td><td>${esc(x.date)}</td>
        <td><span class="tag ${x.status === 'Completed' ? 'done' : ''}">${x.status}</span></td>
        <td>${x.status === 'Pending' ? `<button class="btn small" data-done="${x.id}" title="Demo only: a designer would normally do this">Mark complete</button>` : ''}</td></tr>`).join('') +
      '</tbody></table>'
    : '<p class="empty">No tasks yet. Select “New request” to send your first one.</p>';
  $$('[data-done]').forEach(b => b.onclick = () => {
    const x = tasks.find(t => t.id == b.dataset.done); x.status = 'Completed'; save('dd_tasks', tasks);
    addNote(`${des(x.designer).name} completed “${x.name}”.`); renderHome();
  });
}

/* ---------- PDF report (uses the browser's Save as PDF) ---------- */
$('#report').onclick = () => {
  const t = mine(), done = t.filter(x => x.status === 'Completed').length;
  $('#reportArea').innerHTML = `<h1>Task report</h1><p>${esc(me)} · ${new Date().toLocaleDateString()}</p>
    <p>Requested: <b>${t.length}</b> &nbsp; Completed: <b>${done}</b> &nbsp; Pending: <b>${t.length - done}</b></p>
    <table><thead><tr><th>Project</th><th>Task</th><th>Designer</th><th>Date</th><th>Status</th></tr></thead><tbody>` +
    t.map(x => `<tr><td>${esc(x.project)}</td><td>${esc(x.name)}</td><td>${esc(des(x.designer).name)}</td><td>${esc(x.date)}</td><td>${x.status}</td></tr>`).join('') + '</tbody></table>';
  window.print(); // choose "Save as PDF" as the destination
};

/* ---------- Designers ---------- */
function renderDesigners() {
  $('#designerGrid').innerHTML = DESIGNERS.map(d =>
    `<button class="card" data-id="${d.id}">${av(d, 'lg')}<b>${esc(d.name)}</b><small>${esc(d.role)}</small></button>`).join('');
  $$('#designerGrid .card').forEach(c => c.onclick = () => openChat(c.dataset.id));
}

/* ---------- Chat ---------- */
const key = () => me + '|' + current;
function openChat(id) {
  current = id; const d = des(id);
  $('#chatWho').className = 'who'; $('#chatWho').innerHTML = `${av(d)}<span><b>${esc(d.name)}</b><br><small class="muted">${esc(d.role)}</small></span>`;
  go('chat'); renderMsgs();
}
function renderMsgs() {
  const list = chats[key()] || [];
  $('#msgs').innerHTML = list.length ? list.map(m =>
    `<div class="msg ${m.from}">${m.text ? esc(m.text) : ''}${m.img ? `<img src="${m.img}" alt="${esc(m.file)}">` : m.file ? `📎 ${esc(m.file)}` : ''}</div>`).join('')
    : '<p class="empty">No messages yet. Say hello and share your brief.</p>';
  $('#msgs').scrollTop = $('#msgs').scrollHeight;
}
function post(msg) {
  const k = key(); (chats[k] = chats[k] || []).push(msg); save('dd_chats', chats); renderMsgs();
  const who = current, owner = me;
  setTimeout(() => { // demo auto-reply so you can see notifications working
    const kk = owner + '|' + who; (chats[kk] = chats[kk] || []).push({ from: 'them', text: 'Thanks, got it. I will take a look and reply soon.' });
    save('dd_chats', chats); if (current == who && me === owner && !$('#view-chat').hidden) renderMsgs();
    addNote(`New message from ${des(who).name}.`);
  }, 1500);
}
$('#chatForm').onsubmit = e => {
  e.preventDefault(); const t = $('#chatText').value.trim(); if (!t) return;
  $('#chatText').value = ''; post({ from: 'me', text: t });
};
$('#chatFile').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (f.type.startsWith('image/') && f.size < 400000) {
    const r = new FileReader(); r.onload = () => post({ from: 'me', file: f.name, img: r.result }); r.readAsDataURL(f);
  } else post({ from: 'me', file: f.name }); // demo stores the name only; upload the file to your server in production
};

/* ---------- Notifications ---------- */
function addNote(text) { notes.push({ owner: me, text, read: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }); save('dd_notes', notes); renderNotes(); }
function renderNotes() {
  const n = notes.filter(x => x.owner === me).reverse(), unread = n.filter(x => !x.read).length;
  $('#badge').hidden = !unread; $('#badge').textContent = unread;
  $('#notePanel').innerHTML = n.length ? n.slice(0, 8).map(x => `<div class="note">${esc(x.text)}<small>${x.time}</small></div>`).join('') : '<p class="muted">No notifications yet.</p>';
}
$('#bell').onclick = e => {
  e.stopPropagation(); $('#profileMenu').hidden = true;
  const open = $('#notePanel').hidden; $('#notePanel').hidden = !open;
  if (open) { notes.forEach(x => { if (x.owner === me) x.read = true; }); save('dd_notes', notes); setTimeout(renderNotes, 600); }
};
$('#profileBtn').onclick = e => { e.stopPropagation(); $('#notePanel').hidden = true; $('#profileMenu').hidden = !$('#profileMenu').hidden; };
document.addEventListener('click', e => { if (!e.target.closest('.pop-wrap')) { $('#notePanel').hidden = true; $('#profileMenu').hidden = true; } });

/* ---------- New request popup ---------- */
$('#fDesigner').innerHTML = '<option value="">Select a designer</option>' + DESIGNERS.map(d => `<option value="${d.id}">${esc(d.name)} – ${esc(d.role)}</option>`).join('');
$('#fDesigner').onchange = e => { const d = des(e.target.value); $('#fAv').innerHTML = d ? av(d) : ''; };
const closeModal = () => { $('#modal').hidden = true; };
$('#newReq').onclick = () => { $('#reqForm').reset(); $('#fAv').innerHTML = ''; $('#reqErr').textContent = ''; $('#modal').hidden = false; $('#fProject').focus(); };
$('#closeModal').onclick = $('#cancelReq').onclick = closeModal;
$('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#reqForm').onsubmit = e => {
  e.preventDefault();
  const p = $('#fProject').value.trim(), n = $('#fTask').value.trim(), d = $('#fDesc').value.trim(), g = $('#fDesigner').value,
        files = [...$('#fFiles').files], err = $('#reqErr');
  if (!p || !n || !d || !g) return err.textContent = 'Fill in project name, task name, description, and designer.';
  if (files.some(f => f.size > 10 * 1024 * 1024)) return err.textContent = 'Each file must be 10 MB or smaller.';
  tasks.push({ id: Date.now(), owner: me, project: p, name: n, desc: d, designer: +g, files: files.map(f => f.name), status: 'Pending', date: new Date().toLocaleDateString() });
  save('dd_tasks', tasks); closeModal(); renderHome();
  addNote(`Request “${n}” sent to ${des(g).name}.`);
};

/* ---------- Start ---------- */
if (me && users.some(u => u.email === me)) boot();
