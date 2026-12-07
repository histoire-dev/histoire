/** Vanilla client script: view modes, overlay opacity, slider and status filter. */
export const REPORT_SCRIPT = `
document.querySelectorAll('[data-mode]').forEach(button=>{button.addEventListener('click',()=>{const article=button.closest('article');article.dataset.mode=button.dataset.mode;article.querySelectorAll('[data-mode]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)))})});
document.querySelectorAll('input[type=range]').forEach(input=>input.addEventListener('input',()=>input.closest('article').style.setProperty('--opacity',input.value/100)));
document.querySelectorAll('[data-filter]').forEach(button=>{button.addEventListener('click',()=>{const filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));document.querySelectorAll('article[data-group]').forEach(article=>{article.hidden=filter!=='all'&&article.dataset.group!==filter})})});
document.querySelectorAll('.split').forEach(split=>{
  const images=split.parentElement;
  const set=value=>{value=Math.min(100,Math.max(0,value));images.style.setProperty('--split',value+'%');split.setAttribute('aria-valuenow',Math.round(value))};
  const place=event=>{const rect=images.getBoundingClientRect();set((event.clientX-rect.left)/rect.width*100)};
  split.addEventListener('pointerdown',event=>{split.setPointerCapture(event.pointerId);place(event);event.preventDefault()});
  split.addEventListener('pointermove',event=>{if(split.hasPointerCapture(event.pointerId))place(event)});
  split.addEventListener('keydown',event=>{const value=Number(split.getAttribute('aria-valuenow'));const step=event.shiftKey?10:1;const next={ArrowLeft:value-step,ArrowRight:value+step,Home:0,End:100}[event.key];if(next!==undefined){event.preventDefault();set(next)}});
});
`
