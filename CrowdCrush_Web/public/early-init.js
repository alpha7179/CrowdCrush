(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    var l = localStorage.getItem('lang');
    if (l !== 'ko' && l !== 'en')
      l = (navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
    d.lang = l;
  } catch (e) {}
})();
