(() => {
  const platform = navigator.userAgentData?.platform || navigator.platform || '';
  if (!/^win/i.test(platform)) return;

  const language = document.documentElement.dataset.language;
  const primary = document.querySelector('[data-platform-download]');
  const recommendation = document.querySelector('#windows-recommendation');
  if (!primary || !recommendation) return;

  function recommend(architecture, detected) {
    const target = document.querySelector(`#download-windows-${architecture}`);
    if (!target) return;
    primary.removeAttribute('data-app-store');
    primary.href = target.href;
    primary.querySelector('[data-platform-label="zh"]').textContent = `下载 Windows ${architecture.toUpperCase()} 预览版`;
    primary.querySelector('[data-platform-label="en"]').textContent = `Download Windows ${architecture.toUpperCase()} preview`;
    document.querySelector('[data-platform-note="zh"]').textContent = 'Windows 11 · 免费预览 · 解压后运行 EXE';
    document.querySelector('[data-platform-note="en"]').textContent = 'Windows 11 · Free preview · Unzip and run the EXE';
    if (detected) {
      recommendation.textContent = language === 'zh'
        ? `根据浏览器提供的信息，建议选择 ${architecture.toUpperCase()}。也可手动选择下方文件。`
        : `Your browser suggests ${architecture.toUpperCase()}. You can also choose a file below.`;
    } else {
      recommendation.textContent = language === 'zh'
        ? '已识别 Windows。x64 适用于 Intel / AMD；ARM 电脑请选择 ARM64。'
        : 'Windows detected. Choose x64 for Intel / AMD, or ARM64 for ARM computers.';
    }
  }

  // User-agent strings can hide ARM hardware; always keep both links available.
  recommend('x64', false);
  if (navigator.userAgentData?.getHighEntropyValues) {
    navigator.userAgentData.getHighEntropyValues(['architecture', 'bitness']).then(info => {
      if (info.architecture === 'arm' && info.bitness === '64') recommend('arm64', true);
      if (info.architecture === 'x86' && info.bitness === '64') recommend('x64', true);
    }).catch(() => {
      // Some browsers withhold architecture. The manual choices remain usable.
    });
  }
})();
