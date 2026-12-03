document.addEventListener("DOMContentLoaded", () => {
  const versions = [
    ["2.6.0-dev", "/docs/2.x"],
    ["2.5.0", "/docs/2.5.0"],
    ["2.4.0", "/docs/2.4.0"],
    ["2.3.0", "/docs/2.3.0"],
    ["2.2.0", "/docs/2.2.0"],
    ["2.1.1", "/docs/2.1.1"],
    ["2.1.0", "/docs/2.1.0"],
    ["2.0.0", "/docs/2.0.0"],
    ["1.5.0-dev", "/docs/1.x"],
    ["1.5.3", "/docs/1.5.3"],
    ["1.5.2", "/docs/1.5.2"],
    ["1.5.1", "/docs/1.5.1"],
    ["1.5.0", "/docs/1.5.0"],
    ["1.4.0", "/docs/1.4.0"],
    ["1.3.0", "/docs/1.3.0"],
    ["1.2.1", "/docs/1.2.1"],
    ["1.2.0", "/docs/1.2.0"],
    ["1.1.1", "/docs/1.1.1"],
    ["1.1.0", "/docs/1.1.0"],
    ["1.0.0", "/docs/1.0.0"]
  ];

  const projectNumber = document.getElementById("projectnumber");
  if (!projectNumber) {
    return;
  }

  injectVersionPickerStyle();

  const versionLabel = projectNumber.textContent.trim() || versions[0][0];
  const wrapper = document.createElement("span");
  wrapper.className = "rmvl-version-picker";

  // Keep the original select rendering and let the overlay handle interaction.
  const select = document.createElement("select");
  select.inert = true;
  for (const [version] of versions) {
    const option = document.createElement("option");
    option.value = version;
    option.textContent = version;
    option.selected = version === versionLabel;
    select.appendChild(option);
  }

  const currentVersion = select.value;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "rmvl-version-trigger";
  trigger.title = "选择 RMVL 文档版本";
  trigger.setAttribute("aria-label", trigger.title + "，当前版本 " + currentVersion);
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", "rmvl-version-list");

  const panel = document.createElement("span");
  panel.id = "rmvl-version-list";
  panel.className = "rmvl-version-list";
  panel.hidden = true;

  const currentUrl = new URL(window.location.href);
  for (const [version, targetPath] of versions) {
    const link = document.createElement("a");
    link.textContent = version;
    const url = new URL(currentUrl);
    if (version === currentVersion) {
      link.setAttribute("aria-current", "page");
    } else {
      const pathname = url.pathname.replace(/^\/docs\/[^/]+/, targetPath);
      url.pathname = pathname === url.pathname ? targetPath + "/" : pathname;
    }
    link.href = url.href;
    panel.appendChild(link);
  }

  wrapper.append(select, trigger, panel);
  projectNumber.replaceChildren(wrapper);

  function positionPanel() {
    const bounds = wrapper.getBoundingClientRect();
    const viewport = document.documentElement;
    const gap = 6;
    const edge = 8;
    const below = viewport.clientHeight - bounds.bottom - gap - edge;
    const above = bounds.top - gap - edge;
    const opensAbove = below < 240 && above > below;

    panel.classList.toggle("opens-above", opensAbove);
    panel.style.setProperty("--version-list-height", Math.max(0, opensAbove ? above : below) + "px");

    const left = Math.max(edge, Math.min(bounds.left, viewport.clientWidth - panel.offsetWidth - edge));
    panel.style.setProperty("--version-list-offset", left - bounds.left - wrapper.clientLeft + "px");
  }

  function setOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) {
      positionPanel();
      const current = panel.querySelector('[aria-current="page"]');
      panel.scrollTop = current ? Math.max(0, current.offsetTop - panel.clientHeight / 2) : 0;
    }
  }

  trigger.addEventListener("click", () => setOpen(panel.hidden));

  wrapper.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      trigger.focus();
      setOpen(false);
    }
  });

  wrapper.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) {
      setOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (!panel.hidden && !wrapper.contains(event.target)) {
      setOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (!panel.hidden) {
      positionPanel();
    }
  });
});

