/* JEDI HoloNet: local runtime for the Design Component (.dc.html) pages.
   Parses each page's <x-dc> template, renders it with React, and routes
   between pages with the URL hash (#Datapad, #Journals, ...). */
(function () {
  'use strict';
  var React = window.React;
  var FILES = window.__DC_FILES;   // { Name: { title, tpl, script, css, links } }
  var PAGES = window.__DC_PAGES;   // [[Name, label], ...]
  var HOME = PAGES[0][0];

  // ---------- tiny HTML parser (templates are well-formed) ----------
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  var decoder = document.createElement('textarea');
  function decode(s) { if (s.indexOf('&') < 0) return s; decoder.innerHTML = s; return decoder.value; }
  function parse(html) {
    var root = { tag: '#root', attrs: [], children: [] }, stack = [root], i = 0, n = html.length;
    function top() { return stack[stack.length - 1]; }
    while (i < n) {
      if (html.startsWith('<!--', i)) { var e = html.indexOf('-->', i); i = e < 0 ? n : e + 3; continue; }
      if (html[i] === '<' && html[i + 1] === '/') {
        var gt = html.indexOf('>', i); var name = html.slice(i + 2, gt).trim().toLowerCase();
        for (var k = stack.length - 1; k > 0; k--) { if (stack[k].tag.toLowerCase() === name) { stack.length = k; break; } }
        i = gt + 1; continue;
      }
      if (html[i] === '<' && /[a-zA-Z]/.test(html[i + 1] || '')) {
        var j = i + 1; while (j < n && /[^\s/>]/.test(html[j])) j++;
        var tag = html.slice(i + 1, j); var attrs = [];
        while (j < n) {
          while (j < n && /\s/.test(html[j])) j++;
          if (html[j] === '>' || html[j] === '/') break;
          var a = j; while (j < n && /[^\s=/>]/.test(html[j])) j++;
          var an = html.slice(a, j); var av = '';
          while (j < n && /\s/.test(html[j])) j++;
          if (html[j] === '=') {
            j++; while (j < n && /\s/.test(html[j])) j++;
            var q = html[j];
            if (q === '"' || q === "'") { var end = html.indexOf(q, j + 1); av = html.slice(j + 1, end); j = end + 1; }
            else { var s0 = j; while (j < n && /[^\s>]/.test(html[j])) j++; av = html.slice(s0, j); }
          }
          if (an) attrs.push([an, av]);
        }
        var selfClose = html[j] === '/'; var close = html.indexOf('>', j);
        var node = { tag: tag, attrs: attrs, children: [] };
        top().children.push(node);
        i = close + 1;
        if (!selfClose && !VOID[tag.toLowerCase()]) {
          if (tag.toLowerCase() === 'style' || tag.toLowerCase() === 'script') {
            var ce = html.toLowerCase().indexOf('</' + tag.toLowerCase(), i);
            node.children.push({ text: html.slice(i, ce) }); i = html.indexOf('>', ce) + 1;
          } else stack.push(node);
        }
        continue;
      }
      var nx = html.indexOf('<', i + 1); if (nx < 0) nx = n;
      top().children.push({ text: html.slice(i, nx) }); i = nx;
    }
    return root;
  }

  // ---------- holes ----------
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function lookup(path, scope) {
    if (path === 'true') return true; if (path === 'false') return false; if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.'); var v;
    for (var s = scope; s; s = s.parent) { if (s.vars && Object.prototype.hasOwnProperty.call(s.vars, parts[0])) { v = s.vars[parts[0]]; break; } }
    for (var k = 1; k < parts.length && v != null; k++) v = v[parts[k]];
    return v;
  }
  function interp(str, scope) {
    var whole = str.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
    if (whole) return lookup(whole[1], scope);
    if (str.indexOf('{{') < 0) return decode(str);
    return decode(str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); }));
  }

  // ---------- attributes → React props ----------
  var RENAME = { 'class': 'className', 'for': 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', colspan: 'colSpan', rowspan: 'rowSpan', autocomplete: 'autoComplete', autofocus: 'autoFocus', spellcheck: 'spellCheck', contenteditable: 'contentEditable', srcset: 'srcSet', crossorigin: 'crossOrigin', 'accept-charset': 'acceptCharset' };
  var camel = function (s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); };
  var styleCache = {};
  function styleObj(css) {
    if (typeof css !== 'string') return css;
    if (styleCache[css]) return styleCache[css];
    var out = {}, buf = '', depth = 0, q = null, parts = [];
    for (var i = 0; i < css.length; i++) {
      var c = css[i];
      if (q) { if (c === q) q = null; buf += c; continue; }
      if (c === '"' || c === "'") { q = c; buf += c; continue; }
      if (c === '(') depth++; if (c === ')') depth--;
      if (c === ';' && depth === 0) { parts.push(buf); buf = ''; continue; }
      buf += c;
    }
    parts.push(buf);
    parts.forEach(function (d) { var k = d.indexOf(':'); if (k < 0) return; var p = d.slice(0, k).trim(); var v = d.slice(k + 1).trim(); if (!p) return;
      out[p.indexOf('--') === 0 ? p : camel(p.replace(/^-ms-/, 'ms-'))] = v; });
    if (Object.keys(styleCache).length > 5000) styleCache = {};
    styleCache[css] = out; return out;
  }
  function propsFor(node, scope, inSvg) {
    var p = {};
    node.attrs.forEach(function (a) {
      var name = a[0]; if (name.indexOf('hint-') === 0) return;
      var val = interp(a[1], scope);
      if (name === 'style') { p.style = styleObj(val == null ? '' : String(val)); return; }
      if (/^on[A-Z]/.test(name)) { if (typeof val === 'function') p[name] = val; return; }
      var low = name.toLowerCase();
      if (RENAME[low]) name = RENAME[low];
      else if (inSvg && name.indexOf('-') > 0 && name.indexOf('aria-') !== 0 && name.indexOf('data-') !== 0) name = camel(name);
      if (val === undefined) return;
      if ((name === 'value' || name === 'checked') && val === null) val = name === 'value' ? '' : false;
      p[name] = val;
    });
    return p;
  }

  // ---------- render a template subtree ----------
  function build(nodes, scope, inSvg, out) {
    for (var i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      if (nd.text !== undefined) { var t = interp(nd.text, scope); if (t !== '' && t != null) out.push(typeof t === 'object' ? String(t) : t); continue; }
      var tag = nd.tag; var low = tag.toLowerCase();
      if (low === 'helmet') continue;
      if (low === 'sc-if') { var cond = interp(attr(nd, 'value'), scope); if (cond) build(nd.children, scope, inSvg, out); continue; }
      if (low === 'sc-for') {
        var list = interp(attr(nd, 'list'), scope); var as = attr(nd, 'as') || 'item';
        if (list && list.length) for (var k = 0; k < list.length; k++) { var v = {}; v[as] = list[k]; v.$index = k; build(nd.children, { vars: v, parent: scope }, inSvg, out); }
        continue;
      }
      if (low === 'dc-import') {
        var cname = attr(nd, 'name'); var Cls = classFor(cname); var cp = {};
        nd.attrs.forEach(function (a) { if (a[0] === 'name' || a[0].indexOf('hint-') === 0) return; cp[camel(a[0])] = interp(a[1], scope); });
        if (Cls) out.push(React.createElement(Cls, cp)); continue;
      }
      var svg = inSvg || low === 'svg';
      var kids = []; build(nd.children, scope, svg, kids);
      var props = propsFor(nd, scope, svg);
      if (low === 'textarea') { kids = []; }
      out.push(React.createElement.apply(null, [VOID[low] ? low : (svg ? tag : low), props].concat(VOID[low] ? [] : kids)));
    }
    return out;
  }
  function attr(nd, name) { for (var i = 0; i < nd.attrs.length; i++) if (nd.attrs[i][0] === name) return nd.attrs[i][1]; return ''; }

  // ---------- components ----------
  function DCLogic(props) { React.Component.call(this, props); this.state = this.state || {}; }
  DCLogic.prototype = Object.create(React.Component.prototype);
  DCLogic.prototype.constructor = DCLogic;
  DCLogic.prototype.render = function () {
    var vals = this.renderVals ? this.renderVals() : {};
    var kids = build(this.constructor.__tpl.children, { vars: vals || {} }, false, []);
    kids = kids.filter(function (k) { return !(typeof k === 'string' && !k.trim()); });
    return React.createElement.apply(null, [React.Fragment, null].concat(kids));
  };
  // allow `class Component extends DCLogic` with ES class syntax
  var DCBase = (function () { try { return new Function('React', 'return class DCLogic extends React.Component { constructor(p) { super(p); this.state = this.state || {}; } render() { return window.__dcRender(this); } }')(React); } catch (e) { return DCLogic; } })();
  window.__dcRender = function (self) { return DCLogic.prototype.render.call(self); };

  var classes = {};
  function classFor(name) {
    if (classes[name]) return classes[name];
    var f = FILES[name]; if (!f) { console.warn('Missing component', name); return null; }
    var Cls;
    try { Cls = new Function('DCLogic', f.script + '\n;return typeof Component !== "undefined" ? Component : null;')(DCBase); }
    catch (e) { console.error('Script error in ' + name, e); Cls = null; }
    if (!Cls) { Cls = function () { return DCBase.apply(this, arguments); }; Cls = class extends DCBase {}; }
    Cls.__tpl = parse(f.tpl);
    Cls.displayName = name;
    classes[name] = Cls; return Cls;
  }

  // ---------- page styles (helmets) ----------
  var styleEl = document.getElementById('dc-page-style');
  function importsOf(name, seen) {
    seen = seen || {}; if (seen[name] || !FILES[name]) return []; seen[name] = 1;
    var out = []; var re = /<dc-import[^>]*\sname="([^"]+)"/g, m;
    while ((m = re.exec(FILES[name].tpl))) out = out.concat(importsOf(m[1], seen), [m[1]]);
    return out;
  }
  function applyStyles(name) {
    var names = importsOf(name).filter(function (x, i, a) { return a.indexOf(x) === i && x !== name; }).concat([name]);
    styleEl.textContent = names.map(function (x) { return FILES[x] ? FILES[x].css : ''; }).join('\n');
    document.title = (FILES[name] && FILES[name].title ? FILES[name].title : name) + ' · JEDI (local)';
  }

  // ---------- routing ----------
  function current() { var h = decodeURIComponent((location.hash || '').replace(/^#\/?/, '')); return FILES[h] && PAGES.some(function (p) { return p[0] === h; }) ? h : HOME; }
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    var a = ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href') || '';
    var m = href.match(/^(?:\.\/|\/)?([A-Za-z0-9_.-]+)\.dc\.html(#.*)?$/);
    if (m) { ev.preventDefault(); if (FILES[m[1]]) location.hash = '#' + m[1]; return; }
    if (href === '#' || href === '') { ev.preventDefault(); }
  });

  function Launcher(props) {
    var st = React.useState(false), open = st[0], setOpen = st[1];
    var reset = function () {
      if (!window.confirm('Clear all prototype data (sign-in, journals, archive edits, theme) on this computer?')) return;
      try { Object.keys(localStorage).filter(function (k) { return k.indexOf('jedi.') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
      location.reload();
    };
    var ROLES = [['none', 'Signed out', null], ['hopeful', 'Hopeful', 'Tavi Morn'], ['padawan', 'Padawan', 'Ryss Talon'], ['knight', 'Knight', 'Dalen Corr'], ['council', 'Council', 'Sivren Veyr']];
    var who = null; try { who = JSON.parse(localStorage.getItem('jedi.sso.v1') || 'null'); } catch (e) {}
    var whoRole = who && who.name ? (ROLES.some(function (r) { return r[0] === who.role; }) ? who.role : '') : 'none';
    var whoLabel = who && who.name ? who.name + ' (' + who.role + ')' : 'signed out';
    var viewAs = function (r) { return function () { try { if (r[2]) localStorage.setItem('jedi.sso.v1', JSON.stringify({ name: r[2], role: r[0] })); else localStorage.removeItem('jedi.sso.v1'); } catch (e) {} location.reload(); }; };
    var box = { position: 'fixed', right: 14, bottom: 14, zIndex: 9999, fontFamily: "'Share Tech Mono', monospace", fontSize: 12 };
    var btn = { minHeight: 36, padding: '0 12px', borderRadius: 6, border: '1px solid #8C949E', background: 'linear-gradient(180deg,#F2F4F7,#BCC3CC)', color: '#1D252D', cursor: 'pointer', font: "600 12px 'Share Tech Mono', monospace", letterSpacing: '0.08em' };
    return React.createElement('div', { style: box },
      open ? React.createElement('div', { style: { marginBottom: 8, padding: 10, borderRadius: 8, background: '#0C1720', border: '1px solid #2E516E', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 220, maxWidth: 'calc(100vw - 28px)', maxHeight: 'calc(100vh - 90px)', overflowY: 'auto' } },
        PAGES.map(function (p) { var on = p[0] === props.page; return React.createElement('a', { key: p[0], href: '#' + p[0], onClick: function () { setOpen(false); }, style: { padding: '6px 8px', borderRadius: 4, color: on ? '#06202C' : '#DCE6EE', background: on ? '#5CC8EE' : 'transparent', textDecoration: 'none' } }, p[1]); }),
        React.createElement('div', { style: { marginTop: 8, paddingTop: 8, borderTop: '1px solid #22405A', color: '#8FA6B6', letterSpacing: '0.12em', fontSize: 11 } }, 'VIEW AS · ' + whoLabel),
        React.createElement('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 4 } }, ROLES.map(function (r) { var on = r[0] === whoRole; return React.createElement('button', { key: r[0], type: 'button', 'aria-pressed': on, onClick: viewAs(r), style: Object.assign({}, btn, { minHeight: 32, padding: '0 8px', fontSize: 11, background: on ? '#5CC8EE' : 'transparent', color: on ? '#06202C' : '#DCE6EE', border: '1px solid ' + (on ? '#5CC8EE' : '#2E516E') }) }, r[1]); })),
        React.createElement('button', { type: 'button', onClick: reset, style: Object.assign({}, btn, { marginTop: 6, background: 'transparent', color: '#F2A07B', border: '1px solid #F2A07B' }) }, 'RESET PROTOTYPE DATA')) : null,
      React.createElement('button', { type: 'button', 'aria-expanded': open, 'aria-label': open ? 'Close the page list' : 'All pages and review tools', title: 'All pages and review tools', onClick: function () { setOpen(!open); }, style: Object.assign({}, btn, { width: 44, height: 44, padding: 0, borderRadius: 22, fontSize: 18, opacity: open ? 1 : 0.88, boxShadow: '0 4px 14px rgba(0,0,0,0.45)' }) }, open ? '×' : '☰'));
  }

  function App() {
    var st = React.useState(current()), page = st[0], setPage = st[1];
    React.useEffect(function () {
      var on = function () { setPage(current()); try { window.scrollTo(0, 0); } catch (e) {} };
      window.addEventListener('hashchange', on); return function () { window.removeEventListener('hashchange', on); };
    }, []);
    applyStyles(page);
    return React.createElement(React.Fragment, null,
      React.createElement(ErrorBoundary, { key: page }, React.createElement(classFor(page), {})),
      React.createElement(Launcher, { page: page }));
  }
  class ErrorBoundary extends React.Component {
    constructor(p) { super(p); this.state = { err: null }; }
    static getDerivedStateFromError(err) { return { err: err }; }
    componentDidCatch(err) { console.error(err); }
    render() { return this.state.err ? React.createElement('pre', { style: { padding: 24, color: '#F6C3AA', background: '#0C1720', whiteSpace: 'pre-wrap' } }, 'This page hit an error: ' + String(this.state.err && this.state.err.message)) : this.props.children; }
  }

  window.createRoot(document.getElementById('root')).render(React.createElement(App));
})();
