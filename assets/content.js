/* Text overrides made with the editor (edit.html).
   content.json = { text: { "original text": "new text" }, settings: { name, call, wa } }
   Nothing here changes the questions' correct answers: only what is displayed. */
(function () {
  const D = { name: 'لطفي متولي', call: '0580154290', wa: '0566178406' };
  let map = { text: {}, settings: {} };
  const orig = new WeakMap(), shown = new WeakMap();
  const intl = n => '966' + String(n).replace(/\D/g, '').replace(/^0/, '');
  const spaced = n => n.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');

  function settings(s) {
    const c = map.settings || {};
    if (c.call && c.call !== D.call) s = s.split(D.call).join(c.call).split(spaced(D.call)).join(spaced(c.call));
    if (c.wa && c.wa !== D.wa) s = s.split(D.wa).join(c.wa);
    if (c.name && c.name !== D.name) s = s.split(D.name).join(c.name);
    return s;
  }
  function text(node) {
    const p = node.parentElement;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return;
    // if the page itself rewrote this node, treat what it wrote as the new original
    if (!orig.has(node) || (shown.get(node) !== node.nodeValue)) orig.set(node, node.nodeValue);
    const raw = orig.get(node), key = raw.trim();
    let out = raw;
    if (key && Object.prototype.hasOwnProperty.call(map.text || {}, key)) out = raw.replace(key, () => map.text[key]);
    out = settings(out);
    shown.set(node, out);
    if (node.nodeValue !== out) node.nodeValue = out;
  }
  function links(a) {
    // the only phone links on these pages are the teacher's own
    const c = map.settings || {}, h = a.getAttribute('href') || '';
    const out = h.replace(/^tel:\+9665\d{8}$/, 'tel:+' + intl(c.call || D.call)).replace(/wa\.me\/9665\d{8}/, 'wa.me/' + intl(c.wa || D.wa));
    if (out !== h) a.setAttribute('href', out);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) text(n);
    if (root.matches('a[href]')) links(root);
    root.querySelectorAll('a[href]').forEach(links);
  }
  function setMap(m) {
    map = { text: (m && m.text) || {}, settings: (m && m.settings) || {} };
    if (typeof CFG !== 'undefined' && map.settings.wa) CFG.phone = intl(map.settings.wa);
    walk(document.body);
  }
  new MutationObserver(list => list.forEach(r => {
    if (r.type === 'characterData') text(r.target);
    else if (r.type === 'attributes') links(r.target);
    else r.addedNodes.forEach(walk);
  })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href'] });

  window.Content = { setMap, original: n => (orig.get(n) || n.nodeValue).trim(), defaults: D };

  const draft = new URLSearchParams(location.search).has('draft');
  if (draft) { try { setMap(JSON.parse(localStorage.getItem('lotfi_draft'))); } catch (e) { setMap(null); } }
  else if (window.CONTENT) setMap(window.CONTENT);
  else if (location.protocol.startsWith('http')) fetch((window.CONTENT_URL || 'content.json') + '?t=' + Math.floor(Date.now() / 6e5)).then(r => r.ok ? r.json() : null).then(m => m && setMap(m)).catch(() => {});
})();
