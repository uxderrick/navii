// Keep SVG markup, styles and gradient IDs out of the plugin document.
export function setSvgPreview(target: HTMLElement, svgString: string) {
  const image = target.ownerDocument.createElement('img');
  image.alt = '';
  image.draggable = false;
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  target.replaceChildren(image);
}
