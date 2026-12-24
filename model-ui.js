/* Synchronize accessible toggle state with the incumbent model controls. */
(() => {
  const toggles = () => document.querySelectorAll('[data-model],[data-view],#views button,#steps button,article nav button,#rotate,#spin,#play');
  const sync = () => toggles().forEach(b => {
    const pressed = b.id==='play' ? /Szünet/.test(b.textContent) : b.classList.contains('active') || b.classList.contains('on');
    if(b.getAttribute('aria-pressed')!==String(pressed)) b.setAttribute('aria-pressed',String(pressed));
  });
  sync();
  const observer=new MutationObserver(sync);toggles().forEach(b=>observer.observe(b,{attributes:true,attributeFilter:['class'],childList:b.id==='play'}));
})();
