if (localStorage.getItem('token')) {
  window.location.href = '/pages/feed.html';
} else {
  window.location.href = '/pages/login.html';
}
