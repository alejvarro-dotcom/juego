document.addEventListener('DOMContentLoaded', () => {
  const cartonElement = document.getElementById('carton');
  const currentNumberDisplay = document.getElementById('currentNumber');
  const btnBingo = document.getElementById('btnBingo');
  const btnLimpiar = document.getElementById('btnLimpiar');
  const resultModal = document.getElementById('resultModal');

  let availableNumbers = Array.from({ length: 75 }, (_, i) => i + 1);
  let gameInterval;
  let cartonNumbers = [];
  let numerosLlamados = new Set();
  let numbersCalled = 0;
  let modoJuego = 'linea'; // 'linea', 'full', 'esquinas'

  // Cargar configuración desde localStorage
  const bingoConfig = JSON.parse(localStorage.getItem('bingoConfig')) || { modo: 'linea', skin: 'fire' };
  modoJuego = bingoConfig.modo || 'linea';
  const coopModeActive = localStorage.getItem('coopMode');
  const coopInterval = coopModeActive ? (parseInt(localStorage.getItem('coopInterval'), 10) || 3000) : 3000;
  const coopLinesRequired = coopModeActive ? (parseInt(localStorage.getItem('coopLinesRequired'), 10) || 1) : 1;
  const campaignLevelActive = localStorage.getItem('campaignLevelActive');
  const campaignRequirements = JSON.parse(localStorage.getItem('campaignRequirements') || '{}');

  // Aplicar skin al video de fondo del cartón
  const cartonVideo = document.querySelector('.carton-box video');
  if (cartonVideo) {
    let skinPath = 'img/fire.mp4'; // Default
    
    if (window.GameData && window.GameData.SKINS) {
      const selectedSkin = window.GameData.SKINS.find(s => s.id === bingoConfig.skin);
      if (selectedSkin && selectedSkin.video) {
        skinPath = selectedSkin.video;
      }
    }
    
    cartonVideo.src = skinPath;
    cartonVideo.load();
  }

  function generateUniqueRandomNumbers(min, max, count) {
    const numbers = new Set();
    while(numbers.size < count){
      numbers.add(Math.floor(Math.random()*(max-min+1))+min);
    }
    return Array.from(numbers).sort((a,b)=>a-b);
  }

  // --- Toggle de marcado ---
  function toggleMarked(cell){
    const span = cell.querySelector('span');
    if(span.textContent !== 'FREE'){
        cell.classList.toggle('bg-green-500');
        cell.classList.toggle('text-white');
        verificarVictoria();
    }
  }

  function clearCard(){
    const cells = cartonElement.querySelectorAll('.cell');
    cells.forEach(cell=>{
      cell.classList.remove('bg-green-500','text-white');
      const span = cell.querySelector('span');
      if(span.textContent==='FREE') cell.classList.add('bg-green-500','text-white');
    });
    verificarVictoria();
  }

  // --- Verificar victoria según el modo ---
  function verificarVictoria() {
    const cells = cartonElement.querySelectorAll('.cell');
    const marcados = Array.from(cells).filter(cell => 
      cell.classList.contains('bg-green-500')
    );

    const lineasCompletas = contarLineas(Array.from(cells));
    let gano = false;

    switch(modoJuego) {
      case 'linea': {
        const required = Math.max(
          coopLinesRequired || 1,
          campaignLevelActive ? (campaignRequirements.linesRequired || 1) : 1
        );
        gano = lineasCompletas >= required;
        break;
      }
      case 'full':
        gano = marcados.length === 25; // Todas las celdas marcadas
        break;
      case 'esquinas': {
        const esquinas = [0, 4, 20, 24];
        gano = esquinas.every(idx => cells[idx].classList.contains('bg-green-500'));
        break;
      }
      default:
        gano = lineasCompletas >= 1;
    }

    return { win: gano, lines: lineasCompletas, marked: marcados.length };
  }

  function contarLineas(cells) {
    let contador = 0;

    // Horizontales
    for(let row = 0; row < 5; row++) {
      let completa = true;
      for(let col = 0; col < 5; col++) {
        const idx = row * 5 + col;
        if(!cells[idx].classList.contains('bg-green-500')) {
          completa = false;
          break;
        }
      }
      if(completa) contador++;
    }

    // Verticales
    for(let col = 0; col < 5; col++) {
      let completa = true;
      for(let row = 0; row < 5; row++) {
        const idx = row * 5 + col;
        if(!cells[idx].classList.contains('bg-green-500')) {
          completa = false;
          break;
        }
      }
      if(completa) contador++;
    }

    // Diagonales
    let diagonalPrincipal = true;
    for(let i = 0; i < 5; i++) {
      const idx = i * 5 + i;
      if(!cells[idx].classList.contains('bg-green-500')) {
        diagonalPrincipal = false;
        break;
      }
    }
    if(diagonalPrincipal) contador++;

    let diagonalSecundaria = true;
    for(let i = 0; i < 5; i++) {
      const idx = i * 5 + (4 - i);
      if(!cells[idx].classList.contains('bg-green-500')) {
        diagonalSecundaria = false;
        break;
      }
    }
    if(diagonalSecundaria) contador++;

    return contador;
  }

  // --- Generar cartón ---
  function generateBingoCard(){
    cartonElement.innerHTML = '';
    cartonNumbers = [];
    const card = [];
    const ranges = [
      {min:1,max:15},{min:16,max:30},{min:31,max:45},
      {min:46,max:60},{min:61,max:75}
    ];

    for(let col=0; col<5; col++){
      card[col]=generateUniqueRandomNumbers(ranges[col].min,ranges[col].max,5);
    }

    for(let row=0; row<5; row++){
      for(let col=0; col<5; col++){
        const cell = document.createElement('div');
        cell.className = 'cell relative flex justify-center items-center aspect-square border border-gray-300 rounded cursor-pointer overflow-hidden bg-gray-800';

        const numero = card[col][row];
        cartonNumbers.push(numero);

        // Número
        const span = document.createElement('span');
        span.className = 'font-bold text-white drop-shadow-md text-base md:text-lg relative z-10';
        
        if(row===2 && col===2){
          span.textContent='FREE';
          cell.classList.add('bg-green-500','text-white');
        } else {
          span.textContent = numero;
        }

        cell.appendChild(span);
        cell.addEventListener('click',()=>toggleMarked(cell));
        cartonElement.appendChild(cell);
      }
    }
  }

  function startCallingNumbers(){
    if(gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(callNextNumber, coopInterval);
  }

  function callNextNumber(){
    if(availableNumbers.length===0){
      clearInterval(gameInterval);
      currentNumberDisplay.textContent='FIN';
      return;
    }
    const index = Math.floor(Math.random()*availableNumbers.length);
    const number = availableNumbers.splice(index,1)[0];
    numerosLlamados.add(number);
    numbersCalled += 1;
    currentNumberDisplay.textContent = number;
    
    // Marcar automáticamente si el número está en el cartón
    const cells = cartonElement.querySelectorAll('.cell');
    cells.forEach((cell, idx) => {
      const span = cell.querySelector('span');
      const num = parseInt(span.textContent);
      if(num === number && !cell.classList.contains('bg-green-500')) {
        cell.classList.add('bg-green-500', 'text-white');
        verificarVictoria();
      }
    });
  }

  btnLimpiar.addEventListener('click', clearCard);
  
  btnBingo.addEventListener('click', () => {
    const resultado = verificarVictoria();
    if(resultado.win) {
      if(campaignLevelActive) {
        if(campaignRequirements.maxCalls && numbersCalled > campaignRequirements.maxCalls) {
          alert('Superaste el límite de bolas para este nivel de campaña.');
          return;
        }
        if(campaignRequirements.linesRequired && resultado.lines < campaignRequirements.linesRequired) {
          alert(`Necesitas ${campaignRequirements.linesRequired} líneas para superar este nivel.`);
          return;
        }
        if(window.GameData && typeof window.GameData.completeCampaignLevel === 'function') {
          window.GameData.completeCampaignLevel(campaignLevelActive);
        }
        localStorage.removeItem('campaignRequirements');
      }

      // Actualizar estadísticas
      const nombreUsuario = localStorage.getItem('usuarioActual') || 'Jugador';
      if(typeof actualizarEstadisticasUsuario === 'function') {
        actualizarEstadisticasUsuario(nombreUsuario, true);
      }
      resultModal.classList.remove('hidden');
    } else {
      alert('Aún no has completado el objetivo. ¡Sigue jugando!');
    }
  });

  generateBingoCard();
  startCallingNumbers();
});
