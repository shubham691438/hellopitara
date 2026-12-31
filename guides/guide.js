// Copy buttons beside each message.
document.addEventListener('click', async e => {
  const b = e.target.closest('.copy'); if (!b) return; const p = b.previousElementSibling;
  try { await navigator.clipboard.writeText(p.textContent); b.textContent = 'Copied'; window.count?.('guide_copy', { page: location.pathname }); }
  catch { getSelection().selectAllChildren(p); b.textContent = 'Selected'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 1800);
});
