// Trames de points des deux accueils, animées : le haut (réglage du shader 4761935 de l'application Shaders), les quatre cartes et le bloc sombre.
// Sans WebGPU, sous 900 px ou si le visiteur refuse le mouvement, rien ne se charge : les images fixes de style.css restent.
// Le moteur est une copie du paquet npm shaders 5.2.0 (dist/js/bundle.js, licence MIT) dans vendor/ : aucune requête ne sort du site.
// Après un changement de réglage ici, refaire les images fixes avec les mêmes réglages : node outils/dots.cjs, node outils/dots-cartes.cjs
(async () => {
  if (!navigator.gpu || matchMedia('(max-width: 56.25rem), (prefers-reduced-motion: reduce)').matches) return;
  // le moteur (3,1 Mo, 0,9 Mo compressé) ne part qu'une fois la page chargée
  if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
  try {
    if (!await navigator.gpu.requestAdapter()) return;
    const { createShader } = await import('./vendor/shaders-5.2.0.js');
    // fond = couleur des creux entre les points (sans lui ils sont transparents et l'image fixe se voit à travers), papier = couleur là où la trame s'éteint
    const trame = (fond, papier, center, radius, frequency, stops) => [
      { type: 'SolidColor', props: { color: fond } },
      { type: 'Halftone', props: { frequency }, children: [
        { type: 'SolidColor', props: { color: papier } },
        { type: 'RadialGradient', props: { center, radius, colorSpace: 'oklab', stops: stops.map(([color, position]) => ({ color, position })) } },
        // le bruit fait bouger les points : plus lent ou plus pâle, le mouvement ne se voit plus (mesuré : 3 % des pixels par seconde à speed 0.15)
        { type: 'SimplexNoise', props: { colorA: '#ffffff', colorB: '#2b2b2b', scale: 1, speed: 0.8, blendMode: 'overlay', opacity: 0.9 } },
      ] },
    ];
    const carte = (stops) => trame('#000000', '#ffffff', { x: 0, y: 1 }, 0.8, 50, stops);
    const haut = trame('#000000', '#ffffff', { x: 1, y: 0 }, 0.9, 90, [['#1f44d6', 0], ['#2f7bf0', 0.3], ['#35b3ee', 0.5], ['#5fe0d0', 0.68], ['#d4f1ff', 0.86], ['#ffffff', 1]]);
    // loupe du haut : les points grossissent sous le curseur. Tant qu'il n'est pas venu sur la page, elle se tient hors du cadre
    haut[1] = { type: 'Bulge', props: { center: { type: 'mouse-position', smoothing: 0.2, momentum: 0.2 }, strength: 0.5, radius: 0.5, falloff: 0.8 }, children: [haut[1]] };
    // le bouton pause du défilé de logos arrête aussi les trames ; son onclick, posé dans la page, passe avant ces écouteurs.
    // En pause le moteur est détruit et sa dernière image reste : avec la loupe, pause() ne fige rien et la souris relancerait le dessin.
    const b = document.querySelector('.tools button');
    const still = () => b?.getAttribute('aria-pressed') === 'true';
    const mount = (c, components) => {
      let shader, starting;
      const sync = async () => {
        if (still()) { shader?.destroy(); shader = null; return; }
        if (shader || starting) return;
        // sans disableTelemetry, le moteur envoie pour 1 visite sur 20 des mesures de fluidité et le nom du site à shaders.com
        const s = await (starting = createShader(c, { components }, { disableTelemetry: true })); starting = null;
        if (still()) s.destroy(); else shader = s; // mis en pause pendant le démarrage
      };
      b?.addEventListener('click', () => sync().catch(() => {})); // échec à la reprise : l'image fixe reste
      return sync();
    };
    // l'une après l'autre, le haut d'abord ; hors de l'écran le moteur cesse de lui-même de dessiner
    for (const [sel, components] of [
      ['canvas.dots', haut],
      ['.ask', carte([['#35b3ee', 0], ['#5fe0d0', 0.38], ['#c8f58a', 0.66], ['#ffffff', 1]])],
      ['.cmp', carte([['#1f44d6', 0], ['#2f7bf0', 0.4], ['#d4f1ff', 0.78], ['#ffffff', 1]])],
      ['.pay', carte([['#2f7bf0', 0], ['#5fe0d0', 0.45], ['#c8f58a', 0.72], ['#ffffff', 1]])],
      ['.ai', carte([['#1f44d6', 0], ['#d4f1ff', 0.7], ['#ffffff', 1]])],
      // bloc sombre : creux et papier de la couleur du bloc (--dark)
      ['.dark', trame('#0f1a3a', '#0f1a3a', { x: 1, y: 1 }, 1.0, 64, [['#2f7bf0', 0], ['#1f44d6', 0.45], ['#0f1a3a', 1]])],
    ]) {
      let c = document.querySelector(sel);
      if (!c) continue;
      // cartes et bloc sombre : le canvas se pose sur l'image fixe du ::before, à la taille que style.css leur donne à tous les deux
      if (c.tagName !== 'CANVAS') { c = c.appendChild(document.createElement('canvas')); c.setAttribute('aria-hidden', 'true'); }
      await mount(c, components).catch(() => {}); // une trame en échec garde son image fixe, les autres partent
    }
  } catch { /* les images fixes restent */ }
})();
