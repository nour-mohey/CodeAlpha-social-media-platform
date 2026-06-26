function renderPostCard(post, currentUser) {
  const liked = post.liked_by_me ? 'liked' : '';
  const isOwner = currentUser && post.user_id === currentUser.id;
  const date = formatDate(post.created_at);

  return `
    <div class="post" id="post-${post.id}">
      <div class="post-header">
        ${avatarHtml({ username: post.username, avatar_url: post.avatar_url }, 36)}
        <div class="post-author">
          <div class="post-author-name" onclick="goToProfile('${escapeHtml(post.username)}')">${escapeHtml(post.username)}</div>
          <div class="post-time">${date}</div>
        </div>
        ${isOwner ? `
          <button class="btn-secondary btn-sm" onclick="startEditPost(${post.id})">Edit</button>
          <button class="btn-secondary btn-sm" onclick="deletePost(${post.id})">Delete</button>
        ` : ''}
      </div>
      <div class="post-content" id="post-content-${post.id}">${escapeHtml(post.content)}</div>
      <div id="edit-form-${post.id}" class="edit-post-form hidden">
        <textarea id="edit-input-${post.id}" maxlength="500">${escapeHtml(post.content)}</textarea>
        <div style="display:flex;gap:8px;margin-top:8px;justify-content:flex-end">
          <button class="btn-secondary btn-sm" onclick="cancelEditPost(${post.id})">Cancel</button>
          <button class="btn-primary btn-sm" onclick="saveEditPost(${post.id})">Save</button>
        </div>
      </div>
      <div class="post-actions">
        <button class="post-action ${liked}" onclick="toggleLike(${post.id})">❤️ <span id="likes-${post.id}">${post.likes_count}</span></button>
        <button class="post-action" onclick="toggleComments(${post.id})">💬 ${post.comments_count}</button>
      </div>
      <div id="comments-${post.id}" class="comments-section hidden">
        <div id="comments-list-${post.id}"></div>
        <div class="comment-input">
          <input type="text" placeholder="Add a comment..." id="comment-input-${post.id}" />
          <button class="btn-primary btn-sm" onclick="addComment(${post.id})">Post</button>
        </div>
      </div>
    </div>
  `;
}

function renderPosts(posts, containerId) {
  const user = getCurrentUser();
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!posts.length) {
    el.innerHTML = '<p class="loading-msg">No posts yet.</p>';
    return;
  }
  el.innerHTML = posts.map(p => renderPostCard(p, user)).join('');
}

async function toggleLike(postId) {
  try {
    const result = await apiFetch(`/posts/${postId}/like`, { method: 'POST' });
    const likesEl = document.getElementById(`likes-${postId}`);
    const btn = likesEl?.closest('.post-action');
    if (likesEl && result.likes_count !== undefined) {
      likesEl.textContent = result.likes_count;
      btn?.classList.toggle('liked', result.liked);
    } else {
      location.reload();
    }
  } catch (err) {
    alert(err.message);
  }
}

function toggleComments(postId) {
  const section = document.getElementById(`comments-${postId}`);
  section.classList.toggle('hidden');
  if (!section.classList.contains('hidden')) loadComments(postId);
}

async function loadComments(postId) {
  try {
    const comments = await apiFetch(`/comments/post/${postId}`);
    const user = getCurrentUser();
    const html = comments.map(c => `
      <div class="comment">
        <div><span class="comment-author">${escapeHtml(c.username)}</span>: ${escapeHtml(c.content)}</div>
        ${c.user_id === user.id ? `<span class="comment-delete" onclick="deleteComment(${c.id}, ${postId})">✕</span>` : ''}
      </div>
    `).join('');
    document.getElementById(`comments-list-${postId}`).innerHTML = html || '<p style="color:var(--muted);font-size:13px">No comments yet</p>';
  } catch (err) {
    console.error(err);
  }
}

async function addComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return;
  try {
    await apiFetch('/comments', {
      method: 'POST',
      body: JSON.stringify({ post_id: postId, content }),
    });
    input.value = '';
    loadComments(postId);
  } catch (err) {
    alert(err.message);
  }
}

async function deleteComment(id, postId) {
  try {
    await apiFetch(`/comments/${id}`, { method: 'DELETE' });
    loadComments(postId);
  } catch (err) {
    alert(err.message);
  }
}

async function deletePost(id) {
  if (!confirm('Delete this post?')) return;
  try {
    await apiFetch(`/posts/${id}`, { method: 'DELETE' });
    document.getElementById(`post-${id}`)?.remove();
  } catch (err) {
    alert(err.message);
  }
}

function startEditPost(id) {
  document.getElementById(`post-content-${id}`).classList.add('hidden');
  document.getElementById(`edit-form-${id}`).classList.remove('hidden');
}

function cancelEditPost(id) {
  document.getElementById(`post-content-${id}`).classList.remove('hidden');
  document.getElementById(`edit-form-${id}`).classList.add('hidden');
}

async function saveEditPost(id) {
  const content = document.getElementById(`edit-input-${id}`).value.trim();
  if (!content) return;
  try {
    const updated = await apiFetch(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
    document.getElementById(`post-content-${id}`).textContent = updated.content;
    cancelEditPost(id);
  } catch (err) {
    alert(err.message);
  }
}

function goToProfile(username) {
  window.location.href = `/pages/profile.html?user=${encodeURIComponent(username)}`;
}
