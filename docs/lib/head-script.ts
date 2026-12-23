/**
 * Inline script for <head>: applies the saved theme and platform filter before
 * first paint, and marks pages shown in a preview frame. It lives outside the "use client" toggles so the server layout gets
 * the text itself, not a client reference.
 */
export const headScript = [
  `try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`,
  `try{var p=localStorage.getItem('platform');if(p==='mobile'||p==='web')document.documentElement.dataset.platform=p}catch(e){}`,
  `if(window.parent!==window)document.documentElement.dataset.embedded=""`,
].join(";");
