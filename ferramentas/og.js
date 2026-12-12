document.fonts.ready.then(function () {
  var c = document.getElementById('c'), ctx = c.getContext('2d');
  ctx.translate(70, 0); window.NMArte.concha(ctx, 1200, 630, 12, { b: 0.17, mx: 0, my: 0 });
  document.body.setAttribute('data-pronto', '1');
});
