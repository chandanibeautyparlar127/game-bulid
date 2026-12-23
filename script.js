// ============================================================
// SVG ART LIBRARY — Hand-crafted Township-style graphics
// ============================================================
const SVG = {
  // Grass tile — isometric diamond with texture
  grass: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="grassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#8ed860"/>
        <stop offset="100%" stop-color="#6bbf43"/>
      </linearGradient>
      <radialGradient id="grassHighlight" cx="30%" cy="25%" r="50%">
        <stop offset="0%" stop-color="#a8e878" stop-opacity="0.7"/>
        <stop offset="100%" stop-color="#8ed860" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <polygon points="50,12 92,50 50,88 8,50" fill="url(#grassGrad)" stroke="#5aa83a" stroke-width="2"/>
    <polygon points="50,12 92,50 50,88 8,50" fill="url(#grassHighlight)"/>
    <!-- grass tufts -->
    <g stroke="#4a9e2a" stroke-width="1.2" fill="none" opacity="0.7">
      <path d="M 25,50 Q 27,45 29,50"/>
      <path d="M 40,35 Q 42,30 44,35"/>
      <path d="M 60,55 Q 62,50 64,55"/>
      <path d="M 70,42 Q 72,37 74,42"/>
      <path d="M 35,65 Q 37,60 39,65"/>
    </g>
    <!-- small flowers -->
    <g opacity="0.9">
      <circle cx="55" cy="30" r="1.5" fill="#fff"/>
      <circle cx="55" cy="30" r="0.7" fill="#ffd166"/>
      <circle cx="30" cy="55" r="1.5" fill="#fff"/>
      <circle cx="30" cy="55" r="0.7" fill="#ff6b8a"/>
    </g>
  </svg>`,

  // Locked tile — dark tile with lock
  locked: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lockGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#6a6a6a"/>
        <stop offset="100%" stop-color="#4a4a4a"/>
      </linearGradient>
    </defs>
    <polygon points="50,12 92,50 50,88 8,50" fill="url(#lockGrad)" stroke="#3a3a3a" stroke-width="2"/>
    <!-- Lock body -->
    <rect x="42" y="46" width="16" height="14" rx="2" fill="#c0c0c0" stroke="#5a5a5a" stroke-width="1.5"/>
    <!-- Lock shackle -->
    <path d="M 45,46 L 45,40 Q 45,36 50,36 Q 55,36 55,40 L 55,46" fill="none" stroke="#c0c0c0" stroke-width="2.5"/>
    <!-- Keyhole -->
    <circle cx="50" cy="53" r="1.5" fill="#5a5a5a"/>
    <rect x="49.3" y="53" width="1.4" height="3" fill="#5a5a5a"/>
  </svg>`,

  // Farm tile — brown soil with furrows
  farm: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#a67c52"/>
        <stop offset="100%" stop-color="#7a5735"/>
      </linearGradient>
    </defs>
    <polygon points="50,12 92,50 50,88 8,50" fill="url(#soilGrad)" stroke="#5a3f25" stroke-width="2"/>
    <!-- Furrows -->
    <g stroke="#5a3f25" stroke-width="1.5" opacity="0.6">
      <line x1="25" y1="42" x2="45" y2="30"/>
      <line x1="35" y1="52" x2="55" y2="40"/>
      <line x1="45" y1="62" x2="65" y2="50"/>
      <line x1="55" y1="72" x2="75" y2="60"/>
    </g>
    <!-- Soil dots -->
    <g fill="#5a3f25" opacity="0.5">
      <circle cx="30" cy="50" r="1"/>
      <circle cx="48" cy="42" r="1"/>
      <circle cx="60" cy="58" r="1"/>
      <circle cx="70" cy="50" r="1"/>
    </g>
  </svg>`,

  // Wheat growing (sprout)
  wheatGrowing: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,12 92,50 50,88 8,50" fill="#a67c52" stroke="#5a3f25" stroke-width="2"/>
    <polygon points="50,25 80,50 50,75 20,50" fill="#8b6b3a" opacity="0.8"/>
    <!-- Sprout -->
    <line x1="50" y1="55" x2="50" y2="40" stroke="#4a9e2a" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="44" cy="42" rx="6" ry="3.5" fill="#6bcf3a" transform="rotate(-30 44 42)"/>
    <ellipse cx="56" cy="42" rx="6" ry="3.5" fill="#6bcf3a" transform="rotate(30 56 42)"/>
  </svg>`,

  // Wheat ready — golden wheat stalks
  wheatReady: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,12 92,50 50,88 8,50" fill="#a67c52" stroke="#5a3f25" stroke-width="2"/>
    <polygon points="50,25 80,50 50,75 20,50" fill="#8b6b3a" opacity="0.8"/>
    <!-- Wheat stalks -->
    <g>
      <line x1="42" y1="65" x2="42" y2="30" stroke="#b8962e" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="42" cy="28" rx="4" ry="7" fill="#ffd166" stroke="#b8860b" stroke-width="1"/>
      <line x1="50" y1="68" x2="50" y2="28" stroke="#b8962e" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="50" cy="26" rx="4" ry="7" fill="#ffd166" stroke="#b8860b" stroke-width="1"/>
      <line x1="58" y1="65" x2="58" y2="30" stroke="#b8962e" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="58" cy="28" rx="4" ry="7" fill="#ffd166" stroke="#b8860b" stroke-width="1"/>
    </g>
  </svg>`,

  // Corn growing
  cornGrowing: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,12 92,50 50,88 8,50" fill="#a67c52" stroke="#5a3f25" stroke-width="2"/>
    <polygon points="50,25 80,50 50,75 20,50" fill="#8b6b3a" opacity="0.8"/>
    <line x1="50" y1="60" x2="50" y2="42" stroke="#4a9e2a" stroke-width="3" stroke-linecap="round"/>
    <path d="M 50,50 Q 42,45 40,52" fill="none" stroke="#6bcf3a" stroke-width="3" stroke-linecap="round"/>
    <path d="M 50,50 Q 58,45 60,52" fill="none" stroke="#6bcf3a" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  // Corn ready
  cornReady: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,12 92,50 50,88 8,50" fill="#a67c52" stroke="#5a3f25" stroke-width="2"/>
    <polygon points="50,25 80,50 50,75 20,50" fill="#8b6b3a" opacity="0.8"/>
    <!-- Corn plant -->
    <line x1="50" y1="70" x2="50" y2="30" stroke="#4a9e2a" stroke-width="3" stroke-linecap="round"/>
    <path d="M 50,45 Q 38,40 35,48 Q 40,52 50,48" fill="#6bcf3a" stroke="#4a9e2a" stroke-width="1"/>
    <path d="M 50,45 Q 62,40 65,48 Q 60,52 50,48" fill="#6bcf3a" stroke="#4a9e2a" stroke-width="1"/>
    <!-- Corn cob -->
    <ellipse cx="50" cy="42" rx="5" ry="10" fill="#ffd166" stroke="#b8860b" stroke-width="1"/>
    <g stroke="#b8860b" stroke-width="0.8">
      <line x1="46" y1="38" x2="54" y2="38"/>
      <line x1="46" y1="42" x2="54" y2="42"/>
      <line x1="46" y1="46" x2="54" y2="46"/>
    </g>
  </svg>`,

  // Carrot growing
  carrotGrowing: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,12 92,50 50,88 8,50" fill="#a67c52" stroke="#5a3f25" stroke-width="2"/>
    <polygon points="50,25 80,50 50,75 20,50" fill="#8b6b3a" opacity="0.8"/>
    <path d="M 50,60 L 50,48" stroke="#4a9e2a" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M 50,48 Q 44,44 42,50 M 50,48 Q 56,44 58,50 M 50,48 L 50,42" stroke="#6bcf3a" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`,

  // Carrot ready
  carrotReady: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="50,12 92,50 50,88 8,50" fill="#a67c52" stroke="#5a3f25" stroke-width="2"/>
    <polygon points="50,25 80,50 50,75 20,50" fill="#8b6b3a" opacity="0.8"/>
    <!-- Carrot -->
    <polygon points="50,55 44,70 50,72 56,70" fill="#ff8a3a" stroke="#d4661a" stroke-width="1.5"/>
    <path d="M 46,60 L 54,60 M 48,65 L 52,65" stroke="#d4661a" stroke-width="1"/>
    <!-- Leaves -->
    <path d="M 50,55 Q 44,48 42,54 M 50,55 Q 56,48 58,54 M 50,55 L 50,46" stroke="#6bcf3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </svg>`,

  // Factory — bakery
  factoryBakery: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <!-- Base -->
    <polygon points="50,15 92,50 50,85 8,50" fill="#8a6a2a" stroke="#5a4505" stroke-width="2"/>
    <!-- Building -->
    <rect x="30" y="35" width="40" height="30" fill="#d49a00" stroke="#8a6a0a" stroke-width="2"/>
    <!-- Roof -->
    <polygon points="30,35 50,20 70,35" fill="#
