class EmotionGarden {
    constructor() {
        this.currentLevel = 1;
        this.flowers = 0;
        this.emotivity = 100;
        this.currentPhase = 'emotion';
        this.currentEmotion = '';
        this.currentFriend = '';
        this.playerPosition = { x: 50, y: 50 };
        this.keys = {};
        this.selectedSeed = null;
        this.followingSeed = null;
        this.obstacles = [];
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        this.isDragging = false;
        
        this.emotions = {
            alegria: { face: '😊', name: 'Alegría' },
            tristeza: { face: '😢', name: 'Tristeza' },
            enojo: { face: '😠', name: 'Enojo' },
            miedo: { face: '😨', name: 'Miedo' },
            calma: { face: '😌', name: 'Calma' },
            sorpresa: { face: '😲', name: 'Sorpresa' }
        };

        this.obstacleTypes = ['🕷️', '🐍', '⚡', '🔥', '💀', '🦂'];

        this.friends = [
            { name: 'Oruga Tina', character: '🐛' },
            { name: 'Conejo Beto', character: '🐰' },
            { name: 'Mariposa Luna', character: '🦋' },
            { name: 'Ardilla Nora', character: '🐿️' },
            { name: 'Pájaro Pío', character: '🐦' }
        ];

        this.situations = {
            tristeza: {
                text: "está triste porque perdió su juguete favorito.",
                decisions: {
                    good: "Buscaré el juguete junto con mi amigo",
                    neutral: "Le diré que no llore",
                    bad: "Me reiré de mi amigo"
                }
            },
            alegria: {
                text: "está muy feliz porque encontró una flor hermosa.",
                decisions: {
                    good: "Me alegraré con mi amigo y celebraremos juntos",
                    neutral: "Le diré que está bien",
                    bad: "Le quitaré la flor"
                }
            },
            enojo: {
                text: "está enojado porque alguien rompió su casa.",
                decisions: {
                    good: "Lo ayudaré a construir una casa nueva",
                    neutral: "Le diré que se calme",
                    bad: "Me enojaré también"
                }
            },
            miedo: {
                text: "tiene miedo porque escuchó un ruido extraño.",
                decisions: {
                    good: "Lo acompañaré para que no tenga miedo",
                    neutral: "Le diré que no pasa nada",
                    bad: "Lo asustaré más"
                }
            },
            calma: {
                text: "está muy tranquilo disfrutando del sol.",
                decisions: {
                    good: "Me sentaré a su lado a disfrutar también",
                    neutral: "Lo saludaré y seguiré mi camino",
                    bad: "Haré ruido para molestarlo"
                }
            },
            sorpresa: {
                text: "está sorprendido porque vio algo increíble.",
                decisions: {
                    good: "Le preguntaré qué vio y compartiré su sorpresa",
                    neutral: "Lo miraré con curiosidad",
                    bad: "Me burlaré de su sorpresa"
                }
            }
        };

        this.init();
    }

    init() {
        this.createObstacles();
        this.positionSeedsRandomly();
        this.bindEvents();
        this.startNewLevel();
        this.gameLoop();
    }

    createObstacles() {
        const obstaclesContainer = document.getElementById('obstacles');
        const garden = document.getElementById('garden');
        
        setTimeout(() => {
            const gardenRect = garden.getBoundingClientRect();
            const gardenWidth = gardenRect.width - 100;
            const gardenHeight = gardenRect.height - 100;
            
            obstaclesContainer.innerHTML = '';
            this.obstacles = [];
            
            const numObstacles = 5 + Math.floor(Math.random() * 4);
            
            for (let i = 0; i < numObstacles; i++) {
                const obstacle = document.createElement('div');
                obstacle.className = 'obstacle';
                obstacle.textContent = this.obstacleTypes[Math.floor(Math.random() * this.obstacleTypes.length)];
                
                const x = 50 + Math.random() * (gardenWidth - 100);
                const y = 50 + Math.random() * (gardenHeight - 100);
                
                obstacle.style.left = x + 'px';
                obstacle.style.top = y + 'px';
                
                obstaclesContainer.appendChild(obstacle);
                this.obstacles.push({ element: obstacle, x, y });
            }
        }, 100);
    }

