redirectIfAuthed();

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('register-btn');
  setLoading(btn, true, 'Creating account...');
  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('register-username').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value,
      }),
    });
    setSession(data.token, data.user);
    window.location.href = '/pages/feed.html';
  } catch (err) {
    showError('register-error', err.message);
  } finally {
    setLoading(btn, false);
  }
});
