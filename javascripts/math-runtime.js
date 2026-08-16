import katex from "https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.mjs";

const SKIP_SELECTOR = [
  "pre",
  "code",
  "script",
  "style",
  "nav",
  "header",
  "footer",
  "aside",
  "img",
  "picture",
  "source",
  ".mermaid",
  ".md-nav",
  ".md-sidebar",
  ".toc",
  ".pagination",
].join(",");

function isEscaped(text, index) {
  let backslashes = 0;
  for (let cursor = index - 1; cursor >= 0 && text[cursor] === "\\"; cursor -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
}

function findMath(text, fromIndex) {
  for (let start = text.indexOf("$", fromIndex); start !== -1; start = text.indexOf("$", start + 1)) {
    if (isEscaped(text, start)) {
      continue;
    }

    const displayMode = text.startsWith("$$", start);
    const delimiter = displayMode ? "$$" : "$";
    const expressionStart = start + delimiter.length;
    let end = text.indexOf(delimiter, expressionStart);

    while (end !== -1 && isEscaped(text, end)) {
      end = text.indexOf(delimiter, end + 1);
    }

    if (end !== -1 && text.slice(expressionStart, end).trim() !== "") {
      return {
        displayMode,
        end: end + delimiter.length,
        expression: text.slice(expressionStart, end),
        start,
      };
    }
  }

  return null;
}

function contentRoot() {
  return document.querySelector("article, [role=\"main\"], .md-content__inner, .md-content, main") || document.body;
}

function renderTextNode(textNode) {
  const text = textNode.nodeValue;
  let cursor = 0;
  let match = findMath(text, cursor);

  if (!match) {
    return;
  }

  const fragment = document.createDocumentFragment();
  while (match) {
    fragment.appendChild(document.createTextNode(text.slice(cursor, match.start)));

    const mathElement = document.createElement("span");
    mathElement.className = match.displayMode ? "math-display" : "math-inline";
    try {
      katex.render(match.expression, mathElement, {
        displayMode: match.displayMode,
        output: "htmlAndMathml",
        throwOnError: false,
        trust: false,
      });
      fragment.appendChild(mathElement);
    } catch {
      fragment.appendChild(document.createTextNode(text.slice(match.start, match.end)));
    }

    cursor = match.end;
    match = findMath(text, cursor);
  }

  fragment.appendChild(document.createTextNode(text.slice(cursor)));
  textNode.replaceWith(fragment);
}

function renderMath() {
  const walker = document.createTreeWalker(contentRoot(), NodeFilter.SHOW_TEXT);
  const textNodes = [];

  while (walker.nextNode()) {
    const textNode = walker.currentNode;
    if (textNode.parentElement && !textNode.parentElement.closest(SKIP_SELECTOR)) {
      textNodes.push(textNode);
    }
  }

  for (const textNode of textNodes) {
    renderTextNode(textNode);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderMath, { once: true });
} else {
  renderMath();
}
