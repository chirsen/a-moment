(() => {
  const pageURL = new URL(window.location.href);
  const requestedLanguage = pageURL.searchParams.get('lang');
  const documentLanguage = pageURL.hash.slice(1);
  const browserLanguage = navigator.languages?.[0] || navigator.language || 'en';
  const supportsRequest = ['zh', 'en'].includes(requestedLanguage);
  const supportsAnchor = ['zh', 'en'].includes(documentLanguage);
  const preferredLanguage = supportsRequest ? requestedLanguage : browserLanguage;
  let language = preferredLanguage.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  if (supportsAnchor) language = documentLanguage;
  const fixedLanguage = document.documentElement.dataset.pageLanguage;
  if (fixedLanguage) language = fixedLanguage;

  document.documentElement.dataset.language = language;
  document.documentElement.lang = language === 'zh' ? 'zh-Hans' : language;
  const localizedTitle = document.querySelector(`meta[name="title-${language}"]`);
  if (localizedTitle) document.title = localizedTitle.content;

  document.addEventListener('DOMContentLoaded', () => {
    const storePicker = document.querySelector('#store-region');
    if (!storePicker) return;
    const supportedRegions = [...storePicker.options].map(option => option.value);
    const requestedRegion = pageURL.searchParams.get('store');
    let browserRegion = 'us';
    try {
      // This suggests a storefront; visitors can choose their account's region.
      browserRegion = new Intl.Locale(browserLanguage).maximize().region.toLowerCase();
    } catch {
      // Keep the US storefront when the browser supplies an invalid locale.
    }
    const defaultRegion = supportedRegions.includes(browserRegion) ? browserRegion : 'us';
    let storeRegion = supportedRegions.includes(requestedRegion) ? requestedRegion : defaultRegion;
    storePicker.value = storeRegion;

    for (const link of document.querySelectorAll('a[href]')) {
      const url = new URL(link.href);
      const isWebsiteLink = url.origin === pageURL.origin && url.pathname.startsWith(new URL('.', pageURL).pathname);
      if (!isWebsiteLink) continue;

      const selectedLanguage = link.dataset.language;
      const isStaticLanguageLink = link.hasAttribute('data-locale-link');
      if (isStaticLanguageLink) {
        if (selectedLanguage === language) link.setAttribute('aria-current', 'page');
        continue;
      }
      const anchorLanguage = url.hash.slice(1);
      const hasLanguageAnchor = ['zh', 'en'].includes(anchorLanguage);
      const isLocalAnchor = link.getAttribute('href').startsWith('#') && !hasLanguageAnchor;
      if (isLocalAnchor) continue;
      let linkLanguage = language === 'zh' ? 'zh' : 'en';
      if (hasLanguageAnchor) linkLanguage = anchorLanguage;
      if (selectedLanguage) {
        linkLanguage = selectedLanguage;
        if (supportsAnchor) url.hash = selectedLanguage;
        if (selectedLanguage === language) link.setAttribute('aria-current', 'true');
      }
      url.searchParams.set('lang', linkLanguage);
      link.href = url.href;
    }

    function updateStoreLinks() {
      const storeAvailable = storePicker.selectedOptions[0].dataset.available !== 'false';
      for (const notice of document.querySelectorAll('[data-store-unavailable]')) {
        notice.hidden = storeAvailable;
      }
      for (const link of document.querySelectorAll('[data-app-store]')) {
        const url = new URL(link.dataset.storeUrl || link.href);
        url.pathname = `/${storeRegion}/app/id6830665862`;
        url.searchParams.set('mt', '12');
        link.dataset.storeUrl = url.href;
        if (storeAvailable) {
          link.href = url.href;
          link.removeAttribute('aria-disabled');
        } else {
          link.removeAttribute('href');
          link.setAttribute('aria-disabled', 'true');
        }
      }
      for (const link of document.querySelectorAll('a[href]')) {
        const url = new URL(link.href);
        if (link.hasAttribute('data-app-store')) continue;
        const isWebsiteLink = url.origin === pageURL.origin && url.pathname.startsWith(new URL('.', pageURL).pathname);
        const preservesRegion = url.searchParams.has('lang') || link.hasAttribute('data-locale-link');
        if (isWebsiteLink && preservesRegion) {
          url.searchParams.set('store', storeRegion);
          link.href = url.href;
        }
      }
    }

    storePicker.addEventListener('change', () => {
      storeRegion = storePicker.value;
      pageURL.searchParams.set('store', storeRegion);
      window.history.replaceState(null, '', pageURL);
      updateStoreLinks();
    });
    updateStoreLinks();
  });
})();
