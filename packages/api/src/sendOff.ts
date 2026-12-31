export const sailboat = `<svg id="set-sail" class="send-off" viewBox="0 0 144 70" width="360" height="175" aria-hidden="true">
  <g shape-rendering="crispEdges">
    <path class="ripples" d="M8 57h13v1H8zm17-2h20v2H25zm75 0h16v2h-16zm21 4h16v1h-16zM18 61h13v2H18zm19-2h72v3H37zm76 4h13v1h-13zM47 66h16v1H47zm22-2h29v2H69z"/>
    <path class="glimmer" d="M24 26h2v6h-2zm-2 2h6v2h-6zm13-12h2v2h-2zm79 6h2v8h-2zm-3 3h8v2h-8zm13 13h2v2h-2zM15 43h2v2h-2z"/>
  </g>
  <g class="vessel">
    <g shape-rendering="crispEdges">
      <path fill="#51318e" d="M64 4h2v39h-2zM35 39h28v2H35z"/>
      <path fill="#9675ff" d="M35 39v-3h3v-4h3v-4h3v-4h4v-4h3v-4h3v-4h4V8h3V5h2v34z"/>
      <path fill="#cbb7ff" d="M38 35v-3h3v-4h3v-4h4v-4h3v-4h3v-4h4V8h3V5h2v4h-3v4h-4v4h-3v4h-3v4h-4v4h-3v4h-3v2z"/>
      <path fill="#7e55ef" d="M40 37h12v-2h5v-4h3v-7h3v15H40z"/>
      <path fill="#fa8654" d="M66 4h12v2h-3v2h3v2H66z"/>
      <path fill="#d9722a" d="M68 39h22v2H68z"/>
      <path fill="#ffac36" d="M68 39V14h2v3h3v3h3v4h3v3h3v4h3v3h3v3h2v2z"/>
      <path fill="#ffda72" d="M68 14h2v4h2v12h-2v7h-2z"/>
    </g>
    <svg id="passenger" x="75" y="13" width="36" height="36" viewBox="0 0 100 100"></svg>
    <g shape-rendering="crispEdges">
      <path fill="#452296" d="M31 42h81v5h-3v4h-3v4h-4v3h-6v2H47v-2h-6v-3h-4v-4h-3v-4h-3z"/>
      <path fill="#673de4" d="M33 44h77v2h-3v4h-3v4h-4v2h-6v2H49v-2h-6v-2h-4v-4h-3v-4h-3z"/>
      <path fill="#ad91ff" d="M31 42h81v2H31zM36 46h8v1h-8z"/>
      <path fill="#fff" d="M59 47h3v4h-3zm22 0h3v4h-3zm-14 4h2v2h5v-2h2v3h-2v1h-5v-1h-2z"/>
      <path fill="#ff9bbd" d="M54 51h5v2h-5zm30 0h5v2h-5z"/>
    </g>
  </g>
  <path class="foam" shape-rendering="crispEdges" d="M29 58h13v-2h5v2h9v2H29zm54 2h12v-2h6v-2h4v2h10v2H99v2H83zM58 62h16v1H58z"/>
</svg>`;

export const sendOffStyles = `
  .send-off { scroll-margin-top:clamp(95px,20vh,200px) }
  .home-finish h2 { font-size:clamp(32px,5vw,60px); letter-spacing:-.055em }
  .send-off { width:min(100%,384px); height:auto; display:block; margin:0 auto 22px }
  .send-off .ripples { fill:#c5e2ff }
  .send-off .foam { fill:#82b6ff }
  .send-off .glimmer { fill:#f8ae34 }
  .send-off .plate { clip-path:circle(49%) }
  .harbour-dark .send-off .ripples { fill:#49508d }
  .harbour-dark .send-off .foam { fill:#a1caff }
  .harbour-dark .send-off .glimmer { fill:#fff3a0 }
  .home-finish .hero-ctas .primary { color:var(--bg) }
  .home-finish .hero-ctas .primary:is(:hover,:focus-visible) { background:var(--accent-2); border-color:var(--accent-2); color:var(--bg) }
  @media (prefers-reduced-motion:no-preference) {
    .send-off .vessel { animation:navii-bob 4s ease-in-out infinite; transform-origin:50% 80% }
    .send-off .glimmer { animation:navii-glow 2.8s ease-in-out infinite }
    .send-off :is(.ripples,.glimmer,.foam) { transition:fill .35s ease }
    @keyframes navii-bob { 50% { transform:translateY(-1.5px) rotate(-1.5deg) } }
    @keyframes navii-glow { 50% { opacity:.55 } }
  }
  @media (max-width:460px) {
    .home-finish .hero-ctas { flex-direction:column; max-width:290px; margin-inline:auto }
  }
`;
