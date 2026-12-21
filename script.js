/* ==========================================================================
   Shabam.dev — interactions
   No dependencies. All features degrade gracefully without JavaScript.
   ========================================================================== */
(function () {
  "use strict";

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 3200);
  }

  /* ---------- Mobile navigation ---------- */
  function initNavigation() {
    const toggle = $("#nav-toggle");
    const menu = $("#nav-menu");
    const header = $("#site-header");
    if (!toggle || !menu || !header) return;

    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      if (window.innerWidth < 900) document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

    $$(".nav-link", menu).forEach((link) => link.addEventListener("click", () => setOpen(false)));

    document.addEventListener("click", (event) => {
      if (menu.classList.contains("is-open") && !header.contains(event.target)) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900 && menu.classList.contains("is-open")) {
        setOpen(false);
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- Scrolling progress + back to top ---------- */
  function initScrollUI() {
    const progress = $("#scroll-progress");
    const backToTop = $("#back-to-top");
    let ticking = false;

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      if (progress) progress.style.transform = "scaleX(" + ratio + ")";
      if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 500);
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
  }

  /* ---------- Terminal typing animation ---------- */
  function initTerminalTyping() {
    const commands = $$("[data-typing]");
    const responses = $$("[data-response]");
    if (!commands.length || prefersReducedMotion) return;

    const sequence = commands.map((commandEl, index) => ({
      commandEl: commandEl,
      responseEl: responses[index],
      text: commandEl.getAttribute("data-typing") || ""
    }));

    const caret = document.createElement("span");
    caret.className = "caret";
    caret.setAttribute("aria-hidden", "true");

    let line = 0;
    let char = 0;
    let phase = "typing";

    sequence.forEach((item) => {
      item.commandEl.textContent = "";
      if (item.responseEl) item.responseEl.classList.remove("is-visible");
    });
    sequence[0].commandEl.parentElement.appendChild(caret);

    const tick = () => {
      const current = sequence[line];

      if (phase === "typing") {
        if (char < current.text.length) {
          current.commandEl.textContent += current.text.charAt(char);
          char += 1;
          window.setTimeout(tick, 52 + Math.random() * 45);
        } else {
          current.commandEl.parentElement.appendChild(caret);
          if (current.responseEl) current.responseEl.classList.add("is-visible");
          phase = "hold";
          window.setTimeout(tick, 900);
        }
        return;
      }

      if (phase === "hold") {
        line += 1;
        if (line < sequence.length) {
          char = 0;
          phase = "typing";
          window.setTimeout(tick, 340);
        } else {
          phase = "reset";
          window.setTimeout(tick, 3000);
        }
        return;
      }

      sequence.forEach((item) => {
        item.commandEl.textContent = "";
        if (item.responseEl) item.responseEl.classList.remove("is-visible");
      });
      line = 0;
      char = 0;
      phase = "typing";
      sequence[0].commandEl.parentElement.appendChild(caret);
      window.setTimeout(tick, 500);
    };

    window.setTimeout(tick, 650);
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    items.forEach((item) => {
      const delay = item.getAttribute("data-delay");
      if (delay) item.style.setProperty("--delay", Number(delay) * 90 + "ms");
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -45px 0px" });

    items.forEach((item) => observer.observe(item));
  }

  /* ---------- Active navigation link ---------- */
  function initActiveNav() {
    const links = $$(".nav-link");
    const sections = $$("main section[id]");
    if (!links.length || !sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((link) => {
          const active = link.getAttribute("href") === "#" + id;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-30% 0px -62% 0px", threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  /* ---------- Card spotlight ---------- */
  function initSpotlight() {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    $$(".spotlight").forEach((card) => {
      let frame = 0;
      let x = 0;
      let y = 0;

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        x = event.clientX - rect.left;
        y = event.clientY - rect.top;
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          card.style.setProperty("--mx", x + "px");
          card.style.setProperty("--my", y + "px");
          frame = 0;
        });
      });
    });
  }

  /* ---------- Copy email ---------- */
  function legacyCopy(text) {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    let success = false;
    try { success = document.execCommand("copy"); } catch (error) { success = false; }
    document.body.removeChild(input);
    return success;
  }

  function initCopyEmail() {
    const button = $("#copy-email");
    if (!button) return;

    button.addEventListener("click", async () => {
      const email = button.getAttribute("data-email") || "shabumverwani4@gmail.com";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          showToast("Email copied to clipboard ✓");
        } else if (legacyCopy(email)) {
          showToast("Email copied to clipboard ✓");
        } else {
          showToast("Couldn't copy — please select the email manually.");
        }
      } catch (error) {
        showToast("Couldn't copy — please select the email manually.");
      }
    });
  }

  /* ---------- Placeholder project buttons ---------- */
  function initProjectButtons() {
    $$("[data-soon]").forEach((button) => {
      button.addEventListener("click", () => {
        const label = button.getAttribute("data-soon") || "Link";
        showToast(label + " will be added when this project is published.");
      });
    });
  }

  /* ---------- Contact form ---------- */
  /*
   * TO ENABLE EMAIL DELIVERY:
   * 1. Create an EmailJS service and template at https://www.emailjs.com/
   * 2. Fill the three values below and set your template variables to
   *    {{from_name}}, {{reply_to}}, {{subject}} and {{message}}.
   * 3. The EmailJS SDK is loaded on demand only when all values are present.
   * Until then the form clearly reports that it is not connected — no fake
   * success message is ever displayed.
   */
  const EMAIL_SERVICE = {
    publicKey: "",
    serviceId: "",
    templateId: ""
  };

  const validators = {
    fullName: (value) => value.trim().length >= 2 || "Please enter your full name (at least 2 characters).",
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) || "Please enter a valid email address.",
    subject: (value) => value.trim().length >= 3 || "Please add a subject (at least 3 characters).",
    message: (value) => value.trim().length >= 10 || "Please write a message of at least 10 characters."
  };

  function loadEmailJSSDK() {
    return new Promise((resolve, reject) => {
      if (window.emailjs) return resolve(window.emailjs);
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
      script.onload = () => resolve(window.emailjs);
      script.onerror = () => reject(new Error("EmailJS SDK could not be loaded."));
      document.head.appendChild(script);
    });
  }

  function initForm() {
    const form = $("#contact-form");
    if (!form) return;

    const notice = $("#form-notice");
    const status = document.createElement("div");
    status.className = "form-status";
    status.id = "form-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.hidden = true;
    notice.parentNode.insertBefore(status, notice);

    const fieldElements = Object.keys(validators).map((name) => ({
      name: name,
      input: form.elements[name],
      error: $("#error-" + (name === "fullName" ? "full-name" : name))
    }));

    const clearStatus = () => {
      status.hidden = true;
      status.textContent = "";
      status.className = "form-status";
    };

    function showStatus(kind, text) {
      status.hidden = false;
      status.className = "form-status form-status--" + kind;
      status.textContent = text;
      status.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
    }

    function validateField(field) {
      const result = validators[field.name](field.input.value);
      const valid = result === true;
      field.input.setAttribute("aria-invalid", String(!valid));
      if (field.error) field.error.textContent = valid ? "" : result;
      return valid;
    }

    fieldElements.forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener("input", () => {
        if (field.input.getAttribute("aria-invalid") === "true") validateField(field);
        clearStatus();
        notice.hidden = true;
      });
      field.input.addEventListener("blur", () => {
        if (field.input.value.trim()) validateField(field);
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearStatus();

      let firstInvalid = null;
      fieldElements.forEach((field) => {
        if (!field.input) return;
        if (!validateField(field) && !firstInvalid) firstInvalid = field.input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        showToast("Please check the highlighted fields.");
        return;
      }

      const payload = {
        from_name: form.elements.fullName.value.trim(),
        reply_to: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim()
      };

      const configured = Boolean(EMAIL_SERVICE.publicKey && EMAIL_SERVICE.serviceId && EMAIL_SERVICE.templateId);

      if (!configured) {
        notice.hidden = false;
        notice.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
        return;
      }

      const submitButton = $("#submit-btn");
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }
      notice.hidden = true;

      try {
        const emailjs = await loadEmailJSSDK();
        if (!emailjs) throw new Error("EmailJS is unavailable.");
        emailjs.init(EMAIL_SERVICE.publicKey);
        await emailjs.send(EMAIL_SERVICE.serviceId, EMAIL_SERVICE.templateId, payload);
        form.reset();
        fieldElements.forEach((field) => {
          field.input.removeAttribute("aria-invalid");
          if (field.error) field.error.textContent = "";
        });
        showStatus("success", "Message sent — thanks for reaching out. I'll get back to you soon.");
      } catch (error) {
        showStatus("error", "Couldn't send right now. Please use the email or WhatsApp links above — your message is still here.");
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = 'Send Message <span aria-hidden="true">→</span>';
        }
      }
    });
  }

  /* ---------- Init ---------- */
  function init() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    initNavigation();
    initScrollUI();
    initTerminalTyping();
    initReveal();
    initActiveNav();
    initSpotlight();
    initCopyEmail();
    initProjectButtons();
    initForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();


// Download CV: open the complete PDF in a new tab AND download a copy to the device.
document.addEventListener("click", function (event) {
  const cvLink = event.target.closest('a[data-cv-action="open-and-download"]');
  if (!cvLink) return;

  event.preventDefault();
  const pdfUrl = new URL(cvLink.getAttribute("href"), window.location.href).href;

  // Open the CV for viewing in a separate tab.
  window.open(pdfUrl, "_blank", "noopener");

  // Trigger a separate file download in the browser's Downloads folder.
  const downloadLink = document.createElement("a");
  downloadLink.href = pdfUrl;
  downloadLink.download = "Shabam_Kumar_CV.pdf";
  downloadLink.style.display = "none";
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
});
