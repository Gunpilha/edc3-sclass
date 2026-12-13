/* ==========================================================================
   에코델타시티 중흥S-클래스 리버시티 — script
   --------------------------------------------------------------------------
   ▶ 운영 시 바꿀 곳은 아래 SITE_CONFIG 하나입니다.
   ========================================================================== */

const SITE_CONFIG = {
  /* 대표 전화 (표시·링크 모두 이 번호 사용) */
  phone: '1668-0123',

  /* ── 관심고객 등록 접수 설정 ──────────────────────────────────────────
     비어 있으면 온라인 전송 없이 '문자/전화로 등록' 안내 창이 뜹니다.
     아래 중 하나를 넣으면 실제 접수가 됩니다.
       · Formspree                : 'https://formspree.io/f/XXXXXXXX'
       · Google Apps Script 웹앱  : 'https://script.google.com/macros/s/.../exec'
       · 자체 API                 : POST(JSON)를 받을 수 있는 주소
     ※ Google Apps Script는 CORS 때문에 formMethod 를 'no-cors' 로 바꿔야 할 수 있습니다. */
  formEndpoint: 'https://script.google.com/macros/s/AKfycbz24IdrBxpEhYD5tJ9Trq0J6L3DV7jMs4dNRmMsiM_9K1_F8gx8fyswvS059bo_2PblQw/exec',
  formMethod: 'no-cors',              // 'POST' | 'no-cors'
  formContentType: 'application/json',
  formTimeoutMs: 12000,

  /* 접수 결과 문구 */
  successTitle: '관심고객 등록이 접수되었습니다',
  successText: '담당자가 확인 후 기재하신 연락처로 연락드리겠습니다. 급하신 경우 대표문의 1668-0123으로 전화 주세요.',

  /* 사이트 이름 (문자 본문 등에 사용) */
  siteLabel: '에코델타시티 중흥S-클래스 리버시티'
};

/* ==========================================================================
   여기부터는 수정 없이 동작합니다.
   ========================================================================== */