    bindEvents() {
        if (!this.isMobile) {
            document.addEventListener('keydown', (e) => {
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                    e.preventDefault();
                }
                
                if (!this.keys[e.key]) {
                    this.keys[e.key] = true;
                    if (e.key === ' ') {
                        this.handleSpaceKey();
                    }
                }
            });
            
            document.addEventListener('keyup', (e) => {
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                    e.preventDefault();
                }
                this.keys[e.key] = false;
            });
        } else {
            this.bindMobileEvents();
        }

        document.querySelectorAll('.seed').forEach(seed => {
            if (!this.isMobile) {
                seed.addEventListener('click', (e) => this.handleSeedClick(e));
            } else {
                seed.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.handleSeedClick(e);
                });
            }
        });

        document.querySelectorAll('.decision-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.makeDecision(e));
        });

        document.getElementById('next-level').addEventListener('click', () => {
            this.startNewLevel();
        });
    }
    
    bindMobileEvents() {
        const player = document.getElementById('emotin-character');
        const garden = document.getElementById('garden');
        
        player.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.isDragging = true;
            const touch = e.touches[0];
            this.lastTouch = { x: touch.clientX, y: touch.clientY };
        });
        
        document.addEventListener('touchmove', (e) => {
            if (!this.isDragging) return;
            e.preventDefault();
            
            const touch = e.touches[0];
            const gardenRect = garden.getBoundingClientRect();
            
            const newX = touch.clientX - gardenRect.left - 25;
            const newY = touch.clientY - gardenRect.top - 25;
            
            const boundedX = Math.max(20, Math.min(newX, gardenRect.width - 80));
            const boundedY = Math.max(20, Math.min(newY, gardenRect.height - 80));
            
            this.playerPosition.x = boundedX;
            this.playerPosition.y = boundedY;
            
            player.style.left = boundedX + 'px';
            player.style.top = boundedY + 'px';
            
            this.checkObstacleCollisions();
            this.updateFollowingSeed();
        });
        
        document.addEventListener('touchend', (e) => {
            this.isDragging = false;
        });
        
        // Toque en cualquier parte del jardín para soltar semilla
        garden.addEventListener('touchend', (e) => {
            if (this.followingSeed && !this.isDragging) {
                e.preventDefault();
                this.dropSeed();
            }
        });
    }
    
    handleSeedClick(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (this.followingSeed) {
            // Si ya tiene una semilla, la suelta
            this.dropSeed();
        } else {
            // Si no tiene semilla, toma una
            const seed = event.target;
            if (!seed.classList.contains('taken')) {
                this.selectedSeed = seed.dataset.emotion;
                seed.classList.add('taken');
                
                const followingSeed = document.getElementById('following-seed');
                followingSeed.textContent = seed.textContent;
                followingSeed.classList.remove('hidden');
                this.followingSeed = followingSeed;
            }
        }
    }

    gameLoop() {
        this.updatePlayerMovement();
        requestAnimationFrame(() => this.gameLoop());
    }

    updatePlayerMovement() {
        if (this.isMobile && this.isDragging) return;
        
        const player = document.getElementById('emotin-character');
        const garden = document.getElementById('garden');
        const speed = 4;
        
        let newX = this.playerPosition.x;
        let newY = this.playerPosition.y;
        
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            newX -= speed;
        }
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            newX += speed;
        }
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) {
            newY -= speed;
        }
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) {
            newY += speed;
        }
        
        const gardenRect = garden.getBoundingClientRect();
        newX = Math.max(20, Math.min(newX, gardenRect.width - 80));
        newY = Math.max(20, Math.min(newY, gardenRect.height - 80));
        
        this.playerPosition.x = newX;
        this.playerPosition.y = newY;
        
        player.style.left = newX + 'px';
        player.style.top = newY + 'px';
        
        this.checkObstacleCollisions();
        this.updateFollowingSeed();
    }
    
    checkObstacleCollisions() {
        const playerRect = {
            x: this.playerPosition.x,
            y: this.playerPosition.y,
            width: 50,
            height: 50
        };
        
        this.obstacles.forEach(obstacle => {
            const obstacleRect = {
                x: obstacle.x,
                y: obstacle.y,
                width: 40,
                height: 40
            };
            
            if (this.isColliding(playerRect, obstacleRect)) {
                this.hitObstacle(obstacle);
            }
        });
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    hitObstacle(obstacle) {
        if (!obstacle.element.classList.contains('hit')) {
            obstacle.element.classList.add('hit');
            this.emotivity = Math.max(0, this.emotivity - 10);
            this.updateEmotivityDisplay();
            
            setTimeout(() => {
                obstacle.element.classList.remove('hit');
            }, 500);
            
            if (this.emotivity <= 0) {
                this.gameOver();
            }
        }
    }
    
    updateEmotivityDisplay() {
        const emotivityElement = document.getElementById('emotivity');
        emotivityElement.textContent = this.emotivity;
        
        if (this.emotivity <= 30) {
            emotivityElement.classList.add('emotivity-low');
        } else {
            emotivityElement.classList.remove('emotivity-low');
        }
    }
    
    gameOver() {
        alert('¡Oh no! Emotín perdió toda su emotividad. ¡Inténtalo de nuevo!');
        this.emotivity = 100;
        this.updateEmotivityDisplay();
        this.startNewLevel();
    }
    
    handleSpaceKey() {
        if (this.followingSeed) {
            this.dropSeed();
        } else {
            this.pickupNearestSeed();
        }
    }
    
    pickupNearestSeed() {
        const seeds = document.querySelectorAll('.seed:not(.taken)');
        let nearestSeed = null;
        let minDistance = 80;
        
        seeds.forEach(seed => {
            const rect = seed.getBoundingClientRect();
            const playerRect = document.getElementById('emotin-character').getBoundingClientRect();
            
            const distance = Math.sqrt(
                Math.pow(rect.left - playerRect.left, 2) + 
                Math.pow(rect.top - playerRect.top, 2)
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                nearestSeed = seed;
            }
        });
        
        if (nearestSeed) {
            this.selectedSeed = nearestSeed.dataset.emotion;
            nearestSeed.classList.add('taken');
            
            const followingSeed = document.getElementById('following-seed');
            followingSeed.textContent = nearestSeed.textContent;
            followingSeed.classList.remove('hidden');
            this.followingSeed = followingSeed;
        }
    }
    
    updateFollowingSeed() {
        if (this.followingSeed) {
            const offsetX = -30;
            const offsetY = -30;
            
            this.followingSeed.style.left = (this.playerPosition.x + offsetX) + 'px';
            this.followingSeed.style.top = (this.playerPosition.y + offsetY) + 'px';
        }
    }
    
    dropSeed() {
        if (!this.followingSeed) return;
        
        const friendRect = document.getElementById('friend-character').getBoundingClientRect();
        const playerRect = document.getElementById('emotin-character').getBoundingClientRect();
        
        const distance = Math.sqrt(
            Math.pow(friendRect.left - playerRect.left, 2) + 
            Math.pow(friendRect.top - playerRect.top, 2)
        );
        
        if (distance < (this.isMobile ? 120 : 100)) {
            this.deliverSeedToFriend();
        } else {
            this.returnSeed();
        }
    }
    
    deliverSeedToFriend() {
        const friendChar = document.getElementById('friend-character');
        
        if (this.selectedSeed === this.currentEmotion) {
            friendChar.classList.add('happy');
            document.getElementById('friend-face').textContent = '😊';
            
            setTimeout(() => {
                friendChar.classList.remove('happy');
                this.correctEmotionSelected();
            }, 1500);
        } else {
            this.wrongEmotionSelected();
            this.returnSeed();
        }
        
        this.clearFollowingSeed();
    }
    
    returnSeed() {
        if (this.selectedSeed) {
            const originalSeed = document.querySelector(`[data-emotion="${this.selectedSeed}"]`);
            originalSeed.classList.remove('taken');
        }
        this.clearFollowingSeed();
    }
    
    clearFollowingSeed() {
        if (this.followingSeed) {
            this.followingSeed.classList.add('hidden');
            this.followingSeed = null;
        }
        this.selectedSeed = null;
    }

    positionSeedsRandomly() {
        const garden = document.getElementById('garden');
        
        setTimeout(() => {
            const gardenRect = garden.getBoundingClientRect();
            const seeds = document.querySelectorAll('.seed');
            
            seeds.forEach(seed => {
                const x = 60 + Math.random() * (gardenRect.width - 200);
                const y = 60 + Math.random() * (gardenRect.height - 200);
                
                seed.style.left = x + 'px';
                seed.style.top = y + 'px';
            });
        }, 100);
    }
    
    startNewLevel() {
        this.currentPhase = 'emotion';
        this.showEmotionPhase();
        this.generateRandomSituation();
        this.hideElement('decision-phase');
        this.hideElement('feedback');
        this.resetSeeds();
        
        this.playerPosition = { x: 50, y: 50 };
        const player = document.getElementById('emotin-character');
        player.style.left = '50px';
        player.style.top = '50px';
        
        this.createObstacles();
        this.positionSeedsRandomly();
    }

    generateRandomSituation() {
        const emotionKeys = Object.keys(this.emotions);
        this.currentEmotion = emotionKeys[Math.floor(Math.random() * emotionKeys.length)];
        
        const randomFriend = this.friends[Math.floor(Math.random() * this.friends.length)];
        this.currentFriend = randomFriend.name;

        document.getElementById('friend-face').textContent = this.emotions[this.currentEmotion].face;
        document.getElementById('friend-name').textContent = randomFriend.name;
        document.getElementById('emotion-question').textContent = 
            `¡Mira! ${randomFriend.name} tiene esta carita. ¿Qué Semilla de Emoción necesita?`;
    }

    correctEmotionSelected() {
        this.showSparkles();
        this.playSound('correct');
        
        setTimeout(() => {
            this.showDecisionPhase();
        }, 1000);
    }

    wrongEmotionSelected() {
        const player = document.getElementById('emotin-character');
        player.style.animation = 'shake 0.5s ease-in-out';
        
        setTimeout(() => {
            player.style.animation = '';
        }, 1000);
    }

    showDecisionPhase() {
        this.currentPhase = 'decision';
        this.hideElement('emotion-phase');
        this.showElement('decision-phase');

        const situationText = `${this.currentFriend} ${this.situations[this.currentEmotion].text}`;
        document.getElementById('situation-text').textContent = situationText;

        const decisions = this.situations[this.currentEmotion].decisions;
        const buttons = document.querySelectorAll('.decision-btn');
        buttons[0].textContent = decisions.good;
        buttons[1].textContent = decisions.neutral;
        buttons[2].textContent = decisions.bad;
    }

    makeDecision(event) {
        const decision = event.target.dataset.decision;
        
        switch(decision) {
            case 'good':
                this.goodDecision();
                break;
            case 'neutral':
                this.neutralDecision();
                break;
            case 'bad':
                this.badDecision();
                break;
        }
    }

    goodDecision() {
        this.flowers++;
        this.updateFlowerCount();
        this.growMoralTree();
        this.addFlowerToGarden();
        
        const feedbackText = `¡Excelente decisión! Ayudar a otros nos hace sentir bien. 
                             ${this.currentFriend} se siente mejor gracias a tu amabilidad. 
                             ¡El jardín ha florecido más!`;
        
        this.showFeedback(feedbackText, 'good');
    }

    neutralDecision() {
        const feedbackText = `Hmm... esa respuesta no está mal, pero ¿podrías hacer algo mejor? 
                             Piensa en cómo te sentirías si fueras ${this.currentFriend}. 
                             ¡Inténtalo de nuevo!`;
        
        this.showFeedback(feedbackText, 'neutral');
        
        setTimeout(() => {
            this.hideElement('feedback');
        }, 3000);
    }

    badDecision() {
        this.dimMoralTree();
        
        const feedbackText = `Oh no... esa decisión lastimó los sentimientos de ${this.currentFriend}. 
                             Es importante ser respetuoso y amable con otros. 
                             El jardín se ve un poco triste. ¡Intentemos ser más bondadosos!`;
        
        this.showFeedback(feedbackText, 'bad');
    }

    showFeedback(text, type) {
        this.hideElement('decision-phase');
        this.showElement('feedback');
        
        document.getElementById('feedback-text').textContent = text;
        
        const feedbackElement = document.getElementById('feedback');
        feedbackElement.className = `feedback-${type}`;
        
        if (type === 'neutral') {
            document.getElementById('next-level').textContent = 'Intentar de nuevo';
        } else {
            document.getElementById('next-level').textContent = 'Continuar';
        }
    }

    updateFlowerCount() {
        document.getElementById('flower-count').textContent = this.flowers;
    }

    growMoralTree() {
        const tree = document.getElementById('moral-tree');
        tree.classList.add('growing');
        
        setTimeout(() => {
            tree.classList.remove('growing');
        }, 1000);
    }

    dimMoralTree() {
        const tree = document.getElementById('moral-tree');
        tree.style.filter = 'grayscale(50%) brightness(0.7)';
        
        setTimeout(() => {
            tree.style.filter = '';
        }, 2000);
    }

    addFlowerToGarden() {
        const garden = document.getElementById('garden-items');
        const flower = document.createElement('div');
        flower.className = 'garden-flower';
        flower.textContent = ['🌸', '🌺', '🌻', '🌷', '🌹'][Math.floor(Math.random() * 5)];
        
        flower.style.left = Math.random() * 80 + 10 + '%';
        flower.style.top = Math.random() * 80 + 10 + '%';
        
        garden.appendChild(flower);
    }

    showSparkles() {
        const gamePanel = document.getElementById('game-panel');
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';
                sparkle.textContent = '✨';
                sparkle.style.left = Math.random() * 100 + '%';
                sparkle.style.top = Math.random() * 100 + '%';
                
                gamePanel.appendChild(sparkle);
                
                setTimeout(() => {
                    sparkle.remove();
                }, 1000);
            }, i * 200);
        }
    }

    playSound(type) {
        console.log(`Playing ${type} sound`);
    }

    showElement(id) {
        document.getElementById(id).classList.remove('hidden');
    }

    hideElement(id) {
        document.getElementById(id).classList.add('hidden');
    }

    showEmotionPhase() {
        this.showElement('emotion-phase');
    }

    resetSeeds() {
        document.querySelectorAll('.seed').forEach(seed => {
            seed.classList.remove('correct', 'taken', 'selected');
            seed.style.animation = '';
        });
        this.clearFollowingSeed();
        
        document.getElementById('friend-character').classList.remove('happy');
        document.getElementById('friend-face').textContent = this.emotions[this.currentEmotion].face;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new EmotionGarden();
});