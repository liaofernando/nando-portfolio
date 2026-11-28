(() => {
  const projects = window.portfolioProjects ?? [];
  const grid = document.querySelector("#project-grid");
  const dialog = document.querySelector("#project-dialog");
  const dialogContent = document.querySelector("#dialog-content");
  let lastOpener = null;

  const artwork = (kind, compact = false) => {
    const bits = {
      tasks: `<div class="mock-window"><div class="mock-rail"><b></b><i></i><i></i><i></i></div><div class="mock-board"><div class="mock-bar"><b></b><i></i></div><div class="mock-columns"><span><i></i><i></i></span><span><i></i><i></i><i></i></span><span><i></i><i></i></span></div></div></div>`,
      orbit: `<div class="mock-window"><div class="mock-rail"><b></b><i></i><i></i><i></i></div><div class="mock-dashboard"><div class="mock-bar"><b></b><i></i></div><div class="mock-stats"><i></i><i></i><i></i></div><div class="mock-graph"><b></b><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div>`,
      mingle: `<div class="mock-chat"><div class="chat-list"><b></b><i></i><i></i><i></i><i></i></div><div class="chat-pane"><span class="bubble"></span><span class="bubble right"></span><span class="bubble"></span><span class="compose"></span></div></div>`,
      commerce: `<div class="mock-window"><div class="mock-rail"><b></b><i></i><i></i><i></i><i></i></div><div class="mock-dashboard"><div class="mock-bar"><b></b><i></i></div><div class="mock-stats"><i></i><i></i><i></i><i></i></div><div class="mock-graph"><b></b><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="mock-table"><i></i><i></i><i></i></div></div></div>`,
      finance: `<div class="finance-phone"><span class="phone-notch"></span><b>Good morning</b><strong>$4,280<span>.50</span></strong><i class="finance-chart"></i><div class="phone-row"><i></i><span></span><b></b></div><div class="phone-row"><i></i><span></span><b></b></div></div><div class="finance-orb"></div>`,
      booking: `<div class="mock-window"><div class="mock-rail"><b></b><i></i><i></i><i></i></div><div class="mock-dashboard"><div class="mock-bar"><b></b><i></i></div><div class="mock-stats"><i></i><i></i><i></i></div><div class="mock-calendar"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div>`
    };
    return `<div class="project-art art-${kind}${compact ? " art-compact" : ""}" aria-hidden="true"><div class="art-glow"></div>${bits[kind] ?? bits.tasks}<span class="art-caption">${kind === "commerce" ? "STORE OVERVIEW" : kind === "finance" ? "MONEY, IN VIEW" : kind === "booking" ? "STUDIO DASHBOARD" : kind === "mingle" ? "IN GOOD COMPANY" : kind === "orbit" ? "ONE SHARED VIEW" : "TEAM WORKSPACE"}</span></div>`;
  };

  const renderCards = () => {
    grid.innerHTML = projects.map((project) => `
      <article class="project-card" style="--project-accent:var(--${project.accent})">
        <button class="project-open" type="button" data-project="${project.id}" aria-haspopup="dialog" aria-label="View ${project.title}: ${project.category}">
          ${artwork(project.visual)}
          <span class="project-card-meta"><span class="project-number">${project.number} / 06</span><span class="project-year">${project.year}</span></span>
          <span class="project-title-row"><span><span class="project-category">${project.category}</span><strong>${project.title}</strong></span><span class="project-arrow" aria-hidden="true">↗</span></span>
          <span class="project-summary">${project.short}</span>
        </button>
      </article>`).join("");
  };

  const openProject = (project, opener) => {
    lastOpener = opener;
    dialogContent.innerHTML = `
      <div class="dialog-project" style="--project-accent:var(--${project.accent})">
        <p class="eyebrow">Selected project / ${project.number}</p>
        <h2 id="dialog-title">${project.title}</h2>
        <p class="dialog-category">${project.category} <span>·</span> ${project.year}</p>
        ${artwork(project.visual, true)}
        <div class="dialog-copy"><div><p class="eyebrow">The idea</p><p class="dialog-description">${project.description}</p></div><div><p class="eyebrow">Designed around</p><ul>${project.focus.map((item) => `<li>${item}</li>`).join("")}</ul></div></div>
        <p class="demo-status">${project.demoStatus === "Browser demo" ? "Interactive demo · Data stays in this browser" : "Interactive demo · Backend deployment is being prepared"}</p>
        <a class="demo-link${project.demoStatus !== "Browser demo" ? " is-pending" : ""}" href="${project.demo}" ${project.demoStatus !== "Browser demo" ? 'aria-disabled="true" tabindex="-1"' : ""}>${project.demoStatus === "Browser demo" ? "Open interactive demo" : "Demo deployment in progress"} <span aria-hidden="true">↗</span></a>
        <a class="figma-link" href="${project.figma}" target="_blank" rel="noreferrer">Explore the design in Figma <span aria-hidden="true">↗</span></a>
        <p class="concept-note">Concept project · Local browser demos keep data on this device. This is not production authentication or shared storage.</p>
      </div>`;
    dialog.showModal();
  };

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-project]");
    if (!button) return;
    const project = projects.find((item) => item.id === button.dataset.project);
    if (project) openProject(project, button);
  });

  document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => lastOpener?.focus());
  document.querySelector("#year").textContent = String(new Date().getFullYear());
  renderCards();
})();
