// Sistema de Ranking para Bingo Universe
document.addEventListener('DOMContentLoaded', () => {
  const rankingList = document.getElementById('rankingList');
  const totalUsersEl = document.getElementById('totalUsers');
  const btnResetRanking = document.getElementById('btnResetRanking');
  const emptyMsg = document.getElementById('emptyMsg');

  // Cargar usuarios desde localStorage
  function cargarUsuarios() {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    return usuarios.sort((a, b) => {
      // Ordenar por puntos (descendente), luego por victorias, luego por nivel
      if (b.puntos !== a.puntos) return b.puntos - a.puntos;
      if (b.victorias !== a.victorias) return b.victorias - a.victorias;
      return b.nivel - a.nivel;
    });
  }

  // Renderizar ranking
  function renderizarRanking() {
    const usuarios = cargarUsuarios();
    
    if (totalUsersEl) {
      totalUsersEl.textContent = usuarios.length;
    }

    if (usuarios.length === 0) {
      if (emptyMsg) emptyMsg.classList.remove('hidden');
      if (rankingList) rankingList.innerHTML = '';
      return;
    }

    if (emptyMsg) emptyMsg.classList.add('hidden');
    if (!rankingList) return;

    rankingList.innerHTML = '';

    usuarios.forEach((usuario, index) => {
      const posicion = index + 1;
      const medalla = posicion === 1 ? '🥇' : posicion === 2 ? '🥈' : posicion === 3 ? '🥉' : `${posicion}.`;

      const card = document.createElement('div');
      card.className = 'ranking-card';
      
      card.innerHTML = `
        <div class="ranking-left">
          <div class="avatar" style="background: linear-gradient(135deg, ${getColorByPosicion(posicion)}, #1f2937);">
            ${medalla}
          </div>
          <div class="user-meta">
            <div class="username">${usuario.nombre || usuario.username || 'Jugador'}</div>
            <div class="sub">Nivel ${usuario.nivel || 1} • ${usuario.partidas || 0} partidas</div>
          </div>
        </div>
        <div class="ranking-right">
          <div class="stat">
            <div class="num">${usuario.puntos || 0}</div>
            <div class="label">Puntos</div>
          </div>
          <div class="stat">
            <div class="num">${usuario.victorias || 0}</div>
            <div class="label">Victorias</div>
          </div>
        </div>
      `;

      rankingList.appendChild(card);
    });
  }

  function getColorByPosicion(pos) {
    if (pos === 1) return '#fbbf24';
    if (pos === 2) return '#9ca3af';
    if (pos === 3) return '#f97316';
    return '#2b6cb0';
  }

  // Reset ranking (solo para desarrollo)
  if (btnResetRanking) {
    btnResetRanking.addEventListener('click', () => {
      if (confirm('¿Estás seguro de resetear el ranking? Esto eliminará todos los datos de usuarios.')) {
        localStorage.removeItem('usuarios');
        renderizarRanking();
        alert('Ranking reseteado');
      }
    });
  }

  // Inicializar
  renderizarRanking();
});

// Función para actualizar estadísticas de usuario después de una victoria
function actualizarEstadisticasUsuario(nombreUsuario, gano = false) {
  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
  let usuario = usuarios.find(u => (u.nombre === nombreUsuario || u.username === nombreUsuario));
  
  if (!usuario) {
    usuario = {
      nombre: nombreUsuario,
      username: nombreUsuario,
      puntos: 0,
      victorias: 0,
      partidas: 0,
      nivel: 1
    };
    usuarios.push(usuario);
  }

  usuario.partidas = (usuario.partidas || 0) + 1;
  
  if (gano) {
    usuario.victorias = (usuario.victorias || 0) + 1;
    usuario.puntos = (usuario.puntos || 0) + 100; // 100 puntos por victoria
  } else {
    usuario.puntos = (usuario.puntos || 0) + 10; // 10 puntos por participar
  }

  // Calcular nivel basado en puntos (cada 500 puntos = 1 nivel)
  usuario.nivel = Math.floor((usuario.puntos || 0) / 500) + 1;

  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  return usuario;
}

