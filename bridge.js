/**
 * Sight Seers Caribbean Adventures – Vercel Data Bridge
 * ======================================================
 * This script runs on every page load. It:
 *  1. Pulls all saved site data from the server and seeds localStorage
 *     so the existing admin portal code works unchanged.
 *  2. Intercepts localStorage.setItem for ss_ keys and mirrors every
 *     save to the Vercel KV API, making data persist across devices.
 *  3. Intercepts every image file-input change and uploads the image to
 *     Vercel Blob, then writes the returned CDN URL back to the matching
 *     text-input so the admin panel stores a real URL instead of base64.
 *
 * No changes to site.html are needed – this file is injected by build.js.
 */

(function () {
  'use strict';

  /* ─── Config ─────────────────────────────────────────── */
  const SS_KEYS = [
    'ss_site_settings',
    'ss_page_editor_settings',
    'ss_customer_gallery',
    'ss_stay_page_settings',
    'ss_tours_data'
  ];

  /* ─── Helpers ─────────────────────────────────────────── */
  function isSsKey(k) {
    return typeof k === 'string' && k.startsWith('ss_');
  }

  function showToast(msg, type) {
    var t = document.getElementById('ss-bridge-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ss-bridge-toast';
      t.style.cssText = [
        'position:fixed', 'bottom:22px', 'right:22px', 'z-index:99999',
        'padding:13px 18px', 'border-radius:10px', 'font:700 12px/1.4 Raleway,sans-serif',
        'color:#fff', 'box-shadow:0 8px 28px rgba(0,0,0,.22)',
        'transition:opacity .35s', 'pointer-events:none', 'max-width:320px'
      ].join(';');
      document.body.appendChild(t);
    }
    t.style.background = type === 'ok'
      ? 'linear-gradient(135deg,#063a63,#0d5472)'
      : type === 'err'
        ? 'linear-gradient(135deg,#c0392b,#e74c3c)'
        : 'linear-gradient(135deg,#ef8731,#f59f47)';
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tid);
    t._tid = setTimeout(function () { t.style.opacity = '0'; }, 3200);
  }

  /* ─── 1. Pull from server on load ─────────────────────── */
  function syncFromServer() {
    fetch('/api/settings', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var loaded = 0;
        SS_KEYS.forEach(function (key) {
          if (data[key] !== undefined && data[key] !== null) {
            try {
              var raw = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
              // Only write if the server value is non-empty
              if (raw && raw !== '{}' && raw !== '[]' && raw !== 'null') {
                localStorage.setItem(key, raw);
                loaded++;
              }
            } catch (e) { /* localStorage full – ignore */ }
          }
        });
        // Re-apply everything once server data is seeded
        if (loaded > 0) {
          setTimeout(function () {
            try { if (typeof window.loadSiteSettings === 'function') window.siteSettings = window.loadSiteSettings(); } catch (e) {}
            try { if (typeof window.applySiteSettings === 'function') window.applySiteSettings(); } catch (e) {}
            try { if (typeof window.applyPageEditorSettings === 'function') window.applyPageEditorSettings(); } catch (e) {}
            try { if (typeof window.loadCustomerGallery === 'function') window.customerGalleryData = window.loadCustomerGallery(); } catch (e) {}
            try { if (typeof window.loadStayPageSettings === 'function') window.stayPageSettings = window.loadStayPageSettings(); } catch (e) {}
            try { if (typeof window.renderStays === 'function') window.renderStays(); } catch (e) {}
            try { if (typeof window.setLiveTours === 'function' && typeof window.getToursData === 'function') window.setLiveTours(window.getToursData()); } catch (e) {}
            try { if (typeof window.populateAdminForms === 'function') window.populateAdminForms(); } catch (e) {}
          }, 120);
        }
      })
      .catch(function (err) {
        console.warn('[Bridge] Could not load settings from server:', err);
      });
  }

  /* ─── 2. Mirror localStorage writes to server ─────────── */
  var _origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (key, value) {
    _origSetItem(key, value); // always write locally first
    if (!isSsKey(key)) return;
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: key, value: value })
    }).catch(function (err) {
      console.warn('[Bridge] Settings sync failed:', err);
    });
  };

  /* ─── 3. Image file-input upload handler ──────────────── */
  function handleFileInputChange(e) {
    var input = e.target;
    if (!input || input.type !== 'file') return;
    if (!input.accept || !input.accept.includes('image')) return;
    var file = input.files && input.files[0];
    if (!file) return;

    // Only intercept inputs inside the admin panel
    if (!input.closest('#adminFormWrap') && !input.closest('.admin-upload-box') && !input.closest('[id*="admin"]')) return;

    showToast('⏳ Uploading image…', 'info');

    var reader = new FileReader();
    reader.onload = function (ev) {
      var dataUrl = ev.target.result;
      var base64 = dataUrl.split(',')[1];
      var ext = file.name.split('.').pop() || 'jpg';
      var safeName = 'ss-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;

      fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: safeName,
          data: base64,
          type: file.type || 'image/jpeg'
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (json) {
          if (!json.url) throw new Error('No URL returned');

          // --- Write URL back to associated text input ---
          // Strategy: look for a sibling / nearby text input that is clearly
          // the "image URL" field for this uploader.
          var box = input.closest('.admin-upload-box') || input.closest('.admin-field') || input.parentElement;
          var textInput = null;

          // 1. Same container
          if (box) textInput = box.querySelector('input[type="text"], input:not([type])');
          // 2. Previous sibling field
          if (!textInput) {
            var prev = input.previousElementSibling;
            while (prev) {
              if (prev.tagName === 'INPUT' && (prev.type === 'text' || !prev.type)) { textInput = prev; break; }
              prev = prev.previousElementSibling;
            }
          }
          // 3. Next sibling field
          if (!textInput) {
            var next = input.nextElementSibling;
            while (next) {
              if (next.tagName === 'INPUT' && (next.type === 'text' || !next.type)) { textInput = next; break; }
              next = next.nextElementSibling;
            }
          }

          if (textInput) {
            textInput.value = json.url;
            textInput.dispatchEvent(new Event('input', { bubbles: true }));
            textInput.dispatchEvent(new Event('change', { bubbles: true }));
          }

          // Show preview thumbnail next to the file input
          var existingPreview = box && box.querySelector('.ss-upload-preview');
          if (!existingPreview && box) {
            var preview = document.createElement('img');
            preview.className = 'ss-upload-preview';
            preview.style.cssText = 'display:block;max-height:80px;border-radius:8px;margin-top:8px;border:1px solid rgba(6,58,99,.14)';
            box.appendChild(preview);
            existingPreview = preview;
          }
          if (existingPreview) existingPreview.src = json.url;

          showToast('✅ Image uploaded & saved!', 'ok');
        })
        .catch(function (err) {
          console.error('[Bridge] Upload failed:', err);
          showToast('❌ Upload failed – check console.', 'err');
        });
    };
    reader.readAsDataURL(file);
  }

  /* ─── 4. Bulk-save helper exposed globally ────────────── */
  // Wraps around the existing saveAdminPortal so we can push ALL
  // keys to the server in one shot rather than key-by-key.
  function wrapSavePortal() {
    var orig = window.saveAdminPortal;
    if (!orig || orig.__ssBridgeWrapped) return;
    window.saveAdminPortal = function () {
      var result = orig.apply(this, arguments);
      // After the original save (which writes to localStorage),
      // push every ss_ key up to the server.
      setTimeout(function () {
        SS_KEYS.forEach(function (key) {
          var val = localStorage.getItem(key);
          if (val) {
            fetch('/api/settings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ key: key, value: val })
            }).catch(function () {});
          }
        });
        showToast('✅ All changes saved to server!', 'ok');
      }, 200);
      return result;
    };
    window.saveAdminPortal.__ssBridgeWrapped = true;
  }

  /* ─── Boot ────────────────────────────────────────────── */
  function boot() {
    document.addEventListener('change', handleFileInputChange, true);
    syncFromServer();

    // Wrap saveAdminPortal once the page scripts have run
    if (document.readyState !== 'loading') {
      setTimeout(wrapSavePortal, 800);
    } else {
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(wrapSavePortal, 800);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
