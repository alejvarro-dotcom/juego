// Al inicio de tu JS
let bingoConfig = localStorage.getItem('bingoConfig');
bingoConfig = bingoConfig ? JSON.parse(bingoConfig) : { modo:'linea', skin:'fire' };

// Aplicar skin
const cartonVideo = document.getElementById('cartonVideo');
const skins = {
  fire: 'img/fire.mp4',
  neon: 'img/neon.mp4',
  galaxy: 'img/galaxy.mp4'
};
cartonVideo.src = skins[bingoConfig.skin];
cartonVideo.play();

// Aplicar modo de juego
const modoBingoSelect = document.getElementById('modoBingo');
modoBingoSelect.value = bingoConfig.modo;
