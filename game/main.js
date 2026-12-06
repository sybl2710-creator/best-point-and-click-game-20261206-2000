// The Lantern Keeper of Pasar Senja - Point & Click Adventure
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Audio Context helper
let audioCtx = null;
function playChime(freq = 523.25, type = 'sine', duration = 0.15) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Audio disabled or blocked
  }
}

// Game State
const state = {
  hasKerosene: false,
  hasKey: false,
  selectedItem: null, // 'kerosene' or 'key'
  lanternLit: false,
  won: false,
  dialogue: "The ferry can't find our pier in the dark, child — light the harbour lantern before the last bell.",
  focusedHotspotIndex: 0,
  inventoryFocus: false
};

// Hotspots definition
const hotspots = [
  { id: 'clock', name: 'Old Clock', x: 400, y: 170, w: 70, h: 120 },
  { id: 'kerosene', name: 'Kerosene Can', x: 730, y: 260, w: 50, h: 60 },
  { id: 'lantern', name: 'Harbour Lantern', x: 1060, y: 140, w: 80, h: 240 }
];

// Check URL query parameters for deterministic screenshot states
const urlParams = new URLSearchParams(window.location.search);
const shot = urlParams.get('shot');
if (shot === 'start') {
  state.hasKerosene = false;
  state.hasKey = false;
  state.lanternLit = false;
  state.won = false;
  state.dialogue = "The ferry can't find our pier in the dark, child — light the harbour lantern before the last bell.";
} else if (shot === 'play') {
  state.hasKerosene = true;
  state.hasKey = true;
  state.lanternLit = false;
  state.won = false;
  state.dialogue = "I have the kerosene and the brass key. Now to light the harbour lantern.";
} else if (shot === 'lit') {
  state.hasKerosene = true;
  state.hasKey = true;
  state.lanternLit = true;
  state.won = false;
  state.dialogue = "The lantern is burning bright! The ferry is guided home.";
} else if (shot === 'win') {
  state.hasKerosene = true;
  state.hasKey = true;
  state.lanternLit = true;
  state.won = true;
  state.dialogue = "THE LANTERN BURNS — The ferry finds its way home. Thank you, Keeper.";
}

