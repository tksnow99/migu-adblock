(function () {
  var el = document.getElementById('state');
  if (!chrome.declarativeNetRequest) {
    el.textContent = '当前浏览器不支持 declarativeNetRequest';
    el.className = 'bad';
    return;
  }
  chrome.declarativeNetRequest.getEnabledRulesets(function (sets) {
    if (sets && sets.indexOf('migu_ads') >= 0) {
      el.textContent = '规则集 migu_ads 已启用';
      el.className = 'ok';
    } else {
      el.textContent = '规则集 migu_ads 未启用';
      el.className = 'bad';
    }
  });
})();
