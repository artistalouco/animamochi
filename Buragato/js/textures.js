(function (global) {
  const Buragato = (global.Buragato = global.Buragato || {});

  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Textura procedural com dither mínimo (quase chapada, visual mais limpo)
  function makeLightDitherTexture(hexA, hexB, threshold = 2, repeatX = 6, repeatY = 12) {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;

    const ctx = canvas.getContext('2d');
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        ctx.fillStyle = BAYER_4X4[y][x] < threshold ? hexB : hexA;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    return texture;
  }

  // Textura listrada chapada para o toldo da loja
  function makeStripeTexture(hexA, hexB, repeatX = 5) {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 1;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = hexA;
    ctx.fillRect(0, 0, 1, 1);
    ctx.fillStyle = hexB;
    ctx.fillRect(1, 0, 1, 1);

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(repeatX, 1);
    return texture;
  }

  Buragato.textures = {
    makeLightDitherTexture,
    makeStripeTexture
  };
})(window);
