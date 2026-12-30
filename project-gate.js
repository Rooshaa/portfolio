(() => {
  // Password modal for protected project pages.
  //
  // This is a courtesy gate, not security: the page content ships with the
  // site and anyone can read it in the source. Only the SHA-256 hash of the
  // password lives here. To change the password, run:
  //   printf '%s' 'new-password' | shasum -a 256
  // and paste the hash below. Changing it also re-locks earlier visitors.
  const PASSWORD_HASH = "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b";
  const STORAGE_KEY = "site-work-access";
  const CONTACT_EMAIL = "roosha.ranjbar@gmail.com";
  const siteBase = new URL("./", document.currentScript.src);

  function isUnlocked() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === PASSWORD_HASH;
    } catch {
      return false;
    }
  }

  function remember() {
    try {
      sessionStorage.setItem(STORAGE_KEY, PASSWORD_HASH);
    } catch {
      // Private modes without storage just ask again next time.
    }
  }

  async function sha256(text) {
    if (window.crypto?.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    }
    return sha256Fallback(text);
  }

  // crypto.subtle only exists on secure origins (https, localhost). This
  // fallback keeps the gate working when previewing over a plain LAN address.
  function sha256Fallback(text) {
    const bytes = new TextEncoder().encode(text);
    const K = [];
    const H = [];
    const fraction = (value) => ((value - Math.floor(value)) * 4294967296) | 0;
    for (let candidate = 2, found = 0; found < 64; candidate++) {
      let prime = true;
      for (let divisor = 2; divisor * divisor <= candidate; divisor++) {
        if (candidate % divisor === 0) { prime = false; break; }
      }
      if (!prime) continue;
      if (found < 8) H[found] = fraction(Math.pow(candidate, 1 / 2));
      K[found] = fraction(Math.pow(candidate, 1 / 3));
      found++;
    }
    const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(padded.length - 8, Math.floor(bytes.length / 0x20000000));
    view.setUint32(padded.length - 4, (bytes.length * 8) >>> 0);
    const rotate = (value, bits) => (value >>> bits) | (value << (32 - bits));
    const words = new Int32Array(64);
    for (let offset = 0; offset < padded.length; offset += 64) {
      for (let t = 0; t < 16; t++) words[t] = view.getInt32(offset + t * 4);
      for (let t = 16; t < 64; t++) {
        const a = words[t - 15];
        const b = words[t - 2];
        const s0 = rotate(a, 7) ^ rotate(a, 18) ^ (a >>> 3);
        const s1 = rotate(b, 17) ^ rotate(b, 19) ^ (b >>> 10);
        words[t] = (words[t - 16] + s0 + words[t - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const s1 = rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25);
        const t1 = (h + s1 + ((e & f) ^ (~e & g)) + K[t] + words[t]) | 0;
        const s0 = rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22);
        const t2 = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((value, index) => { H[index] = (H[index] + value) | 0; });
    }
    return H.map((value) => (value >>> 0).toString(16).padStart(8, "0")).join("");
  }

  let dialog;
  let resolveRequest;

  function build() {
    dialog = document.createElement("dialog");
    dialog.className = "gate-dialog";
    dialog.setAttribute("aria-labelledby", "gate-title");
    dialog.setAttribute("aria-describedby", "gate-text");
    dialog.innerHTML = `
      <form class="gate-form" novalidate>
        <img class="gate-logo" src="${new URL("assets/logo.svg", siteBase).href}" width="165" height="27" alt="Roosha Ranjbar">
        <h2 class="gate-title" id="gate-title">Enter the password to view this project.</h2>
        <p class="gate-text" id="gate-text">No password? <a class="gate-request" data-gate-request href="mailto:${CONTACT_EMAIL}">Request access</a></p>
        <label class="ui-label gate-label" for="gate-password">Password</label>
        <input class="ui-input gate-input" id="gate-password" name="password" type="password"
          autocomplete="current-password" autocapitalize="off" spellcheck="false" aria-describedby="gate-error" required>
        <p class="gate-error" id="gate-error" role="alert" hidden>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
          <span data-gate-error-text></span>
        </p>
        <div class="gate-actions">
          <button class="ui-btn ui-btn-lg ui-btn-tertiary" type="button" data-gate-cancel>Cancel</button>
          <button class="ui-btn ui-btn-lg ui-btn-primary" type="submit">View project</button>
        </div>
      </form>`;
    document.body.append(dialog);

    const form = dialog.querySelector("form");
    const input = dialog.querySelector("#gate-password");
    const error = dialog.querySelector("#gate-error");
    const errorText = dialog.querySelector("[data-gate-error-text]");
    const submit = dialog.querySelector('button[type="submit"]');

    const showError = (message) => {
      errorText.textContent = message;
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      dialog.classList.remove("is-shaking");
      void dialog.offsetWidth; // restart the shake
      dialog.classList.add("is-shaking");
      input.select();
    };

    input.addEventListener("input", () => {
      error.hidden = true;
      input.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!input.value) {
        showError("Enter the password to continue.");
        return;
      }
      submit.disabled = true;
      try {
        if (await sha256(input.value) === PASSWORD_HASH) {
          remember();
          finish(true);
        } else {
          showError("That password isn’t right. Please try again.");
        }
      } finally {
        submit.disabled = false;
      }
    });

    dialog.querySelector("[data-gate-cancel]").addEventListener("click", () => finish(false));
    // Escape key.
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(false);
    });
    // Click on the backdrop.
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) finish(false);
    });
    dialog.addEventListener("animationend", (event) => {
      if (event.animationName === "gate-shake") dialog.classList.remove("is-shaking");
    });
  }

  function finish(result) {
    if (!dialog?.open || !resolveRequest) return;
    const resolve = resolveRequest;
    resolveRequest = null;
    const close = () => {
      dialog.classList.remove("is-closing");
      dialog.close();
      document.documentElement.classList.remove("has-gate-open");
      resolve(result);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close();
      return;
    }
    dialog.classList.add("is-closing");
    setTimeout(close, 180);
  }

  // Resolves true once the right password is entered, false if dismissed.
  function request(page) {
    if (isUnlocked()) return Promise.resolve(true);
    if (!dialog) build();
    if (resolveRequest) return Promise.resolve(false);
    const input = dialog.querySelector("#gate-password");
    dialog.querySelector("#gate-error").hidden = true;
    input.removeAttribute("aria-invalid");
    input.value = "";
    return new Promise((resolve) => {
      resolveRequest = resolve;
      document.documentElement.classList.add("has-gate-open");
      dialog.showModal();
      input.focus();
    });
  }

  window.SiteGate = { isUnlocked, request };
})();
