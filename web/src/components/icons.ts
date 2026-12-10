const SVG_NS = "http://www.w3.org/2000/svg";

function icon(paths: string[], className: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");

  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);

  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }

  return svg;
}

// All icons use currentColor, so Tailwind text-* classes control their color.
// Pass a className to change the size or color, e.g. "h-5 w-5 text-blue-500".

export function FileIcon(className = "h-4 w-4"): SVGSVGElement {
  return icon(
    [
      "M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z",
      "M14 2v6h6",
    ],
    className,
  );
}

export function FolderIcon(className = "h-4 w-4"): SVGSVGElement {
  return icon(
    [
      "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
    ],
    className,
  );
}

export function PlusIcon(className = "h-4 w-4"): SVGSVGElement {
  return icon(["M12 5v14", "M5 12h14"], className);
}
