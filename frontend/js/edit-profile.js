initLayout('profile', 'Edit Profile');

async function loadCurrentProfile() {
  const user = getCurrentUser();
  try {
    const profile = await apiFetch(`/users/${encodeURIComponent(user.username)}`);
    document.getElementById('bio').value = profile.bio || '';
  } catch (err) {
    showError('form-message', err.message);
  }
}

document.getElementById('profile-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('save-btn');
  setLoading(btn, true, 'Saving...');
  try {
    const bio = document.getElementById('bio').value;
    const result = await apiFetch('/users/me/profile', {
      method: 'PUT',
      body: JSON.stringify({ bio }),
    });

    const avatarFile = document.getElementById('avatar').files[0];
    if (avatarFile) {
      const formData = new FormData();
      formData.append('avatar', avatarFile);
      const token = getToken();
      const res = await fetch('/api/users/me/avatar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const avatarData = await res.json();
      if (!res.ok) throw new Error(avatarData.error || 'Avatar upload failed');
      result.user.avatar_url = avatarData.avatar_url;
    }

    const stored = getCurrentUser();
    setSession(getToken(), { ...stored, bio: result.user.bio, avatar_url: result.user.avatar_url });
    showSuccess('form-message', 'Profile updated successfully!');
    setTimeout(() => {
      window.location.href = `/pages/profile.html?user=${encodeURIComponent(stored.username)}`;
    }, 800);
  } catch (err) {
    showError('form-message', err.message);
  } finally {
    setLoading(btn, false);
  }
});

loadCurrentProfile();
