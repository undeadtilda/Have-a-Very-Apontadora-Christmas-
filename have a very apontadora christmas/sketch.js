// Responsive Snowglobe present (p5.js) + looping music
// Requires p5.sound (p5 editor: Sketch → Add Library → p5.sound)
// Audio file: "1d xmas.mp3"

let bgMusic;

let snow = [];

// Snow state
let snowPower = 0;
let snowTimer = 0;
let snowState = "idle";

// Shake
let shakeT = 0;
let shakePower = 0;

let globe = {};
let snowman = {};
let ui = {};

// -------------------- PHRASES --------------------
const PHRASES = [
  "Porque és gentil.",
  "Porque sabes ouvir com o coração.",
  "Porque tens uma doçura que acalma.",
  "Porque continuas, mesmo quando é difícil.",
  "Porque nunca deixas ninguém para trás.",
  "Porque és sempre paciente.",
  "Porque a tua presença torna tudo melhor.",
  "Porque compreendes sem julgar.",
  "Porque cuidas dos outros\ncom atenção verdadeira.",
  "Porque acreditas nas pessoas.",
  "Porque sabes ser forte\nsem deixares de ser ternurenta.",
  "Porque o teu carinho é constante.",
  "Porque tens um coração generoso.",
  "Porque fazes o bem sem esperar nada em troca.",
  "Porque a tua empatia é um abrigo.",
  "Porque és inspiradora.",
  "Porque o teu sorriso é sincero.",
  "Porque tens uma força tranquila.",
  "Porque fazes os outros sentirem-se seguros.",
  "Porque és atenta aos detalhes que importam.",
  "Porque és firme sem perderes a doçura.",
  "Porque espalhas gentileza por onde passas.",
  "Porque és constante, mesmo nos dias difíceis.",
  "Porque gostamos de ti exactamente como és."
];

// Phrase animation
let currentPhrase = "";
let phraseAlpha = 0;
let phraseState = "idle"; // "idle" | "fadeIn" | "hold" | "fadeOut"
let phraseHoldFrames = 90;
let phraseTimer = 0;

function preload() {
  bgMusic = loadSound("1d xmas.mp3");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(2);

  textFont("Georgia");
  recalcLayout(true);

  bgMusic.setLoop(true);
  bgMusic.setVolume(0.5);
  bgMusic.play(); // may be blocked; starts on first click too
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  recalcLayout(false);
}

function recalcLayout(resetSnow) {
  // Globe radius
  const r = min(width * 0.38, height * 0.28);
  globe.r = r;
  globe.cx = width / 2;

  ui.bottomPad = max(14, r * 0.14);
  ui.baseW = r * 1.75;
  ui.baseH = r * 0.62;
  ui.baseY = height - ui.bottomPad - ui.baseH / 2;

  // Globe sits on base
  globe.cy = ui.baseY - ui.baseH / 2 - r - r * 0.05;

  // Text sizes (responsive)
  ui.titleSize = max(16, r * 0.10);
  ui.phraseSize = max(12, r * 0.070);
  ui.subtitleSize = max(16, r * 0.12);
  ui.baseTextSize = max(14, r * 0.11);

  // Text positions
  ui.titleY = max(20, globe.cy - r - r * 0.18);
  ui.subtitleY = height - max(18, r * 0.10);

  // Snowman anchor (its internal geometry is fixed/scaled in drawSnowman)
  snowman.x = globe.cx;
  snowman.groundY = globe.cy + globe.r * 0.62;

  if (resetSnow) {
    snow = [];
    const target = Math.floor(140 + r * 0.25);
    for (let i = 0; i < target; i++) snow.push(makeFlake(true));
  } else {
    for (let f of snow) {
      f.x = constrain(f.x, globe.cx - globe.r, globe.cx + globe.r);
      f.y = min(f.y, globe.cy + globe.r);
    }
  }
}

