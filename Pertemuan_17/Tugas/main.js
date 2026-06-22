const highway = document.getElementById("highway");
const scoreDisplay = document.getElementById("score");
const fuelDisplay = document.getElementById("fuel");
const gameOverScreen = document.getElementById("game-over-screen");
const finalStatus = document.getElementById("final-status");
const btnRestart = document.getElementById("btn-restart");

let score = 0;
let fuel = 100;
let isGameOver = false;
let gameLoopId;
let enemySpawnerId;
let fuelBurnId;

let player;
let activeEnemies = [];
let lineOffset = 0;
const highwaySpeed = 8; // Kecepatan gerak jalanan luar biasa cepat!

// ==========================================
// 1. CLASS MOBIL PEMAIN
// ==========================================
class PlayerCar {
  constructor() {
    this.width = 40;
    this.x = 160; // Posisi Lajur Tengah awal (360/2 - 40/2)
    this.laneWidth = 120; // Lebar per lajur jalan (Total 3 lajur = 360px)

    this.element = document.createElement("div");
    this.element.classList.add("player-car");
    highway.appendChild(this.element);
    this.render();
  }

  moveLeft() {
    // Jangan sampai keluar pembatas kiri jalan (lajur paling kiri x = 40)
    if (this.x > 40) this.x -= this.laneWidth;
    this.render();
  }

  moveRight() {
    // Jangan sampai keluar pembatas kanan jalan (lajur paling kanan x = 280)
    if (this.x < 280) this.x += this.laneWidth;
    this.render();
  }

  render() {
    this.element.style.left = this.x + "px";
  }

  destroy() {
    this.element.remove();
  }
}

// ==========================================
// 2. PARENT CLASS MOBIL MUSUH
// ==========================================
class EnemyCarBase {
  constructor(className, width, height, speed) {
    this.element = document.createElement("div");
    this.element.classList.add("enemy-car", className);
    highway.appendChild(this.element);

    this.width = width;
    this.height = height;
    this.speed = speed;

    // Menentukan kemunculan acak di salah satu dari 3 lajur (40, 160, atau 280)
    const lanes = [40, 160, 280];
    const randomLane = lanes[Math.floor(Math.random() * lanes.length)];
    
    // Posisikan mobil pas di tengah lajur tersebut
    this.x = randomLane + (40 - this.width) / 2;
    this.y = -this.height; // Muncul di atas layar
  }

  move() {
    // Musuh bergerak ke bawah relatif terhadap kecepatan jalanan
    this.y += this.speed;
    this.element.style.top = this.y + "px";
    this.element.style.left = this.x + "px";
  }

  isPassed() {
    return this.y > 550; // Sudah lewat batas bawah jalan raya
  }

  destroy() {
    this.element.remove();
  }
}

// ==========================================
// 3. INHERITANCE (Turunan Macam Kendaraan)
// ==========================================
class SedanYellow extends EnemyCarBase {
  constructor() {
    // className, width, height, speed tambahan
    super("sedan-yellow", 38, 65, 3); // Lebih kencang turunnya menjebak pemain
  }
}

class TruckHeavy extends EnemyCarBase {
  constructor() {
    // Truk berukuran lebar, jalannya agak lambat (speed = 1)
    super("truck-heavy", 46, 95, 1); 
  }
}

// ==========================================
// 4. MAIN ENGINE GAMEPLAY
// ==========================================
function startRace() {
  score = 0;
  fuel = 100;
  isGameOver = false;
  scoreDisplay.innerText = score;
  fuelDisplay.innerText = fuel;
  gameOverScreen.classList.add("hidden");

  // Bersihkan sisa game sebelumnya jika ada
  activeEnemies.forEach(e => e.destroy());
  activeEnemies = [];
  if (player) player.destroy();

  // Buat Instance Baru
  player = new PlayerCar();

  // Jalankan interval & engine loop
  gameLoop();
  spawnEnemies();
  
  // Konsumsi bensin tiap 1 detik
  fuelBurnId = setInterval(() => {
    if (!isGameOver) {
      fuel -= 2;
      fuelDisplay.innerText = fuel;
      if (fuel <= 0) {
        endRace("Kehabisan Bensin di Jalan Tol!");
      }
    }
  }, 1000);
}

function spawnEnemies() {
  if (isGameOver) return;

  // Acak lahirnya Sedan Balap vs Truk Kontainer (Inheritance Implementation)
  if (Math.random() > 0.4) {
    activeEnemies.push(new SedanYellow());
  } else {
    activeEnemies.push(new TruckHeavy());
  }

  // Rentang waktu mobil lain bermunculan
  let spawnDelay = Math.random() * 1000 + 800;
  enemySpawnerId = setTimeout(spawnEnemies, spawnDelay);
}

function gameLoop() {
  if (isGameOver) return;

  // A. GERAKAN ILUSI GARIS JALAN (Parallax Highway Effect)
  lineOffset += highwaySpeed;
  if (lineOffset > 550) lineOffset = 0;
  
  const lines = document.querySelectorAll(".lane-line");
  lines.forEach(line => {
    // Mengatur posisi top garis secara dinamis agar terlihat berjalan berulang-ulang
    let currentTop = (lineOffset % 120) - 100; 
    line.style.transform = `translateY(${lineOffset}px)`;
  });

  // B. GERAKAN DAN UPDATE MOBIL MUSUH
  for (let i = activeEnemies.length - 1; i >= 0; i--) {
    let enemy = activeEnemies[i];
    enemy.move();

    // Player Berhasil Menyalip dengan Selamat
    if (enemy.isPassed()) {
      score += 10;
      scoreDisplay.innerText = score;
      enemy.destroy();
      activeEnemies.splice(i, 1);
      continue;
    }

    // C. DETEKSI TABRAKAN REAL-TIME (Hitbox Collision)
    let playerY = 450; // Posisi Y tetap mobil pemain (bottom 30px dari 550px)
    let playerH = 70;

    if (
      player.x < enemy.x + enemy.width &&
      player.x + player.width > enemy.x &&
      playerY < enemy.y + enemy.height &&
      playerY + playerH > enemy.y
    ) {
      endRace("Kamu Mengalami Tabrakan Beruntun!");
      return;
    }
  }

  gameLoopId = requestAnimationFrame(gameLoop);
}

function endRace(reason) {
  isGameOver = true;
  finalStatus.innerText = `${reason}\nTotal Jarak Tempuh: ${score} KM`;
  gameOverScreen.classList.remove("hidden");
  
  cancelAnimationFrame(gameLoopId);
  clearTimeout(enemySpawnerId);
  clearInterval(fuelBurnId);
}

// CONTROLLER KONTROL PANAH
window.addEventListener("keydown", (e) => {
  if (isGameOver) return;
  if (e.key === "ArrowLeft") {
    player.moveLeft();
  } else if (e.key === "ArrowRight") {
    player.moveRight();
  }
});

btnRestart.addEventListener("click", startRace);

// Jalankan otomatis saat web di-refresh
startRace();