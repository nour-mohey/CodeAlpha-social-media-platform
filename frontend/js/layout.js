function renderSidebar(activePage) {
  const user = getCurrentUser();
  if (!user) return '';

  const pages = [
    { href: '/pages/feed.html', label: 'Feed', icon: '📰', key: 'feed' },
    { href: '/pages/explore.html', label: 'Explore', icon: '🔍', key: 'explore' },
    { href: `/pages/profile.html?user=${encodeURIComponent(user.username)}`, label: 'Profile', icon: '👤', key: 'profile' },
  ];

  const navLinks = pages.map(p =>
    `<a href="${p.href}" class="${activePage === p.key ? 'active' : ''}">${p.icon} <span>${p.label}</span></a>`
  ).join('');

  return `
    <div id="sidebar">
      <a class="logo" href="/pages/feed.html"><span class="logo-dot"></span><span>Pulse</span></a>
      <nav>${navLinks}</nav>
      <div class="sidebar-user" onclick="handleLogout()">
        <div class="sidebar-user-info">
          ${avatarHtml(user, 36)}
          <div>
            <div class="u-name">${escapeHtml(user.username)}</div>
            <div style="font-size: 11px; color: var(--muted);">Logout</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function handleLogout() {
  clearSession();
  window.location.href = '/pages/login.html';
}

function initLayout(activePage, title) {
  if (!requireAuth()) return;
  document.getElementById('sidebar-container').innerHTML = renderSidebar(activePage);
  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = title;
}