function injectVersionPickerStyle() {
  if (document.getElementById("rmvl-version-picker-style")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "rmvl-version-picker-style";
  style.textContent = `
    #projectnumber {
      display: inline-flex;
      margin-left: 0.45em;
      vertical-align: middle;
    }

    .rmvl-version-picker {
      position: relative;
      display: inline-flex;
      align-items: center;
      height: 24px;
      min-width: 100px;
      border: 1px solid var(--separator-color);
      border-radius: var(--border-radius-medium);
      background: var(--page-background-color);
      color: var(--page-foreground-color);
    }

    .rmvl-version-picker::after {
      content: "";
      position: absolute;
      right: 11px;
      width: 7.5px;
      height: 12px;
      background: currentColor;
      mask: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" height="12" width="7.5" viewBox="0 0 320 512"><path d="M140.3 376.8c12.6 10.2 31.1 9.5 42.8-2.2l128-128c9.2-9.2 11.9-22.9 6.9-34.9S301.4 192 288.5 192l-256 0c-12.9 0-24.6 7.8-29.6 19.8S.7 237.5 9.9 246.6l128 128 2.4 2.2z"/></svg>') center / contain no-repeat;
      -webkit-mask: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" height="12" width="7.5" viewBox="0 0 320 512"><path d="M140.3 376.8c12.6 10.2 31.1 9.5 42.8-2.2l128-128c9.2-9.2 11.9-22.9 6.9-34.9S301.4 192 288.5 192l-256 0c-12.9 0-24.6 7.8-29.6 19.8S.7 237.5 9.9 246.6l128 128 2.4 2.2z"/></svg>') center / contain no-repeat;
      pointer-events: none;
    }

    .rmvl-version-picker:hover {
      border-color: var(--primary-light-color);
    }

    .rmvl-version-picker:focus-within {
      border-color: var(--primary-color);
      box-shadow: 0 0 0 1.5px #1280d432;
    }

    .rmvl-version-picker select {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0 32px 0 11px;
      border: 0;
      outline: 0;
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font: 500 13px/1 var(--font-family);
    }

    .rmvl-version-picker select::-ms-expand {
      display: none;
    }

    .rmvl-version-picker option {
      color: var(--page-foreground-color);
      background: var(--page-background-color);
    }

    .rmvl-version-trigger {
      position: absolute;
      inset: 0;
      margin: 0;
      padding: 0;
      border: 0;
      outline: 0;
      appearance: none;
      background: transparent;
      cursor: pointer;
    }

    .rmvl-version-list a:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }

    .rmvl-version-list {
      position: absolute;
      z-index: 100;
      top: calc(100% + 6px);
      left: var(--version-list-offset, 0px);
      box-sizing: border-box;
      width: min(7.25rem, calc(100vw - 16px));
      max-height: min(18rem, var(--version-list-height, 18rem));
      padding: 3px;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      font: 500 0.75rem/1.3 var(--font-family, sans-serif);
      font-variant-numeric: tabular-nums;
      border: 1px solid var(--separator-color);
      border-radius: calc(var(--border-radius-medium, 6px) - 1px);
      background: var(--page-background-color);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
    }

    @supports selector(::-webkit-scrollbar) {
      .rmvl-version-list {
        scrollbar-width: auto;
      }

      .rmvl-version-list::-webkit-scrollbar {
        width: 8px;
      }

      .rmvl-version-list::-webkit-scrollbar-button {
        display: none;
      }

      .rmvl-version-list::-webkit-scrollbar-thumb {
        border: 2px solid transparent;
        border-radius: 999px;
        background: var(--page-secondary-foreground-color) padding-box;
      }
    }

    .rmvl-version-list.opens-above {
      top: auto;
      bottom: calc(100% + 6px);
    }

    .rmvl-version-list a {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5em;
      box-sizing: border-box;
      min-height: 1.5rem;
      padding: 0.15em 0.55em;
      border-radius: 4px;
      color: inherit !important;
      font: inherit;
      text-decoration: none;
    }

    .rmvl-version-list a:hover,
    .rmvl-version-list a:focus-visible,
    .rmvl-version-list a[aria-current="page"] {
      background: var(--menu-selected-background, var(--separator-color));
      text-decoration: none;
    }

    .rmvl-version-list a[aria-current="page"] {
      color: var(--primary-dark-color, var(--link-color)) !important;
      font-weight: 600;
    }

    .rmvl-version-list a[aria-current="page"]::after {
      content: "";
      flex: none;
      width: 1em;
      height: 1em;
      background: currentColor;
      mask: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="m2.5 8.5 3.5 3.5 7.5-8" fill="none" stroke="black" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>') center / contain no-repeat;
    }

    @media (pointer: coarse) {
      .rmvl-version-list a {
        min-height: 2.25rem;
      }
    }
  `;

  document.head.appendChild(style);
}
