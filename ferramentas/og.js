Promise.all([document.fonts.ready].concat(Array.from(document.images, function (i) { return i.decode(); }))).then(function () { document.body.setAttribute('data-pronto', '1'); });