// Drawing Functions
function drawScene() {
  // 1. Sky (Dusk gradient: indigo to amber)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
  skyGrad.addColorStop(0, '#101432');
  skyGrad.addColorStop(0.5, '#3b2042');
  skyGrad.addColorStop(1, '#d97736');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1280, 260);

  // Low Sun
  const sunGrad = ctx.createRadialGradient(250, 200, 5, 250, 200, 120);
  sunGrad.addColorStop(0, 'rgba(255, 220, 130, 0.9)');
  sunGrad.addColorStop(0.5, 'rgba(215, 110, 50, 0.5)');
  sunGrad.addColorStop(1, 'rgba(215, 110, 50, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(100, 80, 300, 180);

  // Clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.ellipse(850, 90, 120, 25, 0, 0, Math.PI * 2);
  ctx.ellipse(350, 60, 160, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Sea (Dark water with reflection)
  ctx.fillStyle = '#0a111a';
  ctx.fillRect(0, 260, 1280, 140);

  // Sea shimmering reflection
  ctx.fillStyle = state.lanternLit ? 'rgba(255, 200, 100, 0.25)' : 'rgba(215, 130, 50, 0.1)';
  ctx.fillRect(1000, 260, 160, 140);
  ctx.fillRect(200, 260, 180, 140);

  // 3. Distant horizon / Ferry
  const ferryX = state.lanternLit ? 350 : 250;
  // Ferry hull
  ctx.fillStyle = '#1e222b';
  ctx.beginPath();
  ctx.moveTo(ferryX, 265);
  ctx.lineTo(ferryX + 110, 265);
  ctx.lineTo(ferryX + 95, 285);
  ctx.lineTo(ferryX + 15, 285);
  ctx.closePath();
  ctx.fill();

  // Ferry cabin & windows
  ctx.fillStyle = '#2d3342';
  ctx.fillRect(ferryX + 30, 245, 55, 20);
  ctx.fillStyle = (state.lanternLit || shot === 'lit' || shot === 'win') ? '#ffe87c' : '#444';
  ctx.fillRect(ferryX + 38, 252, 10, 10);
  ctx.fillRect(ferryX + 58, 252, 10, 10);

  // 4. Market Stalls & Pier Background
  // Wooden pier structure
  ctx.fillStyle = '#3a2312';
  ctx.fillRect(0, 360, 1280, 120);
  // Pier planks lines
  ctx.strokeStyle = '#25150a';
  ctx.lineWidth = 3;
  for (let x = 0; x < 1280; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 360);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }

  // Stalls backdrop
  // Stall 1: Batik (left)
  ctx.fillStyle = '#261b18';
  ctx.fillRect(50, 140, 220, 220);
  ctx.fillStyle = '#8c3a2b'; // Striped awning
  ctx.fillRect(40, 120, 240, 30);
  ctx.fillStyle = '#e6c589';
  ctx.fillRect(60, 120, 30, 30);
  ctx.fillRect(120, 120, 30, 30);
  ctx.fillRect(180, 120, 30, 30);

  // Stall 2: Fish (middle-left)
  ctx.fillStyle = '#1d262b';
  ctx.fillRect(300, 150, 240, 210);
  ctx.fillStyle = '#2b698c';
  ctx.fillRect(290, 130, 260, 30);
  ctx.fillStyle = '#e6c589';
  ctx.fillRect(310, 130, 35, 30);
  ctx.fillRect(380, 130, 35, 30);
  ctx.fillRect(450, 130, 35, 30);

  // Old Clock on post
  ctx.fillStyle = '#4a3525';
  ctx.fillRect(425, 190, 15, 170);
  ctx.fillStyle = '#f0d39e';
  ctx.beginPath();
  ctx.arc(432, 220, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1e13';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Clock hands
  ctx.beginPath();
  ctx.moveTo(432, 220);
  ctx.lineTo(432, 202);
  ctx.moveTo(432, 220);
  ctx.lineTo(445, 225);
  ctx.stroke();
  // Brass Key hanging on hook
  if (!state.hasKey) {
    ctx.strokeStyle = '#e6c589';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(432, 260, 6, 0, Math.PI * 2);
    ctx.lineTo(432, 275);
    ctx.stroke();
  }

  // Stall 3: Lantern & Kerosene Stall (right)
  ctx.fillStyle = '#33261a';
  ctx.fillRect(680, 160, 320, 200);
  ctx.fillStyle = '#b8860b';
  ctx.fillRect(670, 140, 340, 30);
  ctx.fillStyle = '#ffe87c';
  ctx.fillRect(690, 140, 40, 30);
  ctx.fillRect(770, 140, 40, 30);
  ctx.fillRect(850, 140, 40, 30);

  // Kerosene Can on counter
  if (!state.hasKerosene) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(740, 270, 35, 45);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(745, 260, 15, 12);
    ctx.fillStyle = '#fff';
    ctx.font = '10px sans-serif';
    ctx.fillText('OIL', 748, 298);
  }

  // Mbok Rara (Character standing near lantern stall)
  const raraX = 600;
  const raraY = 210;
  // Head & Headscarf (hijab/selendang)
  ctx.fillStyle = '#804020';
  ctx.beginPath();
  ctx.arc(raraX, raraY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9e3b3b'; // red headscarf
  ctx.beginPath();
  ctx.arc(raraX, raraY - 2, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  // Kebaya & Shawl
  ctx.fillStyle = '#d4ac0d';
  ctx.fillRect(raraX - 16, raraY + 18, 32, 55);
  ctx.fillStyle = '#b03a2e'; // shawl over shoulder
  ctx.beginPath();
  ctx.moveTo(raraX - 16, raraY + 20);
  ctx.lineTo(raraX + 16, raraY + 45);
  ctx.lineTo(raraX + 10, raraY + 55);
  ctx.lineTo(raraX - 16, raraY + 30);
  ctx.fill();
  // Skirt (sarong batik pattern)
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(raraX - 14, raraY + 73, 28, 77);

  // Warm String Lights across stalls
  ctx.fillStyle = '#ffe87c';
  for (let lx = 60; lx < 980; lx += 60) {
    const ly = 145 + Math.sin(lx) * 8;
    ctx.beginPath();
    ctx.arc(lx, ly, 6, 0, Math.PI * 2);
    ctx.fill();
    if (state.lanternLit || shot === 'lit' || shot === 'win') {
      ctx.shadowColor = '#ffcc00';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  // 5. Tall Harbour Lantern on post (Right end of pier)
  ctx.fillStyle = '#2c221e';
  ctx.fillRect(1085, 200, 30, 160);
  // Lantern head
  ctx.fillStyle = '#1c1614';
  ctx.fillRect(1060, 140, 80, 65);
  // Glass panes
  ctx.fillStyle = (state.lanternLit || shot === 'lit' || shot === 'win') ? '#fff0a0' : '#4d433b';
  ctx.fillRect(1072, 150, 56, 45);
  // Light beam and glow if lit
  if (state.lanternLit || shot === 'lit' || shot === 'win') {
    const beamGrad = ctx.createRadialGradient(1100, 172, 10, 1100, 172, 350);
    beamGrad.addColorStop(0, 'rgba(255, 230, 120, 0.85)');
    beamGrad.addColorStop(0.5, 'rgba(255, 180, 50, 0.35)');
    beamGrad.addColorStop(1, 'rgba(255, 180, 50, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(750, 50, 530, 330);
  }

  // 6. Hotspots Visual Outlines (pulsing gold if hovered or focused)
  hotspots.forEach((hs, idx) => {
    const isFocused = (state.focusedHotspotIndex === idx);
    const isHovered = (mouseX >= hs.x && mouseX <= hs.x + hs.w && mouseY >= hs.y && mouseY <= hs.y + hs.h);
    
    // Don't show hot/picked items if collected
    if (hs.id === 'kerosene' && state.hasKerosene) return;
    if (hs.id === 'clock' && state.hasKey) return;

    if (isFocused || isHovered) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8);
      ctx.setLineDash([]);

      // Label
      ctx.fillStyle = 'rgba(15, 17, 26, 0.85)';
      ctx.fillRect(hs.x, hs.y - 28, hs.w, 22);
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hs.name, hs.x + hs.w / 2, hs.y - 12);
      ctx.textAlign = 'left';
    }
  });

  // 7. Dialogue Box
  ctx.fillStyle = 'rgba(15, 17, 26, 0.9)';
  ctx.fillRect(150, 365, 980, 50);
  ctx.strokeStyle = '#3b4252';
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 365, 980, 50);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mbok Rara: "' + state.dialogue + '"', 640, 395);
  ctx.textAlign = 'left';

  // 8. Inventory Strip (Bottom bar)
  ctx.fillStyle = '#1a1c23';
  ctx.fillRect(0, 420, 1280, 60);
  ctx.strokeStyle = '#2e3440';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(1280, 420);
  ctx.stroke();

  ctx.fillStyle = '#a0aec0';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('INVENTORY:', 30, 455);

  // Slot 1 (Kerosene)
  drawInventorySlot(130, 428, 44, 44, 'Kerosene Can', state.hasKerosene, state.selectedItem === 'kerosene');
  // Slot 2 (Brass Key)
  drawInventorySlot(190, 428, 44, 44, 'Brass Key', state.hasKey, state.selectedItem === 'key');

  // 9. Win Panel Overlay (if won)
  if (state.won || shot === 'win') {
    ctx.fillStyle = 'rgba(10, 12, 16, 0.85)';
    ctx.fillRect(0, 0, 1280, 480);

    ctx.fillStyle = '#1f2833';
    ctx.fillRect(340, 110, 600, 260);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.strokeRect(340, 110, 600, 260);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LANTERN BURNS', 640, 165);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '16px sans-serif';
    ctx.fillText('The ferry finds its way home. Thank you, Keeper.', 640, 210);

    // Play again button
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(540, 270, 200, 45);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Play Again', 640, 298);
    ctx.textAlign = 'left';
  }
}

function drawInventorySlot(x, y, w, h, itemName, collected, selected) {
  ctx.fillStyle = selected ? '#2d3748' : '#111318';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = selected ? '#ffd700' : '#4a5568';
  ctx.lineWidth = selected ? 3 : 2;
  ctx.strokeRect(x, y, w, h);

  if (collected) {
    if (itemName === 'Kerosene Can') {
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(x + 14, y + 10, 16, 24);
    } else if (itemName === 'Brass Key') {
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 22, y + 16, 6, 0, Math.PI * 2);
      ctx.lineTo(x + 22, y + 34);
      ctx.stroke();
    }
  }
}