function draw() {
  background(10, 18, 55);
  drawStars();

  // Smooth shake
  let sx = 0,
    sy = 0;
  if (shakePower > 0.001) {
    shakeT++;
    sx = sin(shakeT * 0.45) * (globe.r * 0.06) * shakePower;
    sy = sin(shakeT * 0.6 + 1.4) * (globe.r * 0.035) * shakePower;
    shakePower *= 0.9;
  } else {
    shakePower = 0;
  }

  // Snow state
  if (snowState === "falling") {
    snowPower = 1;
    snowTimer--;
    if (snowTimer <= 0) snowState = "settling";
  }
  if (snowState === "settling") {
    snowPower *= 0.985;
    if (snowPower < 0.01) {
      snowPower = 0;
      snowState = "idle";
    }
  }

  updatePhrase();

  drawTopMessage();
  drawBase();

  push();
  translate(sx, sy);
  drawGlobeContents();
  drawGlass();
  pop();

  drawSubtitle();
}

function mousePressed() {
  if (bgMusic && !bgMusic.isPlaying()) {
    userStartAudio();
    bgMusic.loop();
  }

  if (isInsideGlobe(mouseX, mouseY)) {
    snowState = "falling";
    snowTimer = 180;
    snowPower = 1;

    shakePower = min(1, shakePower + 0.9);

    const burst = Math.floor(20 + globe.r * 0.08);
    for (let i = 0; i < burst; i++) snow.push(makeFlake(false));

    triggerRandomPhrase();
  }
}

/* -------------------- Phrase Logic -------------------- */

function triggerRandomPhrase() {
  let next = random(PHRASES);
  if (PHRASES.length > 1) {
    while (next === currentPhrase) next = random(PHRASES);
  }
  currentPhrase = next;
  phraseAlpha = 0;
  phraseState = "fadeIn";
  phraseTimer = phraseHoldFrames;
}

function updatePhrase() {
  if (phraseState === "idle") return;

  if (phraseState === "fadeIn") {
    phraseAlpha += 14;
    if (phraseAlpha >= 255) {
      phraseAlpha = 255;
      phraseState = "hold";
    }
  } else if (phraseState === "hold") {
    phraseTimer--;
    if (phraseTimer <= 0) phraseState = "fadeOut";
  } else if (phraseState === "fadeOut") {
    phraseAlpha -= 6;
    if (phraseAlpha <= 0) {
      phraseAlpha = 0;
      phraseState = "idle";
    }
  }
}

/* -------------------- Text -------------------- */

function drawTopMessage() {
  textAlign(CENTER, CENTER);
  textSize(ui.titleSize);
  textStyle(ITALIC);

  fill(255, 240, 200, 60);
  text("Apontadora, és fixe porque...", width / 2 + 1, ui.titleY + 2);

  fill(240, 220, 180);
  text("Apontadora, és fixe porque...", width / 2, ui.titleY);

  textStyle(NORMAL);
}

function drawSubtitle() {
  textAlign(CENTER, CENTER);
  textSize(ui.subtitleSize);
  textStyle(ITALIC);

  fill(255, 240, 200, 60);
  text("Abana-me!", width / 2 + 1, ui.subtitleY + 2);

  fill(240, 220, 180);
  text("Abana-me!", width / 2, ui.subtitleY);

  textStyle(NORMAL);
}

function drawPhraseInGlobe() {
  if (phraseState === "idle" || !currentPhrase) return;

  const cx = globe.cx;
  const y = globe.cy - globe.r * 0.55;

  textAlign(CENTER, CENTER);
  textSize(ui.phraseSize);
  textLeading(ui.phraseSize * 1.35);
  textStyle(ITALIC);

  fill(255, 240, 200, phraseAlpha * 0.35);
  text(currentPhrase, cx + 1, y + 1);

  fill(255, 245, 220, phraseAlpha);
  text(currentPhrase, cx, y);

  textStyle(NORMAL);
}

/* -------------------- Drawing -------------------- */

function drawStars() {
  noStroke();
  const count = Math.floor((width * height) / 22000);
  for (let i = 0; i < count; i++) {
    const x = (i * 97) % width;
    const y = (i * 53) % height;
    const tw = (sin(frameCount * 0.02 + i) + 1) * 0.4 + 0.2;
    fill(255, 255, 255, 120 * tw);
    circle(x, y, (i % 3) + 1);
  }
}

