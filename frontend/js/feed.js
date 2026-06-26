initLayout('feed', 'Feed');

async function loadFeed() {
  try {
    const posts = await apiFetch('/posts/feed');
    renderPosts(posts, 'posts-feed');
  } catch (err) {
    document.getElementById('posts-feed').innerHTML = `<div class="error-msg">${err.message}</div>`;
  }
}

document.getElementById('create-post-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('post-btn');
  setLoading(btn, true, 'Posting...');
  try {
    await apiFetch('/posts', {
      method: 'POST',
      body: JSON.stringify({ content: document.getElementById('post-content').value }),
    });
    document.getElementById('post-content').value = '';
    document.getElementById('char-count').textContent = '0/500';
    loadFeed();
  } catch (err) {
    alert(err.message);
  } finally {
    setLoading(btn, false);
  }
});

document.getElementById('post-content').addEventListener('input', (e) => {
  document.getElementById('char-count').textContent = `${e.target.value.length}/500`;
});

loadFeed();
