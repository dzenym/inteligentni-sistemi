import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

function renderMermaidBlocks() {
  mermaid.initialize({ startOnLoad: false });

  const diagrams = [];
  const codeBlocks = document.querySelectorAll("pre > code.language-mermaid");

  for (const codeBlock of codeBlocks) {
    const diagram = document.createElement("div");
    diagram.className = "mermaid";
    diagram.textContent = codeBlock.textContent;
    codeBlock.parentElement.replaceWith(diagram);
    diagrams.push(diagram);
  }

  if (diagrams.length > 0) {
    mermaid.run({ nodes: diagrams });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderMermaidBlocks, { once: true });
} else {
  renderMermaidBlocks();
}
