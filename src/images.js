(function () {
  "use strict";
  var ds = window.ds;
  var wired = false;
  function renew(o) {
    if (wired) return;
    wired = true;
    o = o || {};
    var attr = o.attr || "data-signed-image", most = o.attempts || 2, delay = o.delay == null ? 150 : o.delay;
    var tries = new Map(), pending = new Set(), busy = false, timer = null, givenUp = false;
    function put(im, fresh) {
      var src = typeof fresh === "string" ? fresh : fresh.src, set = typeof fresh === "string" ? "" : fresh.srcset;
      if (set) im.srcset = set;
      else if (im.hasAttribute("srcset")) { im.removeAttribute("srcset"); im.removeAttribute("sizes"); }
      if (src) im.src = src;
    }
    function url() { return o.url || (document.body && document.body.getAttribute("data-image-urls")); }
    function soon() {
      if (timer || busy) return;
      timer = setTimeout(function () { timer = null; ask(); }, delay);
    }
    function ask() {
      var keys = new Set(pending), to = url();
      pending.clear();
      if (givenUp || !keys.size) return;
      if (!to) { givenUp = true; return; }
      busy = true;
      ds.api("GET", to).then(function (body) {
        var urls = (body && body.urls) || {};
        [].forEach.call(document.querySelectorAll("[" + attr + "]"), function (im) {
          var k = im.getAttribute(attr);
          if (keys.has(k) && urls[k]) put(im, urls[k]);
        });
      }, function () { givenUp = true; }).then(function () {
        busy = false;
        if (pending.size) soon();
      });
    }
    // an image's error does not bubble, but it reaches its ancestors on the way down
    document.addEventListener("error", function (e) {
      var im = e.target;
      if (givenUp || !(im instanceof HTMLImageElement)) return;
      var k = im.getAttribute(attr);
      if (!k) return;
      var n = (tries.get(k) || 0) + 1;
      tries.set(k, n);
      if (n > most) return;
      pending.add(k);
      soon();
    }, true);
    document.addEventListener("load", function (e) {
      var im = e.target;
      if (im instanceof HTMLImageElement && im.hasAttribute(attr)) tries.delete(im.getAttribute(attr));
    }, true);
  }
  ds.images = { renew: renew };
})();