function drawBase() {
  const cx = globe.cx;

  noStroke();
  fill(0, 0, 0, 70);
  ellipse(cx, ui.baseY + ui.baseH * 0.65, ui.baseW * 1.05, ui.baseH * 0.45);

  fill(90, 55, 25);
  rectMode(CENTER);
  rect(cx, ui.baseY, ui.baseW, ui.baseH, ui.baseH * 0.25);

  fill(130, 85, 45, 120);
  rect(cx, ui.baseY - ui.baseH * 0.18, ui.baseW * 0.9, ui.baseH * 0.18, ui.baseH * 0.2);

  fill(70, 40, 18);
  rect(cx, ui.baseY + ui.baseH * 0.30, ui.baseW, ui.baseH * 0.22, ui.baseH * 0.2);

  // Engraved text (larger)
  textAlign(CENTER, CENTER);
  textSize(ui.baseTextSize);
  textStyle(ITALIC);

  fill(60, 35, 15);
  text("Feliz Natal, Apontadora!", cx + 1, ui.baseY + 2);

  fill(210, 180, 90);
  text("Feliz Natal, Apontadora!", cx, ui.baseY);

  textStyle(NORMAL);
}

function drawGlobeContents() {
  const cx = globe.cx;
  const cy = globe.cy;
  const r = globe.r;

  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.arc(cx, cy, r, 0, TWO_PI);
  drawingContext.clip();

  // Interior glow
  noStroke();
  for (let i = 0; i < 40; i++) {
    fill(20, 40, 90, 90 * (1 - i / 39));
    ellipse(cx, cy, r * 2.1 - i * 6, r * 2.1 - i * 6);
  }

  drawPhraseInGlobe();

  // Ground snow
  fill(240);
  ellipse(cx, cy + r * 0.72, r * 2.2, r);

  // Hill
  fill(250);
  ellipse(cx - r * 0.25, cy + r * 0.75, r * 1.0, r * 0.55);

  drawSnowman();

  if (snowPower > 0) updateAndDrawSnow();

  drawingContext.restore();
  pop();
}

function drawGlass() {
  const cx = globe.cx;
  const cy = globe.cy;
  const r = globe.r;

  noFill();
  stroke(255, 255, 255, 180);
  strokeWeight(max(2, r * 0.02));
  circle(cx, cy, r * 2);

  stroke(255, 255, 255, 90);
  strokeWeight(max(1, r * 0.008));
  circle(cx, cy, r * 2 - r * 0.06);

  noStroke();
  fill(255, 255, 255, 70);
  ellipse(cx - r * 0.35, cy - r * 0.2, r * 0.38, r * 0.75);

  fill(255, 255, 255, 35);
  ellipse(cx - r * 0.18, cy - r * 0.05, r * 0.16, r * 0.5);
}

/* -------------------- SNOWMAN (exact geometry, scaled) -------------------- */

