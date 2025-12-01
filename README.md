# Bingo Universe 🎯

Un juego de bingo online multijugador con múltiples modos de juego, sistema de skins, campaña y modos cooperativos.

## 🎮 Características

- **Múltiples Modos de Juego**: Clásico, Línea, Cartón Completo, Esquinas
- **Sistema de Skins**: Personaliza tu cartón con diferentes estilos visuales
- **Modo Campaña**: 5 niveles progresivos con recompensas exclusivas
- **Modos Cooperativos**: Juega con amigos en diferentes variantes
- **Sistema de Ranking**: Compite con otros jugadores y sube de nivel
- **Multijugador**: Hasta 20 jugadores por sala
- **Chat en tiempo real**: Comunícate con otros jugadores

## 🚀 Inicio Rápido

1. Abre `home.html` en tu navegador
2. Regístrate o inicia sesión
3. ¡Comienza a jugar!

## 📁 Estructura del Proyecto

```
├── html/          # Páginas principales
├── js/            # Lógica del juego
│   ├── gameData.js    # Datos centrales (skins, campaña, coop)
│   ├── jugar.js       # Lógica del juego de bingo
│   ├── auth.js        # Sistema de autenticación
│   ├── funciones.js   # Funciones auxiliares
│   └── ranking.js     # Sistema de ranking
├── css/           # Estilos
├── img/           # Imágenes y videos
└── audio/         # Música de fondo
```

## 🎨 Skins Disponibles

- **Fuego Estelar** (Gratis) - Skin inicial
- **Nébula Helada** (350 pts) - Skin rara
- **Galaxia Carmesí** (500 pts) - Skin épica
- **Aurora Boreal** (Campaña) - Desbloqueable en nivel 3
- **Sombra Interestelar** (Campaña) - Desbloqueable en nivel 5

## 🏆 Modo Campaña

Completa 5 niveles progresivos:
1. Órbita de Entrenamiento - Modo línea básico
2. Cinturón Meteoro - Modo esquinas
3. Aurora Polar - Completa 2 líneas (recompensa: Skin Aurora)
4. Tormenta Solar - Modo cartón completo
5. Eclipse Total - Cartón completo en menos de 60 bolas (recompensa: Skin Sombra)

## 👥 Modos Cooperativos

- **Clásico Veloz**: Todos comparten números, velocidad aumentada
- **Líneas Cruzadas**: Se necesitan 2 líneas simultáneas para ganar
- **Cartón Solidario**: Cada jugador cubre un cuadrante del cartón

## 🛠️ Tecnologías Utilizadas

- HTML5
- CSS3 (Tailwind CSS)
- JavaScript (Vanilla)
- LocalStorage para persistencia de datos

## 📝 Notas

- Los datos se guardan en LocalStorage del navegador
- Para producción, se recomienda implementar un backend con base de datos
- Las contraseñas están en texto plano (solo para desarrollo)

## 👨‍💻 Desarrolladores

- Alejandro Vargas Romano
- Jesica Sanchez

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso educativo.

