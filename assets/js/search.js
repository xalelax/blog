(function () {
  var input = document.getElementById('q');
  var list = document.getElementById('results');
  var status = document.getElementById('status');
  var posts = [];

  function count(text, word) { return text.toLowerCase().split(word).length - 1; }

  // Every word must appear somewhere; titles and topics weigh more than body text.
  function score(post, words) {
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      var s = count(post.title, words[i]) * 20 + count(post.topics, words[i]) * 10 + Math.min(count(post.body, words[i]), 10);
      if (!s) return 0;
      total += s;
    }
    return total;
  }

  function snippet(body, word) {
    var at = Math.max(0, body.toLowerCase().indexOf(word) - 60);
    if (at) at = body.indexOf(' ', at) + 1;
    return (at ? '… ' : '') + body.slice(at, at + 170) + '…';
  }

  function render() {
    var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    list.textContent = '';
    status.textContent = '';
    if (!words.length) return;
    var hits = posts
      .map(function (p) { return { post: p, score: score(p, words) }; })
      .filter(function (h) { return h.score; })
      .sort(function (a, b) { return b.score - a.score; });
    status.textContent = hits.length ? hits.length + (hits.length === 1 ? ' post' : ' posts') : 'No posts match. Try a shorter or different word.';
    hits.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      var p = document.createElement('p');
      a.href = h.post.url;
      a.textContent = h.post.title;
      p.textContent = snippet(h.post.body, words[0]);
      li.append(a, p);
      list.append(li);
    });
  }

  input.value = new URLSearchParams(location.search).get('q') || '';
  input.addEventListener('input', render);
  document.getElementById('search').addEventListener('submit', function (e) { e.preventDefault(); render(); });
  fetch(document.currentScript.dataset.index)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) { posts = data; render(); })
    .catch(function () { status.textContent = 'The search index could not be loaded. Reload the page to try again.'; });
})();