function drawSnowman() {
  // Scale factor relative to the original 800x800 design (globe.r ~= 240)
  const s = globe.r / 240;

  const cx = snowman.x;
  const gY = snowman.groundY;

  // Original radii (scaled)
  const baseR = 44 * s;
  const midR = 32 * s;
  const headR = 22 * s;

  // Original stacking math (same as the working 800x800 version)
  const baseY = gY - baseR * 0.2;
  const midY = baseY - baseR - midR * 0.35;
  const headY = midY - midR - headR * 0.35;

  push();

  // Shadow
  noStroke();
  fill(0, 0, 0, 45);
  ellipse(cx + 18 * s, baseY + 26 * s, (44 * 1.7) * s, (44 * 0.8) * s);

  // Body
  stroke(120, 150);
  strokeWeight(max(1, 2 * s));
  fill(245, 250, 255);
  circle(cx, baseY, baseR * 2);
  circle(cx, midY, midR * 2);
  circle(cx, headY, headR * 2);

  // Scar (smaller + higher; drawn BEFORE hat so it hides part of it)
  stroke(110, 120, 150);
  strokeWeight(max(1, 1.5 * s));
  noFill();
  beginShape();
  vertex(cx - 1 * s, headY - 22 * s);
  vertex(cx + 2 * s, headY - 18 * s);
  vertex(cx + 0 * s, headY - 14 * s);
  vertex(cx + 3 * s, headY - 10 * s);
  endShape();

  // Witch hat (exact original geometry, scaled)
  noStroke();
  fill(15);
  ellipse(cx, headY - headR + 2 * s, 70 * s, 14 * s);

  push();
  translate(cx - 4 * s, headY - headR - 22 * s);
  rotate(-0.1);
  triangle(-18 * s, 28 * s, 18 * s, 28 * s, 0, -28 * s);
  pop();

  // Scarf (rounded red + gold stripes, exact original geometry, scaled)
  rectMode(CENTER);
  noStroke();

  fill(190, 40, 60);
  rect(cx, midY - midR + 12 * s, 54 * s, 14 * s, 10 * s, 6 * s);
  rect(cx + 18 * s, midY - midR + 28 * s, 14 * s, 34 * s, 8 * s);

  fill(210, 180, 80);
  rect(cx, midY - midR + 8 * s, 54 * s, 3 * s, 4 * s);
  rect(cx, midY - midR + 16 * s, 54 * s, 3 * s, 4 * s);
  rect(cx + 18 * s, midY - midR + 18 * s, 14 * s, 3 * s, 3 * s);
  rect(cx + 18 * s, midY - midR + 30 * s, 14 * s, 3 * s, 3 * s);

  // Face
  noStroke();
  fill(30);
  circle(cx - 7 * s, headY - 3 * s, 4 * s);
  circle(cx + 7 * s, headY - 3 * s, 4 * s);

  // Nose
  fill(255, 140, 40);
  triangle(cx + 4 * s, headY + 2 * s, cx + 26 * s, headY + 8 * s, cx + 5 * s, headY + 10 * s);

  // Smile
  noFill();
  stroke(30);
  strokeWeight(max(1, 2 * s));
  arc(cx, headY + 8 * s, 18 * s, 14 * s, 0, PI);

  // Buttons
  noStroke();
  fill(40);
  circle(cx, midY - 5 * s, 4 * s);
  circle(cx, midY + 7 * s, 4 * s);
  circle(cx, midY + 19 * s, 4 * s);

  // Arms
  stroke(80, 50, 20);
  strokeWeight(max(1, 3 * s));
  line(cx - 18 * s, midY + 6 * s, cx - 55 * s, midY - 10 * s);
  line(cx + 18 * s, midY + 6 * s, cx + 55 * s, midY - 15 * s);

  pop();
}

/* -------------------- Snow -------------------- */

function makeFlake(startHidden) {
  const s = globe.r / 240;
  return {
    x: globe.cx + random(-globe.r, globe.r),
    y: startHidden
      ? globe.cy - globe.r - random(globe.r * 0.2, globe.r * 1.2)
      : globe.cy - globe.r - random(10, globe.r * 0.3),
    vy: random(0.8, 2.2) * s,
    vx: random(-0.6, 0.6) * s,
    s: random(2, 5) * s,
    wob: random(TWO_PI)
  };
}

function updateAndDrawSnow() {
  noStroke();
  fill(255, 230 * snowPower);

  for (let f of snow) {
    f.wob += 0.03;
    f.x += f.vx * snowPower + sin(f.wob) * 0.4 * snowPower;
    f.y += f.vy * snowPower;

    if (f.y > globe.cy + globe.r * 0.78) {
      f.x = globe.cx + random(-globe.r, globe.r);
      f.y = globe.cy - globe.r - random(10, globe.r * 0.3);
    }

    if (dist(f.x, f.y, globe.cx, globe.cy) < globe.r) {
      circle(f.x, f.y, f.s);
    }
  }
}

/* -------------------- Hit Test -------------------- */

function isInsideGlobe(mx, my) {
  return dist(mx, my, globe.cx, globe.cy) <= globe.r;
}
