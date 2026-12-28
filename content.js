(() => {
  'use strict';

  var AD_VIDEO_RE = /(ggv\.cmvideo\.cn|\/iflyad\/|custom_\d+MP4)/i;
  var AD_FRAME_RE = /display[0-9]*-?(h5-)?sc\.miguvideo\.com/i;
  var SKIP_BTN_SEL = '.roll-countdown .close, .roll-countdown .skip_advert, .skip_advert';

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
  }

  function closeAdUI() {
    var btns = document.querySelectorAll(SKIP_BTN_SEL);
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (isVisible(b) && !b.dataset.mgcDone) {
        b.dataset.mgcDone = '1';
        try { b.click(); } catch (e) {}
      }
    }
  }

  function skipAdVideos() {
    var vids = document.querySelectorAll('video');
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      var src = v.currentSrc || v.src || '';
      if (!AD_VIDEO_RE.test(src)) continue;
      try {
        v.muted = true;
        if (isFinite(v.duration) && v.duration > 0) {
          v.currentTime = v.duration;
        } else {
          v.playbackRate = 16;
        }
      } catch (e) {}
    }
  }

  function dropAdFrames() {
    var frames = document.querySelectorAll('iframe');
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      var s = f.src || '';
      if (AD_FRAME_RE.test(s)) {
        try { f.remove(); } catch (e) {}
      }
    }
  }

  var running = false;
  function sweep() {
    if (running) return;
    running = true;
    try {
      closeAdUI();
      skipAdVideos();
      dropAdFrames();
    } catch (e) {
    } finally {
      running = false;
    }
  }

  var queued = false;
  function queueSweep() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      sweep();
    });
  }

  function boot() {
    sweep();
    try {
      new MutationObserver(queueSweep).observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src', 'class', 'style']
      });
    } catch (e) {}
    setInterval(sweep, 1200);
  }

  if (document.documentElement) {
    boot();
  } else {
    document.addEventListener('readystatechange', function onReady() {
      if (document.documentElement) {
        document.removeEventListener('readystatechange', onReady);
        boot();
      }
    });
  }
})();
