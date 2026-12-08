const form = document.querySelector('form');
const status = form.querySelector('.status');
const button = form.querySelector('button');
const success = document.getElementById('success');

async function showCount() {
  try {
    const res = await fetch('/api/members/count');
    if (!res.ok) return;
    const { count } = await res.json();
    document.getElementById('count').textContent = count;
    document.querySelector('.count').hidden = false;
  } catch { /* the count is optional, so stay quiet */ }
}
showCount();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  button.disabled = true;
  success.hidden = true;
  status.className = 'status';
  status.textContent = 'Sending…';
  try {
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    form.reset();
    status.textContent = '';
    document.getElementById('success-message').textContent = result.message;
    document.getElementById('member-id').textContent = result.memberId;
    document.getElementById('download').href = result.formUrl;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showCount();
  } catch (err) {
    status.classList.add('bad');
    status.textContent = err.message || 'Could not send. Check your connection.';
  } finally {
    button.disabled = false;
  }
});
