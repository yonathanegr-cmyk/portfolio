// Visite venue de /pm/ (liens en #pm) : garder son retour, son CV et ses liens d'une page à l'autre.
if (location.hash === '#pm') {
  for (const a of document.links) {
    const h = a.getAttribute('href');
    if (h.startsWith('../../#') || h === '../../') a.href = '../../pm/' + h.slice(6);
    else if (h.endsWith('-CV.pdf')) a.href = '../../pm/Yonathan-Goldschmidt-CV-Product-Manager.pdf';
    else if (/^\.\.\/[a-z]+\/$/.test(h)) a.href = h + '#pm';
  }
  document.querySelectorAll('[data-pm]').forEach((e) => { e.hidden = false; });
}