(function () {
  'use strict';

  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. 설정값 반영 ─────────────────────────────────── */
  function applyConfig() {
    const tel = 'tel:' + SITE_CONFIG.phone.replace(/[^0-9+]/g, '');
    $$('a[href^="tel:"]').forEach(a => { a.href = tel; });

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ── 2. 헤더 스크롤 상태 ────────────────────────────── */
  function initHeader() {
    const hdr = $('#hdr');
    if (!hdr) return;
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if ((y > 10) !== (last > 10)) hdr.classList.toggle('is-stuck', y > 10);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 3. 모바일 메뉴 ─────────────────────────────────── */
  function initMenu() {
    const burger = $('#burger');
    const nav = $('#nav');
    if (!burger || !nav) return;

    const close = () => {
      nav.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', '메뉴 열기');
    };
    const open = () => {
      nav.classList.add('is-open');
      burger.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', '메뉴 닫기');
    };

    burger.addEventListener('click', () => {
      nav.classList.contains('is-open') ? close() : open();
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) close();
    });
  }

  /* ── 4. 현재 섹션 표시 ──────────────────────────────── */
  function initSpy() {
    const links = $$('.nav__list a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    links.forEach(a => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) map.set(target, a);
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(a => a.classList.remove('is-current'));
        const link = map.get(entry.target);
        if (link) link.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    map.forEach((_, section) => io.observe(section));
  }

  /* ── 5. 탭 (타입 그룹별로 동작) ─────────────────────── */
  function initTabs() {
    $$('.tabs').forEach(group => {
      const tabs = $$('.tab', group);
      if (!tabs.length) return;

      const activate = tab => {
        tabs.forEach(t => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) {
            panel.classList.toggle('is-active', on);
            panel.hidden = !on;
          }
        });
      };

      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => activate(tab));
        tab.addEventListener('keydown', e => {
          let next = null;
          if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
          if (e.key === 'ArrowLeft')  next = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === 'Home')       next = tabs[0];
          if (e.key === 'End')        next = tabs[tabs.length - 1];
          if (next) {
            e.preventDefault();
            activate(next);
            next.focus();
          }
        });
      });
    });
  }

  /* ── 6. 모달(확대 보기 · 개인정보 · 결과) ───────────── */
  const modalCtrl = (() => {
    let active = null;
    let lastFocus = null;

    function open(id) {
      const modal = document.getElementById(id);
      if (!modal) return;
      lastFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      active = modal;
      const focusable = modal.querySelector('button, a, input, [tabindex]:not([tabindex="-1"])');
      if (focusable) focusable.focus({ preventScroll: true });
    }

    function close() {
      if (!active) return;
      active.classList.remove('is-open');
      active.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      active = null;
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }

    document.addEventListener('click', e => {
      const zoomBtn = e.target.closest('[data-zoom]');
      if (zoomBtn) {
        e.preventDefault();
        const img = document.getElementById('lightboxImg');
        const title = document.getElementById('lightbox-title');
        const label = zoomBtn.dataset.zoomTitle || '확대 보기';
        if (img) {
          img.src = zoomBtn.dataset.zoom;
          img.alt = label + ' 확대 이미지';
        }
        if (title) title.textContent = label;
        open('lightbox');
        return;
      }
      const opener = e.target.closest('[data-open]');
      if (opener) {
        e.preventDefault();
        open(opener.dataset.open);
        return;
      }
      if (e.target.closest('[data-close]')) {
        e.preventDefault();
        close();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && active) {
        const items = $$('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])', active)
          .filter(el => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    return { open, close };
  })();

  /* ── 7. 관심고객 등록 폼 ────────────────────────────── */
  function initForm() {
    const form = $('#consultForm');
    if (!form) return;

    const status = $('#formStatus');
    const submitBtn = $('#submitBtn');
    const nameEl = $('#f-name');
    const phoneEl = $('#f-phone');
    const agreeEl = $('#f-agree');

    /* 휴대전화 자동 하이픈 */
    phoneEl.addEventListener('input', () => {
      const digits = phoneEl.value.replace(/\D/g, '').slice(0, 11);
      let out = digits;
      if (digits.length > 3 && digits.length <= 7) {
        out = digits.replace(/(\d{3})(\d+)/, '$1-$2');
      } else if (digits.length > 7) {
        out = digits.replace(/(\d{3})(\d{3,4})(\d+)/, '$1-$2-$3');
      }
      phoneEl.value = out;
    });

    const setError = (el, message) => {
      const row = el.closest('.cform__row, .cform__consent');
      const box = form.querySelector(`[data-error-for="${el.id}"]`);
      if (message) {
        row && row.classList.add('is-invalid');
        if (box) box.textContent = message;
      } else {
        row && row.classList.remove('is-invalid');
        if (box) box.textContent = '';
      }
    };

    const validate = () => {
      let ok = true;
      let firstBad = null;

      if (nameEl.value.trim().length < 2) {
        setError(nameEl, '성함을 2자 이상 입력해 주세요.'); ok = false; firstBad = firstBad || nameEl;
      } else setError(nameEl, '');

      const digits = phoneEl.value.replace(/\D/g, '');
      if (!/^01[016789]\d{7,8}$/.test(digits)) {
        setError(phoneEl, '휴대전화번호를 정확히 입력해 주세요. (예: 010-1234-5678)');
        ok = false; firstBad = firstBad || phoneEl;
      } else setError(phoneEl, '');

      if (!agreeEl.checked) {
        setError(agreeEl, '개인정보 수집·이용에 동의해 주세요.');
        ok = false; firstBad = firstBad || agreeEl;
      } else setError(agreeEl, '');

      if (firstBad) firstBad.focus({ preventScroll: false });
      return ok;
    };

    nameEl.addEventListener('input', () => { if (nameEl.value.trim().length >= 2) setError(nameEl, ''); });
    phoneEl.addEventListener('input', () => {
      if (/^01[016789]\d{7,8}$/.test(phoneEl.value.replace(/\D/g, ''))) setError(phoneEl, '');
    });
    agreeEl.addEventListener('change', () => { if (agreeEl.checked) setError(agreeEl, ''); });

    const collect = () => ({
      name: nameEl.value.trim(),
      phone: phoneEl.value.trim(),
      type: ($('#f-type') && $('#f-type').value) || '상담 후 결정',
      memo: ($('#f-memo') ? $('#f-memo').value.trim() : ''),
      agree: 'Y',
      agreeMarketing: ($('#f-agree2') && $('#f-agree2').checked) ? 'Y' : 'N',
      page: location.href,
      submittedAt: new Date().toISOString()
    });

    /* 접수처 미연결 시 문자로 보낼 링크 */
    const buildSmsHref = data => {
      const body = [
        '[' + SITE_CONFIG.siteLabel + ' 관심고객 등록]',
        '성함: ' + data.name,
        '연락처: ' + data.phone,
        '관심 타입: ' + data.type,
        data.memo ? '문의: ' + data.memo : ''
      ].filter(Boolean).join('\n');
      return 'sms:' + SITE_CONFIG.phone.replace(/\D/g, '') + '?&body=' + encodeURIComponent(body);
    };

    const showResult = (kind, data) => {
      const icon = $('#resultIcon');
      const title = $('#result-title');
      const text = $('#resultText');
      let smsBtn = $('#smsBtn');

      const CHECK = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
      const WARN = '<svg viewBox="0 0 24 24"><path d="M12 8v5"/><path d="M12 17h.01"/></svg>';

      if (kind === 'success') {
        icon.classList.remove('is-warn');
        icon.innerHTML = CHECK;
        title.textContent = SITE_CONFIG.successTitle;
        text.textContent = SITE_CONFIG.successText;
        if (smsBtn) smsBtn.hidden = true;
      } else {
        icon.classList.add('is-warn');
        icon.innerHTML = WARN;
        title.textContent = '전송이 완료되지 않았습니다';
        text.textContent = '작성하신 내용을 문자로 보내시거나, ' + SITE_CONFIG.phone + '으로 전화 주시면 바로 상담해 드립니다.';
        if (!smsBtn) {
          const foot = document.querySelector('#result .modal__foot');
          if (foot) {
            smsBtn = document.createElement('a');
            smsBtn.id = 'smsBtn';
            smsBtn.className = 'btn btn--primary';
            smsBtn.textContent = '문자로 보내기';
            foot.insertBefore(smsBtn, foot.firstChild);
          }
        }
        if (smsBtn) {
          smsBtn.href = buildSmsHref(data);
          smsBtn.hidden = false;
        }
      }
      modalCtrl.open('result');
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (status) status.textContent = '';
      if (!validate()) {
        if (status) status.textContent = '입력하지 않았거나 잘못 입력된 항목이 있습니다.';
        return;
      }

      const payload = collect();
      const endpoint = (SITE_CONFIG.formEndpoint || '').trim();

      if (!endpoint) {
        if (status) {
          status.textContent = '온라인 접수처가 연결되지 않아 전송되지 않았습니다. 문자 또는 전화로 등록해 주세요.';
        }
        showResult('manual', payload);
        return;
      }

      form.classList.add('is-sending');
      const label = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) submitBtn.textContent = '접수 중…';

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), SITE_CONFIG.formTimeoutMs);

      try {
        const isNoCors = SITE_CONFIG.formMethod === 'no-cors';
        const res = await fetch(endpoint, {
          method: isNoCors ? 'POST' : SITE_CONFIG.formMethod,
          mode: isNoCors ? 'no-cors' : 'cors',
          headers: isNoCors
            ? { 'Content-Type': 'text/plain;charset=UTF-8' }
            : (SITE_CONFIG.formContentType === 'application/json'
              ? { 'Content-Type': 'application/json', Accept: 'application/json' }
              : { 'Content-Type': 'application/x-www-form-urlencoded' }),
          body: (isNoCors || SITE_CONFIG.formContentType === 'application/json')
            ? JSON.stringify(payload)
            : new URLSearchParams(payload).toString(),
          signal: controller.signal
        });

        if (SITE_CONFIG.formMethod !== 'no-cors' && !res.ok) throw new Error('HTTP ' + res.status);
        showResult('success', payload);
        form.reset();
        $$('.is-invalid', form).forEach(el => el.classList.remove('is-invalid'));
      } catch (err) {
        if (status) {
          status.textContent = '접수 중 문제가 발생했습니다. ' + SITE_CONFIG.phone + '으로 전화 주시면 바로 상담해 드립니다.';
        }
        showResult('error', payload);
      } finally {
        clearTimeout(timer);
        form.classList.remove('is-sending');
        if (submitBtn) submitBtn.textContent = label || '관심고객 등록하기';
      }
    });
  }

  /* ── 8. 등장 애니메이션 ─────────────────────────────── */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const targets = $$('.sec__head, .feat__item, .spec, .stats, .figs .fig, .tabs, .panel__grid > *, .gallery__item, .loc__map, .loc__card, .plans, .prem__item, .comm__fig, .comm__list > li, .comm__thumbs > li, .cform, .cinfo__card');
    targets.forEach(el => el.classList.add('reveal'));

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    targets.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i % 5, 4) * 55 + 'ms';
      io.observe(el);
    });
  }

  /* ── 9. 모바일 하단 바 · 맨 위로 ────────────────────── */
  function initFloating() {
    const dock = $('#dock');
    const toTop = $('#toTop');
    const onScroll = () => {
      const y = window.scrollY;
      if (dock) dock.classList.toggle('is-visible', y > window.innerHeight * 0.6);
      if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 0.9);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 실행 ───────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    applyConfig();
    initHeader();
    initMenu();
    initSpy();
    initTabs();
    initForm();
    initReveal();
    initFloating();
  });
})();
