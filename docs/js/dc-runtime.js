/* 작은 컴포넌트 런타임 (코코랑 게임즈) — 템플릿: sc-if / sc-for / {{hole}} / dc-import / onClick */
(function () {
  'use strict';
  var defs = {}, headDone = {}, htmlCache = new Map();
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    var next = typeof p === 'function' ? p(this.state, this.props) : p;
    Object.assign(this.state, next || {});
    if (this.__inst) this.__inst.schedule();
  };
  window.DCLogic = DCLogic;

  function define(name, d) {
    var t = document.createElement('template');
    t.innerHTML = d.tpl;
    d.frag = t.content;
    d.Cls = d.logic(DCLogic);
    defs[name] = d;
  }
  function addHead(name) {
    if (headDone[name]) return; headDone[name] = 1;
    var d = defs[name]; if (!d.head) return;
    var t = document.createElement('template'); t.innerHTML = d.head;
    Array.prototype.forEach.call(t.content.childNodes, function (n) {
      if (n.nodeType !== 1) return;
      if (n.tagName === 'LINK' && document.querySelector('link[href="' + n.getAttribute('href') + '"]')) return;
      document.head.appendChild(n.cloneNode(true));
    });
  }
  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }
  function lit(v) {
    if (v === 'true') return true; if (v === 'false') return false;
    if (v !== '' && !isNaN(v) && /^-?[0-9.]+$/.test(v)) return Number(v);
    return v;
  }
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, ONE = /^\{\{\s*([^}]+?)\s*\}\}$/;
  function look(scope, path) {
    if (path === 'true') return true; if (path === 'false') return false;
    var parts = path.split('.'), v;
    for (var i = scope.length - 1; i >= 0; i--) { if (scope[i] && parts[0] in scope[i]) { v = scope[i]; break; } }
    if (v === undefined) return undefined;
    for (var j = 0; j < parts.length; j++) { if (v == null) return undefined; v = v[parts[j]]; }
    return v;
  }
  function sub(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = look(scope, p); return v == null ? '' : String(v); });
  }
  function raw(str, scope) { var m = ONE.exec(str); return m ? look(scope, m[1]) : lit(sub(str, scope)); }

  var uid = 0;
  function Inst(name, props, host, parent) {
    var d = defs[name]; if (!d) throw new Error('no component ' + name);
    addHead(name);
    this.name = name; this.def = d; this.host = host; this.parent = parent;
    this.children = {}; this.handlers = []; this.id = 'i' + (++uid);
    this.props = Object.assign({}, d.defaults, props);
    this.logic = new d.Cls(this.props); this.logic.props = this.props; this.logic.__inst = this;
    this.pending = false; this.dead = false;
    host.setAttribute('data-dc-host', this.id);
    Inst.all[this.id] = this;
    this.render();
    if (this.logic.componentDidMount) this.logic.componentDidMount();
  }
  Inst.all = {};
  Inst.prototype.schedule = function () {
    if (this.pending || this.dead) return; this.pending = true;
    var self = this; Promise.resolve().then(function () { self.pending = false; if (!self.dead) self.render(); });
  };
  Inst.prototype.update = function (props) {
    var np = Object.assign({}, this.def.defaults, props), ch = false;
    for (var k in np) if (np[k] !== this.props[k]) { ch = true; break; }
    if (!ch) return;
    this.props = np; this.logic.props = np; this.render();
  };
  Inst.prototype.destroy = function () {
    if (this.dead) return; this.dead = true;
    for (var k in this.children) this.children[k].destroy();
    if (this.logic.componentWillUnmount) try { this.logic.componentWillUnmount(); } catch (e) {}
    delete Inst.all[this.id];
  };
  Inst.prototype.render = function () {
    var vals = this.logic.renderVals() || {};
    var self = this, used = {}, kids = [];
    this.handlers = [];
    var out = document.createElement('div');
    function walk(src, dst, scope, key) {
      var ns = src.childNodes;
      for (var i = 0; i < ns.length; i++) {
        var n = ns[i], k = key + '.' + i;
        if (n.nodeType === 3) { dst.appendChild(document.createTextNode(sub(n.nodeValue, scope))); continue; }
        if (n.nodeType !== 1) continue;
        var tag = n.localName;
        if (tag === 'helmet') continue;
        if (tag === 'sc-if') { if (raw(n.getAttribute('value') || '', scope)) walk(n, dst, scope, k); continue; }
        if (tag === 'sc-for') {
          var list = raw(n.getAttribute('list') || '', scope) || [], as = n.getAttribute('as') || 'item';
          for (var j = 0; j < list.length; j++) { var o = {}; o[as] = list[j]; o.$index = j; walk(n, dst, scope.concat([o]), k + '[' + j + ']'); }
          continue;
        }
        if (tag === 'dc-import') {
          var props = {}, cname = n.getAttribute('name');
          Array.prototype.forEach.call(n.attributes, function (a) {
            if (a.name === 'name' || a.name.indexOf('hint-') === 0) return;
            props[camel(a.name)] = raw(a.value, scope);
          });
          var ph = document.createElement('div'); ph.setAttribute('data-dc-child', k); ph.style.display = 'contents';
          dst.appendChild(ph); used[k] = 1; kids.push([k, cname, props]);
          continue;
        }
        var el = n.cloneNode(false);
        for (var a = el.attributes.length - 1; a >= 0; a--) {
          var at = el.attributes[a], nm = at.name;
          if (/^on[a-z]+$/.test(nm)) {
            var fn = raw(at.value, scope); el.removeAttribute(nm);
            if (typeof fn === 'function') { el.setAttribute('data-dc-' + nm.slice(2), self.id + ':' + self.handlers.length); self.handlers.push(fn); }
            continue;
          }
          if (at.value.indexOf('{{') >= 0) el.setAttribute(nm, sub(at.value, scope));
        }
        dst.appendChild(el);
        if (el.hasAttribute('dc-html')) {
          // 문자열 마크업 넣기 (svg 안이면 svg 네임스페이스로)
          var hv = el.getAttribute('dc-html'); el.removeAttribute('dc-html');
          var svgNs = el.namespaceURI === 'http://www.w3.org/2000/svg';
          // 같은 마크업은 한 번만 해석하고 복제(매 렌더마다 innerHTML 파싱 → 느려짐 방지)
          var ck = (svgNs ? 's|' : 'h|') + hv, frag = htmlCache.get(ck);
          if (!frag) {
            var tp = document.createElement('template'); tp.innerHTML = svgNs ? '<svg xmlns="http://www.w3.org/2000/svg">' + hv + '</svg>' : hv;
            var srcN = svgNs ? tp.content.firstChild : tp.content;
            frag = document.createDocumentFragment(); while (srcN && srcN.firstChild) frag.appendChild(srcN.firstChild);
            htmlCache.set(ck, frag); if (htmlCache.size > 80) htmlCache.delete(htmlCache.keys().next().value);
          }
          el.appendChild(frag.cloneNode(true)); el.__hv = ck;
          continue;
        }
        walk(n.content || n, el, scope, k);
      }
    }
    walk(this.def.frag, out, [vals], 'r');
    morphdom(this.host, out, {
      childrenOnly: true,
      getNodeKey: function (n) { return n.getAttribute ? n.getAttribute('data-dc-child') || undefined : undefined; },
      onBeforeElUpdated: function (from, to) {
        if (from.hasAttribute && (from.hasAttribute('data-dc-child') || from.hasAttribute('data-ad'))) return false;
        // 문자열 마크업이 그대로면 속은 비교하지 않음(겉 속성만 맞춤)
        if (to.__hv !== undefined) { if (from.__hv === to.__hv) { for (var i = 0; i < to.attributes.length; i++) { var at = to.attributes[i]; if (from.getAttribute(at.name) !== at.value) from.setAttribute(at.name, at.value); } return false; } from.__hv = to.__hv; }
        return true;
      }
    });
    for (var c in this.children) if (!used[c]) { this.children[c].destroy(); delete this.children[c]; }
    kids.forEach(function (kd) {
      var ph = self.host.querySelector('[data-dc-child="' + kd[0] + '"]'); if (!ph) return;
      var ch = self.children[kd[0]];
      if (ch && ch.host === ph && ch.name === kd[1]) ch.update(kd[2]);
      else { if (ch) ch.destroy(); ph.innerHTML = ''; self.children[kd[0]] = new Inst(kd[1], kd[2], ph, self); }
    });
  };
  function dispatch(type) {
    return function (e) {
      var el = e.target;
      while (el && el !== document) {
        var v = el.getAttribute && el.getAttribute('data-dc-' + type);
        if (v) { var p = v.split(':'), inst = Inst.all[p[0]]; if (inst && inst.handlers[+p[1]]) { inst.handlers[+p[1]].call(inst.logic, e); return; } }
        el = el.parentNode;
      }
    };
  }
  ['click', 'pointerdown', 'pointerup', 'input', 'change', 'keydown'].forEach(function (t) { document.addEventListener(t, dispatch(t)); });
  window.DC = {
    define: define,
    mount: function (name, host, props) { return new Inst(name, props || {}, host, null); }
  };
})();
