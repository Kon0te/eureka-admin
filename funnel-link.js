(() => {
  'use strict';
  const onAcquisition = () => /^#\/marketing\/(overview|acquisition)\/?(?:\?|$)/.test(location.hash)
    && new URLSearchParams(location.hash.split('?')[1]).get('details') !== '1';
  const graphical = onAcquisition();
  const reconcile = () => { if (graphical !== onAcquisition()) location.reload(); };
  window.addEventListener('hashchange', reconcile);
  window.addEventListener('popstate', reconcile);
  window.navigation?.addEventListener('currententrychange', reconcile);
  // Older Safari can receive a Flutter pushState without a hashchange.
  setInterval(reconcile, 350);
  function script(src) {
    return new Promise((resolve, reject) => {
      const node = document.createElement('script');
      node.src = src; node.onload = resolve; node.onerror = reject;
      document.body.append(node);
    });
  }
  if (!graphical) {
    script('/flutter_bootstrap.js?v=local-canvaskit-1');
    return;
  }
  async function mount() {
    const response = await fetch('/funnel/index.html?v=acquisition-route-1');
    if (!response.ok) throw Error();
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    const main = source.querySelector('main');
    if (!main) throw Error();
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = '/funnel/funnel.css';
    document.head.append(css);
    const viewport=document.createElement('meta');
    viewport.name='viewport';viewport.content='width=device-width,initial-scale=1';
    document.head.append(viewport);
    document.title='Acquisition · Eurêka Admin';
    const nav = main.querySelector('nav');
    const links = [['Portail admin','/#/admin'],['Moments','/#/admin/moments'],['Acquisition','/#/marketing/overview'],['Services','/#/admin/capacity']];
    nav.replaceChildren();
    for(const [text,href] of links){const a=document.createElement('a');a.href=href;a.textContent=text;if(text==='Acquisition')a.setAttribute('aria-current','page');nav.append(a);}
    const detail=document.createElement('a');
    detail.href='/#/marketing/overview?details=1';detail.textContent='Cockpit complet et parcours récents →';
    main.querySelector('#references').after(detail);
    document.body.append(source.getElementById('reader-host'),main);
    await script('/funnel/view.js');
    await script('/funnel/bridge.js?v=canonical-1');
  }
  mount().catch(() => {
    const link=document.createElement('a');link.href='/#/marketing/overview?details=1';
    link.textContent='Ouvrir le cockpit complet';link.style.color='white';document.body.append(link);
  });
})();
