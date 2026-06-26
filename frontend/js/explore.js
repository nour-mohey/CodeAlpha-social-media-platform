initLayout('explore', 'Explore');

async function loadExplore() {
  const user = getCurrentUser();
  try {
    const posts = await apiFetch(`/posts/explore?me=${user.id}`);
    renderPosts(posts, 'posts-explore');
  } catch (err) {
    document.getElementById('posts-explore').innerHTML = `<div class="error-msg">${err.message}</div>`;
  }
}

loadExplore();
