/* 应用外壳：离线缓存、安卓返回键 */
if (location.protocol.startsWith('http') && 'serviceWorker' in navigator && !navigator.userAgent.includes('BashiApp')) navigator.serviceWorker.register('sw.js').catch(() => { });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
/* 返回 true 表示游戏自己处理了；false 表示已在首页，可以退出 */
window.__back = () => {
  if (window.__chui && window.__chui.on) { window.__chui.back(); return true; } // 串个锤子
  if (window.__rps && window.__rps.on) { window.__rps.back(); return true; } // 猜拳
  if (window.__choose && window.__choose.on) { window.__choose.back(); return true; } // 莫纠结
  const d = document.getElementById('dlg'), play = document.getElementById('play');
  if (d.open) { d.dispatchEvent(new Event('cancel', { cancelable: true })); if (d.open) (d.querySelector('[data-a=giveup]') || d.querySelector('[data-a=home]') || d.querySelector('[data-m=home]'))?.click(); return true; }
  const mini = document.getElementById('mini'); // 小游戏
  if (!mini.hidden) { mini.querySelector('.pz').click(); return true; }
  if (!play.hidden) { document.getElementById('pause').click(); return true; }
  return false;
};
/* 画布上的大字也用标题字体，先装好 */
if (document.fonts) document.fonts.forEach(f => f.load().catch(() => { }));
/* 苹果手机用 Safari 打开、还没装到主屏幕时，提示怎么装 */
if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.userAgent.includes('BashiApp') && !navigator.standalone && !matchMedia('(display-mode:standalone)').matches) {
  const t = document.createElement('div'); t.id = 'addtip'; t.innerHTML = '<p><b>装到手机上</b>点 Safari 的“分享”按钮，再选“添加到主屏幕”。以后从桌面图标打开，没网也能玩。</p><button>知道了</button>';
  t.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:50;background:#fffaf0;color:#2b1410;border-radius:16px;padding:14px 16px;display:flex;gap:12px;align-items:center;font-size:15px;line-height:1.5;box-shadow:0 6px 0 #c98a1c';
  t.querySelector('p').style.margin = 0; t.querySelector('b').style.display = 'block'; t.querySelector('button').style.cssText = 'flex:none;min-height:44px;padding:0 14px;border-radius:12px;background:#c81f10;color:#fff;font-weight:700;border:0';
  t.querySelector('button').onclick = () => t.remove(); document.body.append(t); document.getElementById('home') && new MutationObserver((_, o) => { if (document.getElementById('home').hidden) { t.remove(); o.disconnect(); } }).observe(document.getElementById('home'), { attributes: true });
}
