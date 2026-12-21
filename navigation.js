(() => {
  const popupMenus = [
    ...document.querySelectorAll(".nav-more, .download-picker, .nav-community"),
  ];

  if (popupMenus.length === 0) return;

  const installerLinks = document.querySelectorAll(
    '.download-picker-menu a[href^="https://download.fokasu.app/releases/"]',
  );

  if (installerLinks.length > 0) {
    const frame = document.createElement("iframe");
    if (frame.sandbox.supports("allow-downloads")) {
      // Keep the current page in place while the browser handles the installer response.
      frame.name = "fokasu-installer-download";
      frame.hidden = true;
      frame.title = "Fokasu installer downloads";
      frame.sandbox.add("allow-downloads");
      document.body.append(frame);
      installerLinks.forEach((link) => {
        link.target = frame.name;
      });
    }
  }

  const windowsLinks = document.querySelectorAll('.download-picker-menu a[href$=".msi"]');
  if (windowsLinks.length && typeof window.HTMLDialogElement?.prototype.showModal === "function") {
    const dialog = document.createElement("dialog");
    dialog.className = "windows-download";
    dialog.setAttribute("aria-labelledby", "windows-download-title");
    dialog.innerHTML = `
      <div class="windows-download-head">
        <h2 id="windows-download-title" tabindex="-1" autofocus>Fokasu for Windows</h2>
        <button type="button" aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
        </button>
      </div>
      <section>
        <svg class="windows-logo" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M16 15V11a8 8 0 0 1 16 0v4" fill="none" stroke="#eee" stroke-width="3"/>
          <rect x="3" y="11" width="42" height="35" rx="5" fill="#f8f9fa"/>
          <path fill="#f25022" d="M14 18h9v9h-9z"/>
          <path fill="#7fba00" d="M25 18h9v9h-9z"/>
          <path fill="#00a4ef" d="M14 29h9v9h-9z"/>
          <path fill="#ffb900" d="M25 29h9v9h-9z"/>
        </svg>
        <div>
          <h3>Microsoft Store <span>Recommended</span></h3>
          <p>Signed by Microsoft. Updates automatically. You can uninstall at any time.</p>
          <a class="windows-store" href="https://apps.microsoft.com/detail/9ntq5969dxvj">
            Open Microsoft Store
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11"/></svg>
          </a>
        </div>
      </section>
      <section>
        <img class="windows-logo" src="/logo/fokasu_logo.svg" alt="">
        <div>
          <h3>Direct download</h3>
          <p>Choose this version if you want to prevent uninstalling Fokasu during focus blocks.</p>
          <a class="windows-direct">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
            Download MSI
          </a>
          <details>
            <summary>Why is this installer unsigned?</summary>
            <p>I’m an indie developer, and I can’t afford the $300 annual cost of a code signing certificate right now. Windows may show “Unknown publisher” when you open the installer.</p>
          </details>
        </div>
      </section>`;
    document.body.append(dialog);

    const direct = dialog.querySelector(".windows-direct");
    windowsLinks.forEach((installer) => {
      installer.setAttribute("aria-haspopup", "dialog");
      installer.addEventListener("click", (event) => {
        event.preventDefault();
        const picker = installer.closest(".download-picker");
        direct.href = installer.href;
        direct.target = installer.target;
        picker.open = false;
        picker.querySelector("summary").focus();
        dialog.querySelector("details").open = false;
        dialog.showModal();
      });
    });
    dialog.addEventListener("click", (event) => {
      if (event.target.closest("button, a")) {
        dialog.close();
      } else if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      }
    });
  }

  document.addEventListener("click", (event) => {
    popupMenus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) {
        menu.open = false;
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    const openMenu = popupMenus.find((menu) => menu.open);
    if (!openMenu) return;

    openMenu.open = false;
    openMenu.querySelector("summary")?.focus();
  });
})();
