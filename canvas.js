const starsContainer = document.getElementById('stars');
for (let i = 0; i < 50; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.width = Math.random() * 3 + 1 + 'px';
    star.style.height = star.style.width;
    star.style.animationDelay = Math.random() * 3 + 's';
    starsContainer.appendChild(star);
}

const gameCanvas = document.getElementById('gameCanvas');
const player = document.getElementById('player');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');


let playerPos = 50;
let score = 0;
let lives = 3;
let bullets = [];
let enemies = [];
let gameRunning = true;
let canShoot = true;
let enemySpawnInterval;


document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    if (e.key === 'ArrowLeft' && playerPos > 5) {
        playerPos -= 5;
        player.style.left = playerPos + '%';
    }
    if (e.key === 'ArrowRight' && playerPos < 95) {
        playerPos += 5;
        player.style.left = playerPos + '%';
    }
    if (e.key === ' ' && canShoot) {
        e.preventDefault();
        shoot();
        canShoot = false;
        setTimeout(() => canShoot = true, 300);
    }
    });
    
    function shoot() {
    const bullet = document.createElement('div');
    bullet.className = 'bullet';
    const playerRect = player.getBoundingClientRect();
    const canvasRect = gameCanvas.getBoundingClientRect();
    bullet.style.left = (playerRect.left - canvasRect.left + playerRect.width / 2) + 'px';
    bullet.style.bottom = '60px';
    gameCanvas.appendChild(bullet);
    bullets.push(bullet);
}

function createEnemy() {
    if (!gameRunning) return;
    
    const enemy = document.createElement('div');
    enemy.className = 'enemy';
    enemy.style.left = Math.random() * 90 + 5 + '%';
    enemy.style.top = '-40px';
    gameCanvas.appendChild(enemy);
    enemies.push(enemy);
}

function createExplosion(x, y) {
    const explosion = document.createElement('div');
    explosion.className = 'explosion';
    explosion.style.left = x + 'px';
    explosion.style.top = y + 'px';
    gameCanvas.appendChild(explosion);
    setTimeout(() => explosion.remove(), 500);
}

function checkCollision(rect1, rect2) {
    return !(rect1.right < rect2.left || 
             rect1.left > rect2.right || 
             rect1.bottom < rect2.top || 
             rect1.top > rect2.bottom);
}

function gameLoop() {
    if (!gameRunning) return;
    for (let bIndex = bullets.length - 1; bIndex >= 0; bIndex--) {
        const bullet = bullets[bIndex];
        if (!bullet.parentElement) continue;
        
        const bottom = parseInt(bullet.style.bottom);
        bullet.style.bottom = (bottom + 8) + 'px';
        
        if (bottom > 600) {
            bullet.remove();
            bullets.splice(bIndex, 1);
            continue;
        }
    
        const bulletRect = bullet.getBoundingClientRect();
        for (let eIndex = enemies.length - 1; eIndex >= 0; eIndex--) {
            const enemy = enemies[eIndex];
            if (!enemy.parentElement) continue;
            
            const enemyRect = enemy.getBoundingClientRect();
            if (checkCollision(bulletRect, enemyRect)) {
                createExplosion(enemyRect.left, enemyRect.top);
                bullet.remove();
                enemy.remove();
                bullets.splice(bIndex, 1);
                enemies.splice(eIndex, 1);
                score += 10;
                scoreElement.textContent = score;
                break;
            }
        }
    }

    for (let index = enemies.length - 1; index >= 0; index--) {
        const enemy = enemies[index];
        if (!enemy.parentElement) continue;
        
        const top = parseInt(enemy.style.top);
        enemy.style.top = (top + 2) + 'px';
        
        if (top > 600) {
            enemy.remove();
            enemies.splice(index, 1);
            continue;
        }

        const enemyRect = enemy.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();
        if (checkCollision(enemyRect, playerRect)) {
            createExplosion(enemyRect.left, enemyRect.top);
            enemy.remove();
            enemies.splice(index, 1);
            lives--;
            livesElement.textContent = lives;
            if (lives <= 0) {
                endGame();
                return;
            }
        }
    }
    requestAnimationFrame(gameLoop);
}

function endGame() {
    gameRunning = false;
    clearInterval(enemySpawnInterval);
    bullets.forEach(b => {
        if (b.parentElement) b.remove();
    });
    enemies.forEach(e => {
        if (e.parentElement) e.remove();
    });
    bullets = [];
    enemies = [];
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
}

function restartGame() {
    score = 0;
    lives = 3;
    playerPos = 50;
    bullets = [];
    enemies = [];
    gameRunning = true;

    scoreElement.textContent = score;
    livesElement.textContent = lives;
    player.style.left = '50%';
    gameOverElement.style.display = 'none';
    
   
    document.querySelectorAll('.bullet').forEach(b => b.remove());
    document.querySelectorAll('.enemy').forEach(e => e.remove());
    document.querySelectorAll('.explosion').forEach(e => e.remove());
    
   
    enemySpawnInterval = setInterval(createEnemy, 1500);
    
    gameLoop();
}

enemySpawnInterval = setInterval(createEnemy, 1500);
gameLoop();