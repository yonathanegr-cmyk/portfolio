// Trame de points du haut des deux accueils, animée : réglage du shader 4761920 de l'application Shaders.
// Sans WebGPU, sous 900 px ou si le visiteur refuse le mouvement, rien ne se charge : l'image fixe de style.css reste.
// Le moteur est une copie du paquet npm shaders 5.2.0 (dist/js/bundle.js, licence MIT) dans vendor/ : aucune requête ne sort du site.
// Après un changement de réglage ici, refaire l'image fixe : node outils/dots.cjs
(async () => {
  const c = document.querySelector('canvas.dots');
  if (!c || !navigator.gpu || matchMedia('(max-width: 56.25rem), (prefers-reduced-motion: reduce)').matches) return;
  // le moteur (3,1 Mo, 0,9 Mo compressé) ne part qu'une fois la page chargée
  if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
  try {
    if (!await navigator.gpu.requestAdapter()) return;
    const { createShader } = await import('./vendor/shaders-5.2.0.js');
    await createShader(c, { components: [
      // fond noir sous les points : sans lui les creux sont transparents et l'image fixe se voit à travers
      { type: 'SolidColor', props: { color: '#000000' } },
      { type: 'Halftone', props: { frequency: 90 }, children: [
        { type: 'SolidColor', props: { color: '#ffffff' } },
        { type: 'RadialGradient', props: { center: { x: 1, y: 0 }, radius: 0.9, colorSpace: 'oklab', stops: [
          { color: '#1f44d6', position: 0 }, { color: '#2f7bf0', position: 0.3 }, { color: '#35b3ee', position: 0.5 },
          { color: '#5fe0d0', position: 0.68 }, { color: '#d4f1ff', position: 0.86 }, { color: '#ffffff', position: 1 }] } },
        { type: 'SimplexNoise', props: { colorA: '#ffffff', colorB: '#6b6b6b', scale: 0.6, speed: 0.15, blendMode: 'overlay', opacity: 0.7 } },
      ] },
    // sans disableTelemetry, le moteur envoie pour 1 visite sur 20 des mesures de fluidité et le nom du site à shaders.com
    ] }, { disableTelemetry: true });
  } catch { /* l'image fixe reste */ }
})();
