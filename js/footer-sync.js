const footer = document.getElementById("siteFooter");
const workspace = document.getElementById("workspaceView");

function syncFooterWidth() {
  if (!footer || !workspace) return;
  const inWorkspace = !workspace.classList.contains("hidden");
  document.body.classList.toggle("workspace-active", inWorkspace);
}

const observer = new MutationObserver(syncFooterWidth);
if (workspace) {
  observer.observe(workspace, { attributes: true, attributeFilter: ["class"] });
}
syncFooterWidth();
