initLayout('profile', 'Profile');

const params = new URLSearchParams(window.location.search);
const profileUsername = params.get('user') || getCurrentUser().username;
const currentUser = getCurrentUser();
const isOwnProfile = profileUsername === currentUser.username;

async function loadProfile() {
  try {
    const user = await apiFetch(`/users/${encodeURIComponent(profileUsername)}`);
    let followBtn = '';
    if (!isOwnProfile) {
      const status = await apiFetch(`/users/${user.id}/follow-status`);
      followBtn = `<button class="btn-primary btn-sm" id="follow-btn" onclick="toggleFollow(${user.id})">${status.isFollowing ? 'Unfollow' : 'Follow'}</button>`;
    } else {
      followBtn = `<a href="/pages/edit-profile.html" class="btn-primary btn-sm btn-link">Edit Profile</a>`;
    }

    const avatarContent = user.avatar_url
      ? `<img src="${user.avatar_url}" alt="${user.username}">`
      : user.username[0].toUpperCase();

    document.getElementById('profile-header').innerHTML = `
      <div class="profile-header">
        <div class="profile-avatar">${avatarContent}</div>
        <div class="profile-name">${escapeHtml(user.username)}</div>
        <div class="profile-username">@${escapeHtml(user.username)}</div>
        <div class="profile-bio">${escapeHtml(user.bio || 'No bio yet')}</div>
        <div class="profile-stats">
          <div class="stat"><div class="stat-value">${user.posts_count}</div><div class="stat-label">Posts</div></div>
          <div class="stat"><div class="stat-value">${user.followers_count}</div><div class="stat-label">Followers</div></div>
          <div class="stat"><div class="stat-value">${user.following_count}</div><div class="stat-label">Following</div></div>
        </div>
        <div class="profile-actions">${followBtn}</div>
      </div>
    `;

    const posts = await apiFetch(`/users/${encodeURIComponent(profileUsername)}/posts`);
    renderPosts(posts, 'profile-posts');
  } catch (err) {
    document.getElementById('profile-header').innerHTML = `<div class="error-msg">${err.message}</div>`;
  }
}

async function toggleFollow(userId) {
  const btn = document.getElementById('follow-btn');
  setLoading(btn, true);
  try {
    const result = await apiFetch(`/users/${userId}/follow`, { method: 'POST' });
    btn.textContent = result.following ? 'Unfollow' : 'Follow';
    loadProfile();
  } catch (err) {
    alert(err.message);
  } finally {
    setLoading(btn, false);
  }
}

loadProfile();
