(() => {
  const projects = window.portfolioProjects ?? [];
  const grid = document.querySelector("#project-grid");
  const dialog = document.querySelector("#project-dialog");
  const dialogContent = document.querySelector("#dialog-content");
  let lastOpener = null;

  const artwork = (project, compact = false) => {
    const alt = `${project.title} interface preview`;
    return `<div class="project-art${compact ? " art-compact" : ""}"><img class="project-preview" src="/previews/${project.id}.png" alt="${alt}" loading="lazy"><span class="art-caption">${project.demoStatus === "Browser demo" ? "INTERACTIVE DEMO" : "PRODUCT PREVIEW"}</span></div>`;
  };

  const renderCards = () => {
    grid.innerHTML = projects.map((project) => `
      <article class="project-card" style="--project-accent:var(--${project.accent})">
        <button class="project-open" type="button" data-project="${project.id}" aria-haspopup="dialog" aria-label="View ${project.title}: ${project.category}">
          ${artwork(project)}
          <span class="project-card-meta"><span class="project-number">${project.number}</span><span class="project-year">${project.year}</span></span>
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
        ${artwork(project, true)}
        <div class="project-actions">
          <a class="demo-link${project.demoStatus !== "Browser demo" ? " is-pending" : ""}" href="${project.demo}" ${project.demoStatus !== "Browser demo" ? 'aria-disabled="true" tabindex="-1"' : ""}>${project.demoStatus === "Browser demo" ? "Open interactive demo" : "Demo deployment in progress"} <span aria-hidden="true">↗</span></a>
          <a class="figma-link" href="${project.figma}" target="_blank" rel="noreferrer">Explore the design in Figma <span aria-hidden="true">↗</span></a>
        </div>
        <div class="dialog-copy"><div><p class="eyebrow">The idea</p><p class="dialog-description">${project.description}</p></div><div><p class="eyebrow">Designed around</p><ul>${project.focus.map((item) => `<li>${item}</li>`).join("")}</ul></div></div>
        <p class="demo-status">${project.demoStatus === "Browser demo" ? "Interactive demo · Data stays in this browser" : "Interactive demo · Backend deployment is being prepared"}</p>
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
