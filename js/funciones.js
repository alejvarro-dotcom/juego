// Lista de avatares disponibles
const avatarImages = [
  'Gemini_Generated_Image_mj0b7xmj0b7xmj0b.png',
  'Gemini_Generated_Image_7zzrnb7zzrnb7zzr.png',
  'Gemini_Generated_Image_hg9e1uhg9e1uhg9e.png',
  'Gemini_Generated_Image_nnffasnnffasnnff.png',
  'Gemini_Generated_Image_ew19uzew19uzew19.png',
  'Gemini_Generated_Image_v0ts57v0ts57v0ts.png',
  'Gemini_Generated_Image_ra8xz4ra8xz4ra8x.png',
  'Gemini_Generated_Image_xk93plxk93plxk93.png',
  'Gemini_Generated_Image_a0r3eoa0r3eoa0r3.png',
  'Gemini_Generated_Image_don7zqdon7zqdon7.png',
  'Gemini_Generated_Image_junv18junv18junv.png',
  'Gemini_Generated_Image_tvqklltvqklltvqk.png',
  'Gemini_Generated_Image_f6ikqff6ikqff6ik.png',
  'Gemini_Generated_Image_lii0nklii0nklii0.png',
  'Gemini_Generated_Image_mdf7bomdf7bomdf7.png',
  'Gemini_Generated_Image_k0jmjok0jmjok0jm.png',
  'Gemini_Generated_Image_afp1s7afp1s7afp1.png',
  'Gemini_Generated_Image_5a79l95a79l95a79.png',
  'Gemini_Generated_Image_b2gvt1b2gvt1b2gv.png'
];

