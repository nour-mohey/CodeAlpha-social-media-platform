redirectIfAuthed();

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  setLoading(btn, true, 'Logging in...');
  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value,
      }),
    });
    setSession(data.token, data.user);
    window.location.href = '/pages/feed.html';
  } catch (err) {
    showError('login-error', err.message);
  } finally {
    setLoading(btn, false);
  }
});
