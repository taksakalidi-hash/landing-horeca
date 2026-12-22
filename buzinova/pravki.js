/* В шаблоне нет сообщений через Instagram: ссылки «написать» без мессенджера ведут на контакты. Направляем их в директ. */
(function () {
  var direct = 'https://ig.me/m/' + SAJT.kontakty.instagram;
  function fix() {
    document.querySelectorAll('footer a[href="#kontakty"][target="_blank"]').forEach(function (a) { a.href = direct; });
    document.querySelectorAll('.dvi-days button:not([tabindex])').forEach(function (b) { b.tabIndex = -1; b.removeAttribute('aria-label'); });
  }
  new MutationObserver(fix).observe(document.getElementById('root'), { childList: true, subtree: true });
  fix();
})();
