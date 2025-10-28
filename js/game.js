/* game.js — логика прототипа Chrome Dino
   Основные модули объединены в один файл для упрощения.
   Структура:
     1. Константы и утилиты
     2. Класс Dino
     3. Класс Obstacle
     4. Менеджер игры Game
     5. Инициализация (EXECUTABLE)
*/

// ===================== 1. Константы и утилиты =====================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highscoreEl = document.getElementById('highscore');
const jumpBtn = document.getElementById('jumpBtn');
const restartBtn = document.getElementById('restartBtn');

// Масштаб и физика
const GRAVITY = 1800; // пикс/с²
const JUMP_VELOCITY = 650; // пикс/с
const OBSTACLE_SPEED = 400; // пикс/с (будет увеличиваться)
const OBSTACLE_INTERVAL = 1.2; // сек

// LocalStorage ключ
const STORAGE_KEY = 'chrome_dino_highscore';

function getHighScore() {
  return parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
}
function setHighScore(score) {
  const best = getHighScore();
  if (score > best) localStorage.setItem(STORAGE_KEY, score);
}

// Вспомогательные функции
function randRange(min, max) {
  return Math.random() * (max - min) + min;
}

function rectsIntersect(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// ===================== 2. Dino =====================
class Dino {
  constructor(x, groundY, size) {
    this.x = x;
    this.y = groundY - size;
    this.w = size;
    this.h = size;
    this.vy = 0;
    this.groundY = groundY;
    this.isJumping = false;
  }

  update(dt) {
    this.y += this.vy * dt;
    if (this.y + this.h < this.groundY) {
      this.vy += GRAVITY * dt;
    } else {
      this.y = this.groundY - this.h;
      this.vy = 0;
      this.isJumping = false;
    }
  }

  jump() {
    if (!this.isJumping) {
      this.vy = -JUMP_VELOCITY;
      this.isJumping = true;
    }
  }

  draw(ctx) {
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}

// ===================== 3. Obstacle =====================
class Obstacle {
  constructor(x, groundY, size) {
    this.x = x;
    this.w = size;
    this.h = randRange(size * 0.6, size);
    this.y = groundY - this.h;
  }

  update(dt, speed) {
    this.x -= speed * dt;
  }

  draw(ctx) {
    ctx.fillStyle = '#555';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}

// ===================== 4. Game =====================
class Game {
  constructor() {
    this.reset();
  }

  reset() {
    this.dinoSize = canvas.height * 0.4;
    this.groundY = canvas.height * 0.95;
    this.dino = new Dino(canvas.width * 0.1, this.groundY, this.dinoSize);
    this.obstacles = [];
    this.spawnTimer = 0;
    this.score = 0;
    this.highscore = getHighScore();
    this.speed = OBSTACLE_SPEED;
    this.running = false;
    this.gameOver = false;
  }

  start() {
    this.reset();
    this.running = true;
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  update(dt) {
    if (!this.running || this.gameOver) return;

    this.score += dt * 100; // скорость прироста очков независима от FPS
    this.speed += dt * 5; // постепенно ускоряем

    // Спавн препятствий
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.obstacles.push(new Obstacle(canvas.width, this.groundY, this.dinoSize * 0.6));
      this.spawnTimer = OBSTACLE_INTERVAL + randRange(-0.3, 0.4);
    }

    // Обновление
    this.dino.update(dt);
    for (let o of this.obstacles) o.update(dt, this.speed);
    this.obstacles = this.obstacles.filter(o => o.x + o.w > 0);

    // Проверка столкновений
    for (let o of this.obstacles) {
      if (rectsIntersect(this.dino, o)) {
        this.end();
        break;
      }
    }
  }

  end() {
    this.running = false;
    this.gameOver = true;
    setHighScore(Math.floor(this.score));
    this.highscore = getHighScore();
  }

  draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // земля
    ctx.strokeStyle = '#ccc';
    ctx.beginPath();
    ctx.moveTo(0, this.groundY);
    ctx.lineTo(canvas.width, this.groundY);
    ctx.stroke();

    this.dino.draw(ctx);
    for (let o of this.obstacles) o.draw(ctx);

    scoreEl.textContent = Math.floor(this.score);
    highscoreEl.textContent = this.highscore;

    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Игра окончена', canvas.width / 2, canvas.height / 2);
      ctx.font = '16px Arial';
      ctx.fillText('Нажмите Старт для новой игры', canvas.width / 2, canvas.height / 2 + 30);
    }
  }
}

// ===================== 5. EXECUTABLE =====================
let game = new Game();
let lastTime = performance.now();

function loop(timestamp) {
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  game.update(dt);
  game.draw();

  if (game.running) requestAnimationFrame(loop);
}

// Контролы
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    game.dino.jump();
  }
  if (e.code === 'Enter' && game.gameOver) {
    game.start();
  }
});

jumpBtn.addEventListener('click', () => game.dino.jump());
restartBtn.addEventListener('click', () => game.start());

// При загрузке показать рекорд
highscoreEl.textContent = getHighScore();
