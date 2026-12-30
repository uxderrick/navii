import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function PreviewStage({ children, hidden }: { children: ReactNode; hidden: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = stage.current;
    if (!panel || hidden) return;
    let lastFade = -1;
    const measure = () => {
      const remaining = panel.scrollHeight - panel.clientHeight - panel.scrollTop;
      const fade = remaining > 1 ? Math.min(64, remaining) : 0;
      if (fade === lastFade) return;
      lastFade = fade;
      if (fade) panel.style.setProperty('--preview-mask', `linear-gradient(black calc(100% - min(16%,${fade}px)),transparent)`);
      else panel.style.removeProperty('--preview-mask');
    };
    // A new variant may replace the preview root without resizing the panel.
    const sizes = new ResizeObserver(measure);
    const observe = () => {
      sizes.disconnect();
      sizes.observe(panel);
      for (const child of panel.children) sizes.observe(child);
      measure();
    };
    const changes = new MutationObserver(observe);
    changes.observe(panel, { childList: true });
    observe();
    panel.addEventListener('scroll', measure);
    return () => {
      panel.removeEventListener('scroll', measure);
      sizes.disconnect();
      changes.disconnect();
    };
  }, [hidden]);

  return <div ref={stage} tabIndex={0} id="panel-0" role="tabpanel" aria-labelledby="view-0"
    className="stage" hidden={hidden}>{children}</div>;
}