document.addEventListener("DOMContentLoaded", () => {
  console.log('[funciones.js] Cargado en', location.href);

  // ===== ROOM.HTML =====
  const formCrear = document.getElementById("form-crear");
  const formUnirse = document.getElementById("form-unirse");

  if (formCrear) {
    formCrear.addEventListener("submit", (e) => {
      e.preventDefault();
      let jm = parseInt(document.getElementById("numero-jugadores").value, 10) || 20;
      if (jm < 1) jm = 1;
      if (jm > 20) jm = 20;
      
      localStorage.setItem("rol", "creador");
      localStorage.setItem("nombreSala", document.getElementById("nombre-sala").value);
      localStorage.setItem("jugadoresMax", String(jm));
      console.log('[room] Crear sala ->', jm, 'jugadores');
      
      window.location.href = "alojamiento.html";
    });
  }

  if (formUnirse) {
    formUnirse.addEventListener("submit", (e) => {
      e.preventDefault();
      localStorage.setItem("rol", "jugador");
      localStorage.setItem("codigoSala", document.getElementById("codigo-sala").value);
      console.log('[room] Unirse a sala');
      
      window.location.href = "alojamiento.html";
    });
  }

  // ===== LOBBY.HTML =====
  const listaJugadores = document.getElementById("listaJugadores");
  if (listaJugadores) {
    const rol = localStorage.getItem("rol");
    const panelCreador = document.getElementById("panel-creador");
    const botonListo = document.getElementById("btnListo");
    const btnIniciar = document.getElementById("btnIniciar");

    const jugadores = [
      { nombre: "Alejandro", listo: true },
      { nombre: "Jesica", listo: false },
      { nombre: "Tú", listo: false }
    ];

    if (rol === "creador") {
      panelCreador.classList.remove("hidden");
      botonListo.classList.add("hidden");
    } else {
      panelCreador.classList.add("hidden");
      botonListo.classList.remove("hidden");
    }

    function actualizarJugadores() {
      listaJugadores.innerHTML = "";
      jugadores.forEach(jugador => {
        const estado = jugador.listo ? "✅ Listo" : "⏳ Esperando...";
        const color = jugador.listo ? "text-green-400" : "text-gray-400";
        listaJugadores.innerHTML += `
          <div class="flex justify-between bg-black/50 px-3 py-2 rounded">
            <span>${jugador.nombre}</span>
            <small class="${color}">${estado}</small>
          </div>`;
      });
    }
    actualizarJugadores();

    if (botonListo) {
      botonListo.addEventListener("click", () => {
        const jugador = jugadores.find(j => j.nombre === "Tú");
        if (jugador) jugador.listo = true;
        actualizarJugadores();
        botonListo.disabled = true;
        botonListo.innerText = "✔ Esperando a los demás...";
      });
    }

    if (btnIniciar) {
      btnIniciar.addEventListener("click", () => {
        const todosListos = jugadores.every(j => j.listo);
        if (todosListos) {
          alert("🎯 ¡Todos listos! Iniciando el bingo...");
          window.location.href = "jugar.html";
        } else {
          alert("⏳ Aún hay jugadores que no están listos.");
        }
      });
    }
  }

  // ===== ALOJAMIENTO.HTML =====
  const alojamientoRoot = document.getElementById("alojamiento-root");
  if (alojamientoRoot) {
    console.log('[alojamiento] Inicializando sala...');
    
    // Limpiar localStorage de jugadores para comenzar fresco
    // Si quieres persistencia, comenta esta línea
    localStorage.removeItem('jugadores');
    
    // Forzar jugadoresMax a 20 siempre
    const jugadoresMax = 20;
    localStorage.setItem('jugadoresMax', '20');
    
    const grid = document.getElementById("jugadoresGrid");
    const btnInvitar = document.getElementById("btn-invitar");
    const btnIniciarPartida = document.getElementById("btnIniciarPartida");
    const chatMessages = document.getElementById("chatMessages");
    const chatInput = document.getElementById("chatInput");
    const btnSendChat = document.getElementById("btnSendChat");
    const contadorJugadores = document.getElementById("contadorJugadores");
    const coopModeInfo = document.getElementById("coopModeInfo");

    if (coopModeInfo && window.GameData) {
      const coopModeId = localStorage.getItem('coopMode');
      const mode = window.GameData.COOP_MODES.find(m => m.id === coopModeId);
      coopModeInfo.textContent = mode ? `Modo: ${mode.title}` : 'Modo: Libre';
    }

    // Cargar estado actual desde localStorage o crear nuevo
    let jugadores = JSON.parse(localStorage.getItem('jugadores')) || [];
    if (jugadores.length === 0) {
      // Primeros jugadores iniciales (siempre 20 slots)
      jugadores = [
        { nombre: "Tú", avatar: avatarImages[0], listo: false }
      ];
    }

    // Rellenar hasta 20 jugadores
    while (jugadores.length < 20) {
      jugadores.push({ nombre: null, avatar: null, listo: false });
    }

    function guardarJugadores() {
      localStorage.setItem('jugadores', JSON.stringify(jugadores));
    }

    function renderPlayers() {
      grid.innerHTML = "";
      let reales = 0;

      jugadores.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = 'player-card';
        card.style.cursor = 'pointer';

        if (p.nombre) {
          reales++;
          // Jugador real - mostrar avatar imagen
          card.innerHTML = `
            <div style="position:relative;width:72px;height:72px;margin-bottom:8px">
              <img src="img/${p.avatar}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,0.06)" />
              <div style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:50%;opacity:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;font-size:20px;transition:opacity 0.3s" class="hover-edit">
                ✏️
              </div>
            </div>
            <div class="player-name" style="max-width:100%;overflow:hidden;text-overflow:ellipsis">${p.nombre}</div>
            <div class="player-status ${p.listo ? 'status-listo' : 'status-esperando'}">${p.listo ? 'Listo' : 'Esperando'}</div>
          `;

          // Hover muestra ícono de editar
          const hoverEdit = card.querySelector('.hover-edit');
          card.addEventListener('mouseenter', () => {
            hoverEdit.style.opacity = '1';
          });
          card.addEventListener('mouseleave', () => {
            hoverEdit.style.opacity = '0';
          });

          // Click abre editor
          card.addEventListener('click', () => {
            editarJugador(idx);
          });
        } else {
          // Slot vacío
          card.innerHTML = `
            <div class="avatar" style="font-size:32px">+</div>
            <div class="player-name">Disponible</div>
            <div class="player-status status-esperando">Invitable</div>
          `;
          card.addEventListener('click', () => {
            const emptyIndex = jugadores.findIndex(j => !j.nombre);
            if (emptyIndex !== -1) {
              jugadores[emptyIndex] = {
                nombre: 'Invitado' + (emptyIndex + 1),
                avatar: avatarImages[Math.floor(Math.random() * avatarImages.length)],
                listo: false
              };
              guardarJugadores();
              renderPlayers();
            }
          });
        }
        grid.appendChild(card);
      });

      // Actualizar contador
      if (contadorJugadores) {
        contadorJugadores.innerText = reales + '/' + 20;
      }
      console.log('[alojamiento] Renderizado: ' + reales + '/20');
    }

    function editarJugador(idx) {
      const jugador = jugadores[idx];
      if (!jugador.nombre) return;

      // Modal para editar
      const modal = document.createElement('div');
      modal.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(0,0,0,0.9);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto';

      let html = `
        <div style="background:#1a1a1a;border-radius:12px;padding:30px;max-width:700px;width:100%;max-height:90vh;overflow-y:auto">
          <div style="font-weight:700;color:#fff;font-size:18px;margin-bottom:20px">Editar Jugador</div>
          
          <div id="previewAvatar" style="text-align:center;margin-bottom:30px;display:none;padding:20px;background:rgba(0,0,0,0.5);border-radius:12px">
            <div style="font-weight:700;color:#e9f27a;margin-bottom:12px;font-size:16px">Vista previa:</div>
            <img id="imgPreview" style="width:280px;height:280px;border-radius:50%;object-fit:cover;border:4px solid #00ff4c;box-shadow:0 0 30px rgba(0,255,76,0.8);margin:0 auto;display:block" />
          </div>
          
          <div style="margin-bottom:20px">
            <label style="display:block;color:#e9f27a;font-weight:700;margin-bottom:12px">Avatar (click para cambiar):</label>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
      `;

      avatarImages.forEach(img => {
        const isSelected = jugador.avatar === img;
        html += `
          <div style="cursor:pointer;border-radius:8px;overflow:hidden;border:3px solid ${isSelected ? '#00ff4c' : 'transparent'};transition:all 0.3s;opacity:${isSelected ? '1' : '0.7'};hover:opacity:1" 
               data-avatar="${img}">
            <img src="img/${img}" style="width:100%;height:100%;object-fit:cover;aspect-ratio:1;min-height:120px" />
          </div>
        `;
      });

      html += `
            </div>
          </div>

          <div style="margin-bottom:20px">
            <label style="display:block;color:#e9f27a;font-weight:700;margin-bottom:8px">Nombre:</label>
            <input type="text" id="inputNombreEdit" value="${jugador.nombre}" style="width:100%;padding:10px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);background:rgba(0,0,0,0.45);color:#fff;font-size:16px" />
          </div>

          <div style="display:flex;gap:10px">
            <button id="btnGuardarEdit" style="flex:1;padding:10px;border-radius:6px;background:#00ff4c;color:#000;border:none;font-weight:700;cursor:pointer">Guardar</button>
            <button id="btnCancelarEdit" style="flex:1;padding:10px;border-radius:6px;background:#ff6b6b;color:#fff;border:none;font-weight:700;cursor:pointer">Cancelar</button>
          </div>
        </div>
      `;

      modal.innerHTML = html;
      document.body.appendChild(modal);

      let avatarSeleccionado = jugador.avatar;

      // Seleccionar avatar
      modal.querySelectorAll('[data-avatar]').forEach(el => {
        el.addEventListener('click', () => {
          avatarSeleccionado = el.getAttribute('data-avatar');
          
          // Mostrar preview
          const preview = modal.querySelector('#previewAvatar');
          const imgPreview = modal.querySelector('#imgPreview');
          preview.style.display = 'block';
          imgPreview.src = 'img/' + avatarSeleccionado;
          
          // Actualizar bordes
          modal.querySelectorAll('[data-avatar]').forEach(e => {
            e.style.borderColor = e === el ? '#00ff4c' : 'transparent';
            e.style.opacity = e === el ? '1' : '0.7';
          });
        });
      });

      // Guardar
      modal.querySelector('#btnGuardarEdit').addEventListener('click', () => {
        const nuevoNombre = modal.querySelector('#inputNombreEdit').value.trim();
        if (nuevoNombre) {
          jugadores[idx].nombre = nuevoNombre;
          jugadores[idx].avatar = avatarSeleccionado;
          guardarJugadores();
          renderPlayers();
        }
        modal.remove();
      });

      // Cancelar
      modal.querySelector('#btnCancelarEdit').addEventListener('click', () => {
        modal.remove();
      });

      // Cerrar al hacer click fuera
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
      });
    }

    // Iniciar partida
    if (btnIniciarPartida) {
      btnIniciarPartida.addEventListener('click', () => {
        const reales = jugadores.filter(j => j.nombre).length;
        if (reales < 1) {
          alert('Necesitas al menos 1 jugador');
          return;
        }
        alert('Iniciando con ' + reales + ' jugadores...');
        window.location.href = 'jugar.html';
      });
    }

    // Invitar (agrega jugador en primer hueco)
    if (btnInvitar) {
      btnInvitar.addEventListener('click', () => {
        const idx = jugadores.findIndex(j => !j.nombre);
        if (idx === -1) {
          alert('Sala llena');
          return;
        }
        jugadores[idx] = {
          nombre: 'Invitado' + (idx + 1),
          avatar: avatarImages[Math.floor(Math.random() * avatarImages.length)],
          listo: false
        };
        guardarJugadores();
        renderPlayers();
      });
    }

    // Chat
    if (btnSendChat && chatInput) {
      btnSendChat.addEventListener('click', () => {
        const txt = chatInput.value.trim();
        if (!txt) return;
        const msg = document.createElement('div');
        msg.className = 'msg';
        msg.textContent = 'Tú: ' + txt;
        chatMessages.appendChild(msg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        chatInput.value = '';
      });

      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') btnSendChat.click();
      });
    }

    // Renderizar inicial
    renderPlayers();
  }
});


