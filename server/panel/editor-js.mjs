// Client script of the content editor, served same-origin at /yonetim/static/editor.js (the panel CSP allows only
// 'self' scripts; no CDN). Two jobs: character counters with the schema limits (`.count[data-for]`) and a live,
// approximate Markdown preview of the body (#f-body into #preview). The preview escapes everything first, then adds
// a small subset of Markdown: headings, paragraphs, lists, blockquotes, tables, code, bold, italic, links and the
// {{fact:...}} / [[facts:...]] tokens as highlighted chips (with the figure itself when #preview carries a
// data-facts map, as on the content engine's draft page). The built site stays the real rendering.
export const EDITOR_JS = String.raw`(function () {
  'use strict';
  var esc = function (s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };
  var chars = function (s) { return Array.from(s).length; };
  var factMap = {};
  try {
    var pv = document.getElementById('preview');
    if (pv && pv.getAttribute('data-facts')) factMap = JSON.parse(pv.getAttribute('data-facts')) || {};
  } catch (e) { factMap = {}; }

  document.querySelectorAll('.count[data-for]').forEach(function (c) {
    var el = document.getElementById(c.getAttribute('data-for'));
    if (!el) return;
    var max = Number(c.getAttribute('data-max')) || 0;
    var min = Number(c.getAttribute('data-min')) || 0;
    var update = function () {
      var n = chars(el.value);
      c.textContent = max ? n + ' / ' + max : String(n);
      var bad = (max && n > max) || (min && n < min && (n > 0 || min > 1));
      c.classList.toggle('over', Boolean(bad));
      c.title = bad ? (max && n > max ? 'En fazla ' + max + ' karakter' : 'En az ' + min + ' karakter') : '';
    };
    el.addEventListener('input', update);
    update();
  });

  var inline = function (s) {
    s = esc(s);
    s = s.replace(/\{\{fact:([a-z0-9-]+)\.([a-z0-9-]+)\}\}/g, function (m, t, k) {
      var v = factMap[t + '.' + k];
      return v ? '<span class="tok" title="Rakam etiketi ' + t + '.' + k + ': değer kaynaktan gelir">' + esc(String(v)) + '</span>' : '<span class="tok" title="Rakam etiketi: değeri src/content/facts dosyasından gelir">' + t + '.' + k + '</span>';
    });
    s = s.replace(/` + '`' + String.raw`([^` + '`' + String.raw`]+)` + '`' + String.raw`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, function (m, text, href) {
      var safe = /^(https?:\/\/|\/|#)/.test(href) ? href : '#';
      return '<a href="' + safe + '" target="_blank" rel="noopener">' + text + '</a>';
    });
    return s;
  };

  var render = function (src) {
    var lines = src.replace(/\r\n/g, '\n').split('\n');
    var out = [];
    var i = 0;
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }
      var fence = /^\s*(` + '```' + String.raw`|~~~)/.exec(line);
      if (fence) {
        var code = [];
        i++;
        while (i < lines.length && lines[i].trim().indexOf(fence[1]) !== 0) { code.push(lines[i]); i++; }
        i++;
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
        continue;
      }
      var h = /^(#{1,6})\s+(.*)$/.exec(line);
      if (h) { out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
      var block = /^\[\[facts:([a-z0-9-]+)\]\]$/.exec(line.trim());
      if (block) { out.push('<p><span class="tok">Rakam tablosu: ' + esc(block[1]) + '</span></p>'); i++; continue; }
      if (/^\s*>/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) { quote.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
        out.push('<blockquote>' + render(quote.join('\n')) + '</blockquote>');
        continue;
      }
      if (/^\s*\|/.test(line)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
        var body = rows.filter(function (r) { return !/^\s*\|?\s*:?-{2,}/.test(r); });
        out.push('<table>' + body.map(function (r, n) {
          var tag = n === 0 ? 'th' : 'td';
          return '<tr>' + cells(r).map(function (c) { return '<' + tag + '>' + inline(c) + '</' + tag + '>'; }).join('') + '</tr>';
        }).join('') + '</table>');
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
        var ordered = /^\s*\d+\./.test(line);
        var items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '')); i++; }
        var tag = ordered ? 'ol' : 'ul';
        out.push('<' + tag + '>' + items.map(function (t) { return '<li>' + inline(t) + '</li>'; }).join('') + '</' + tag + '>');
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*>|\s*\||\s*([-*]|\d+\.)\s+|\s*(` + '```' + String.raw`|~~~))/.test(lines[i])) { para.push(lines[i]); i++; }
      if (!para.length) { para.push(line); i++; }
      out.push('<p>' + inline(para.join(' ')) + '</p>');
    }
    return out.join('\n');
  };

  var body = document.getElementById('f-body');
  var preview = document.getElementById('preview');
  if (body && preview) {
    var timer = null;
    var draw = function () { preview.innerHTML = render(body.value); };
    body.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(draw, 150); });
    draw();
  }

  // Warn before leaving the editor with unsaved changes.
  var form = document.getElementById('editor');
  if (form) {
    var dirty = false;
    form.addEventListener('input', function () { dirty = true; });
    form.addEventListener('submit', function () { dirty = false; });
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  }
})();
`;
