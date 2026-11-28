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
