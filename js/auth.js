// Sistema de autenticación con localStorage
document.addEventListener('DOMContentLoaded', () => {
  // ===== REGISTRO =====
  const registroForm = document.getElementById('registroForm');
  if (registroForm) {
    registroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const fullname = document.getElementById('fullname').value.trim();
      const username = document.getElementById('username').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirm_password').value;
      const dob = document.getElementById('dob').value;
      const gender = document.getElementById('gender').value;
      const terms = document.getElementById('terms').checked;

      const errorMsg = document.getElementById('errorMsg');
      const successMsg = document.getElementById('successMsg');

      // Ocultar mensajes anteriores
      if(errorMsg) errorMsg.classList.add('hidden');
      if(successMsg) successMsg.classList.add('hidden');

      // Validaciones
      if (!terms) {
        mostrarError('Debes aceptar los términos y condiciones');
        return;
      }

      if (password.length < 6) {
        mostrarError('La contraseña debe tener al menos 6 caracteres');
        return;
      }

      if (password !== confirmPassword) {
        mostrarError('Las contraseñas no coinciden');
        return;
      }

      // Verificar si el usuario ya existe
      const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
      const existeUsuario = usuarios.find(u => u.username === username || u.email === email);
      
      if (existeUsuario) {
        mostrarError('El usuario o email ya está registrado');
        return;
      }

      // Crear nuevo usuario
      const nuevoUsuario = {
        nombre: fullname,
        username: username,
        email: email,
        password: password, // En producción, esto debería estar hasheado
        fechaNacimiento: dob,
        genero: gender,
        puntos: 0,
        victorias: 0,
        partidas: 0,
        nivel: 1,
        skins: ['fire'],
        campaignProgress: {},
        coopStats: { matches: 0, favoriteMode: null },
        fechaRegistro: new Date().toISOString()
      };

      usuarios.push(nuevoUsuario);
      localStorage.setItem('usuarios', JSON.stringify(usuarios));

      // Guardar usuario actual
      localStorage.setItem('usuarioActual', username);
      localStorage.setItem('usuarioActualNombre', fullname);

      if(successMsg) {
        successMsg.textContent = '¡Registro exitoso! Redirigiendo...';
        successMsg.classList.remove('hidden');
      }

      setTimeout(() => {
        window.location.href = 'home.html';
      }, 1500);
    });
  }

  // ===== LOGIN =====
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const username = document.getElementById('username').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      const errorMsg = document.getElementById('errorMsg');

      if(errorMsg) errorMsg.classList.add('hidden');

      // Buscar usuario
      const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
      const usuario = usuarios.find(u => 
        (u.username === username || u.email === email) && u.password === password
      );

      if (!usuario) {
        mostrarError('Usuario o contraseña incorrectos');
        return;
      }

      if (window.GameData && window.GameData.ensureUserDefaults) {
        const changed = window.GameData.ensureUserDefaults(usuario);
        if (changed) {
          const idx = usuarios.findIndex(u => u.username === usuario.username);
          if (idx !== -1) {
            usuarios[idx] = usuario;
            localStorage.setItem('usuarios', JSON.stringify(usuarios));
          }
        }
      }

      // Guardar usuario actual
      localStorage.setItem('usuarioActual', usuario.username);
      localStorage.setItem('usuarioActualNombre', usuario.nombre || usuario.username);

      // Redirigir
      window.location.href = 'home.html';
    });
  }

  function mostrarError(mensaje) {
    const errorMsg = document.getElementById('errorMsg');
    if (errorMsg) {
      errorMsg.textContent = mensaje;
      errorMsg.classList.remove('hidden');
    } else {
      alert(mensaje);
    }
  }

  // Verificar si hay usuario logueado al cargar home
  if (window.location.pathname.includes('home.html')) {
    const usuarioActual = localStorage.getItem('usuarioActual');
    if (usuarioActual) {
      console.log('Usuario logueado:', usuarioActual);
    }
  }
});