// Mouse tracking
let mouseX = 0;
let mouseY = 0;

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  // Win panel click (Play Again)
  if (state.won || shot === 'win') {
    if (mx >= 540 && mx <= 740 && my >= 270 && my <= 315) {
      playChime(660);
      state.hasKerosene = false;
      state.hasKey = false;
      state.lanternLit = false;
      state.won = false;
      state.selectedItem = null;
      state.dialogue = "The ferry can't find our pier in the dark, child — light the harbour lantern before the last bell.";
    }
    return;
  }

  // Inventory strip clicks
  if (my >= 428 && my <= 472) {
    if (mx >= 130 && mx <= 174 && state.hasKerosene) {
      state.selectedItem = state.selectedItem === 'kerosene' ? null : 'kerosene';
      playChime(440);
      return;
    }
    if (mx >= 190 && mx <= 234 && state.hasKey) {
      state.selectedItem = state.selectedItem === 'key' ? null : 'key';
      playChime(440);
      return;
    }
  }

  // Hotspots clicks
  hotspots.forEach((hs, idx) => {
    if (mx >= hs.x && mx <= hs.x + hs.w && my >= hs.y && my <= hs.y + hs.h) {
      handleHotspotClick(hs.id);
    }
  });
});

function handleHotspotClick(id) {
  if (id === 'kerosene') {
    if (!state.hasKerosene) {
      state.hasKerosene = true;
      state.dialogue = "Kerosene — the lantern drinks this.";
      playChime(587.33);
    }
  } else if (id === 'clock') {
    if (!state.hasKey) {
      state.hasKey = true;
      state.dialogue = "The old clock keeps the lantern's key. Take it, child.";
      playChime(659.25);
    }
  } else if (id === 'lantern') {
    if (!state.hasKey) {
      state.dialogue = "The lantern hatch is locked — I need its brass key.";
      playChime(300, 'sawtooth');
    } else if (!state.hasKerosene) {
      state.dialogue = "The lantern is dry — I need kerosene first.";
      playChime(300, 'sawtooth');
    } else {
      // Both items present! Light the lantern
      state.lanternLit = true;
      state.dialogue = "The lantern burns bright! The ferry is guided home.";
      playChime(880);
      setTimeout(() => {
        state.won = true;
        playChime(1046.5);
      }, 1500);
    }
  }
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    state.focusedHotspotIndex = (state.focusedHotspotIndex + 1) % hotspots.length;
    playChime(500);
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    const hs = hotspots[state.focusedHotspotIndex];
    if (hs) {
      if (hs.id === 'kerosene' && !state.hasKerosene) handleHotspotClick('kerosene');
      else if (hs.id === 'clock' && !state.hasKey) handleHotspotClick('clock');
      else if (hs.id === 'lantern') handleHotspotClick('lantern');
    }
  } else if (e.key === '1') {
    if (state.hasKerosene) {
      state.selectedItem = state.selectedItem === 'kerosene' ? null : 'kerosene';
      playChime(440);
    }
  } else if (e.key === '2') {
    if (state.hasKey) {
      state.selectedItem = state.selectedItem === 'key' ? null : 'key';
      playChime(440);
    }
  } else if (e.key === 'i' || e.key === 'I') {
    state.inventoryFocus = !state.inventoryFocus;
    playChime(480);
  } else if (e.key === 'Escape') {
    if (state.won) {
      state.won = false;
    }
    state.selectedItem = null;
    playChime(350);
  }
});

// Main Animation Loop
function loop() {
  ctx.clearRect(0, 0, 1280, 480);
  drawScene();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
