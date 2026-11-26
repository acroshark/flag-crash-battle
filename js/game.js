// 2025-10-05 13:31 - Archivo game.js inicial para Flag Crash Battle
// 2025-10-05 13:45 - Añadida lógica para mostrar y cambiar banderas aleatoriamente
// 2025-10-28 00:13 - Cambiado el nombre del juego de 'Flag Spinning Battle' a 'Flag Crash Battle'

console.log('Flag Crash Battle - Game Engine Loading...');

class FlagGame {
    constructor() {
        this.playZone = document.querySelector('.play-zone');
        this.changeButton = document.getElementById('btn-3');
        this.sizeUpButton = document.getElementById('btn-1'); // 2025-10-05 15:06 - Botón Power-Up Tamaño
        this.shrinkButton = document.getElementById('btn-2'); // Botón Power-Down
        this.speedUpButton = document.getElementById('btn-5'); // 2025-10-05 21:49 - Botón Incrementar Velocidad
        this.shieldButton = document.getElementById('btn-4'); // Botón para el escudo
        this.tornadoButton = document.getElementById('btn-6'); // 2025-10-29 22:57 - Botón Tornado
        this.sniperButton = document.getElementById('btn-7'); // 2025-10-29 23:01 - Botón Francotirador
        this.iceButton = document.getElementById('btn-8'); // 2025-10-29 23:57 - Botón Cubito de Hielo
        this.flagsOnScreen = [];
        this.bullets = []; // 2025-10-29 23:01 - Array para almacenar rayos activos
        this.powerUps = []; // 2025-10-05 15:06 - Array para almacenar power-ups activos
        this.flagSize = 1; // 1% del área total (reducido a la mitad - 2025-10-05 14:55)
        // 2025-10-05 15:01 - Sistema de física para movimiento y colisiones
        this.maxFlagsCount = 10; // 2025-10-05 22:03 - Número fijo de banderas (cambiado de 4 a 10)
        this.animationId = null;
        this.playZoneWidth = 0; // Se inicializará en startGame
        this.playZoneHeight = 0;
        // 2025-10-05 15:03 - Velocidad constante para todas las banderas
        this.baseSpeed = 2; // Velocidad constante "X"
        // 2025-10-05 15:06 - Parámetros de Power-Up de Tamaño
        // 2025-10-05 15:19 - Cambiado a incremento aditivo para garantizar aumento consistente
        this.sizeIncreaseAbsolute = 0.3; // Incremento absoluto del 30% del tamaño original
        this.maxSizeMultiplier = 2.1; // Máximo 210% del tamaño original
        // 2025-10-05 15:14 - Parámetros de colisión entre banderas grandes y pequeñas
        // 2025-10-05 15:16 - Cambiado a reducción absoluta del 10% del tamaño original
        this.sizeDecreaseAbsolute = 0.1; // Reducción del 10% del tamaño original
        // 2025-10-05 21:09 - Eliminado borderWidth, ya que box-sizing: border-box hace que no sea necesario para la lógica de colisión.
        // 2025-10-05 15:43 - Eliminada la lógica de aumento/reducción de velocidad en colisiones.
        // 2025-10-05 15:43 - Las banderas ahora solo rebotan manteniendo su velocidad.
        // 2025-10-05 21:35 - Estado del juego para manejar victoria
        this.gameActive = true;
        this.winnerMessageElement = null;
        // 2025-10-05 21:55 - Timer y auto-incremento de velocidad
        this.gameStartTime = 0;
        this.timerElement = null;
        this.lastSpeedIncreaseTime = 0;
        this.eliminationMessageElement = null; // 2025-10-05 21:58 - Mensaje de eliminación
        this.lastPowerUpTime = 0; // 2025-10-05 22:03 - Tiempo del último power-up automático
        this.lastPowerDownTime = 0; // Tiempo del último power-down automático
        this.lastShieldPowerUpTime = 0; // Tiempo para el power-up de escudo
        this.lastTrapTime = 0; // 2025-10-29 22:23 - Tiempo del último trap de reducción temporal
        this.lastSniperTime = 0; // 2025-10-29 23:01 - Tiempo del último power-up de francotirador
        this.lastIceTime = 0; // 2025-10-29 23:50 - Tiempo del último cubito de hielo
        this.selectedFlagsForGame = []; // Banderas seleccionadas por el usuario

        // Precargar sonidos
        // Los archivos de sonido no van en el repositorio (ver assets/sounds/LEEME.md):
        // si faltan, cada .play() termina en .catch() y el juego sigue en silencio.
        this.winSound = new Audio('assets/sounds/wins.wav');
        this.collisionSound = new Audio('assets/sounds/colision.wav');
        this.raiseSound = new Audio('assets/sounds/raise.wav');
        this.decreaseSound = new Audio('assets/sounds/decrease.wav');
        this.eliminatedSound = new Audio('assets/sounds/eliminated.wav');
        this.shieldSound = new Audio('assets/sounds/protection.wav');
        
        this.init();
    }
    
    init() {
        this.populateFlagGallery();
        this.setupSelection();

        // Evento para el botón central (cambiar banderas)
        this.changeButton.addEventListener('click', () => this.changeFlags());
        
        // 2025-10-05 15:06 - Evento para crear Power-Up de Tamaño
        this.sizeUpButton.addEventListener('click', () => this.createSizePowerUp());

        // Evento para crear Power-Down de Tamaño
        this.shrinkButton.addEventListener('click', () => this.createSizePowerDown());
        
        // 2025-10-05 21:49 - Evento para incrementar velocidad
        this.speedUpButton.addEventListener('click', () => this.increaseSpeed());

        // Evento para crear Power-Up de Escudo
        this.shieldButton.addEventListener('click', () => this.createShieldPowerUp());
        
        // 2025-10-29 22:57 - Evento para crear Tornado
        this.tornadoButton.addEventListener('click', () => this.createShrinkTrap());
        
        // 2025-10-29 23:01 - Evento para crear Power-Up de Francotirador
        this.sniperButton.addEventListener('click', () => this.createSniperPowerUp());
        
        // 2025-10-29 23:57 - Evento para crear Power-Up de Cubito de Hielo
        this.iceButton.addEventListener('click', () => this.createIceCubePowerUp());
        
        // Las banderas y la animación se inician en startGame para asegurar que el DOM esté listo.
    }
    
    // 2025-10-27 21:52 - Modificado para aceptar banderas a excluir
    getRandomFlags(count, excludeKeys = []) {
        const flagKeys = Object.keys(FLAGS).filter(key => !excludeKeys.includes(key));
        const shuffled = flagKeys.sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count).map(key => ({
            key: key,
            ...FLAGS[key]
        }));
    }
    
    // 2025-10-27 21:52 - Nueva función para obtener banderas seleccionadas + aleatorias
    // 2025-10-27 21:56 - Agregados logs de depuración
    getFlagsForGame() {
        const maxFlags = 10;
        const selectedFlags = [];
        
        console.log('🔍 DEBUG: selectedFlagsForGame =', this.selectedFlagsForGame);
        
        // 1. Añadir banderas seleccionadas por el usuario
        this.selectedFlagsForGame.forEach(flagKey => {
            if (FLAGS[flagKey]) {
                selectedFlags.push({
                    key: flagKey,
                    ...FLAGS[flagKey]
                });
                console.log(`✅ Añadida bandera seleccionada: ${FLAGS[flagKey].name}`);
            }
        });
        
        // 2. Completar con banderas aleatorias si hay menos de 10
        const remainingCount = maxFlags - selectedFlags.length;
        if (remainingCount > 0) {
            const randomFlags = this.getRandomFlags(remainingCount, this.selectedFlagsForGame);
            randomFlags.forEach(flag => {
                console.log(`🎲 Añadida bandera aleatoria: ${flag.name}`);
            });
            selectedFlags.push(...randomFlags);
        }
        
        console.log(`🎯 Banderas para el juego: ${selectedFlags.length} (${this.selectedFlagsForGame.length} seleccionadas + ${remainingCount} aleatorias)`);
        return selectedFlags;
    }
    
    calculateFlagDimensions() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const areaSize = playZoneRect.width * playZoneRect.height;
        const flagArea = areaSize * (this.flagSize / 100);
        
        // 2025-10-27 23:56 - Banderas completamente redondas (circulares)
        const diameter = Math.sqrt(flagArea);
        const width = diameter;
        const height = diameter;
        
        return { width, height };
    }
    
    // 2025-10-05 13:48 - Añadida detección de colisiones para evitar solapamiento
    // 2025-10-05 14:03 - Aumentado margen de seguridad para evitar solapamiento completo
    // 2025-10-05 14:57 - Aumentado margen a 30px para evitar solapamiento
    // 2025-10-05 14:58 - Aumentado margen a 40px para mayor separación
    checkCollision(rect1, rect2, margin = 40) {
        return !(
            rect1.right + margin < rect2.left ||
            rect1.left - margin > rect2.right ||
            rect1.bottom + margin < rect2.top ||
            rect1.top - margin > rect2.bottom
        );
    }
    
    // 2025-10-05 14:03 - Aumentado intentos máximos para mejor distribución
    // 2025-10-05 14:57 - Aumentado a 200 intentos para encontrar mejor posición sin colisión
    getRandomPosition(width, height, existingPositions, maxAttempts = 200) {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const maxX = playZoneRect.width - width;
        const maxY = playZoneRect.height - height;
        
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const position = {
                x: Math.random() * maxX,
                y: Math.random() * maxY,
                width: width,
                height: height
            };
            
            const rect = {
                left: position.x,
                right: position.x + width,
                top: position.y,
                bottom: position.y + height
            };
            
            let hasCollision = false;
            for (const existingPos of existingPositions) {
                if (this.checkCollision(rect, existingPos)) {
                    hasCollision = true;
                    break;
                }
            }
            
            if (!hasCollision) {
                return position;
            }
        }
        
        // 2025-10-05 14:58 - Si no se encuentra posición válida, devolver null en lugar de posición aleatoria
        return null;
    }
    
    // 2025-10-05 14:03 - Ajustado cálculo para dejar más espacio entre banderas
    // 2025-10-05 15:01 - Cambiado a número fijo de banderas
    calculateMaxFlags() {
        return this.maxFlagsCount;
    }
    
    // 2025-10-05 13:48 - Actualizado para evitar solapamiento y repeticiones
    // 2025-10-27 21:52 - Modificado para usar banderas seleccionadas + aleatorias
    showRandomFlags() {
        // Limpiar banderas existentes
        this.clearFlags();
        
        const selectedFlags = this.getFlagsForGame();
        const { width, height } = this.calculateFlagDimensions();
        
        const existingPositions = [];
        
        // 2025-10-05 14:58 - Solo agregar banderas si se encuentra posición válida sin colisiones
        // 2025-10-05 15:01 - Añadidas propiedades de velocidad para física de movimiento
        selectedFlags.forEach(flag => {
            const position = this.getRandomPosition(width, height, existingPositions);
            
            // Solo crear la bandera si se encontró una posición válida
            if (position !== null) {
                const flagElement = document.createElement('div');
                flagElement.className = 'flag';
                
                // Guardar posición para evitar colisiones con siguientes banderas
                existingPositions.push({
                    left: position.x,
                    right: position.x + width,
                    top: position.y,
                    bottom: position.y + height
                });
                
                flagElement.style.width = `${width}px`;
                flagElement.style.height = `${height}px`;
                flagElement.style.left = `${position.x}px`;
                flagElement.style.top = `${position.y}px`;
                
                flagElement.innerHTML = flag.svg;
                flagElement.title = flag.name;
                
                // Propiedades de física para movimiento
                // 2025-10-05 15:03 - Velocidad constante con dirección aleatoria
                const angle = Math.random() * Math.PI * 2; // Ángulo aleatorio
                flagElement.physics = {
                    x: position.x,
                    y: position.y,
                    vx: Math.cos(angle) * this.baseSpeed, // Velocidad X normalizada
                    vy: Math.sin(angle) * this.baseSpeed, // Velocidad Y normalizada
                    speed: this.baseSpeed, // 2025-10-05 15:49 - Guardar velocidad para mantenerla constante
                    width: width,
                    height: height,
                    originalWidth: width, // 2025-10-05 15:06 - Tamaño original "T"
                    originalHeight: height,
                    sizeMultiplier: 1.0, // Multiplicador actual de tamaño
                    isShielded: false, // Propiedad para el escudo
                };
                
                this.playZone.appendChild(flagElement);
                this.flagsOnScreen.push(flagElement);
            }
        });
        
        console.log(`Showing ${selectedFlags.length} flags without overlap`);
        // 2025-10-27 22:22 - Log detallado de las banderas mostradas
        console.log('📍 Banderas mostradas en pantalla:');
        selectedFlags.forEach((flag, index) => {
            console.log(`  ${index + 1}. ${flag.name} (key: ${flag.key})`);
        });
    }

    populateFlagGallery() {
        const gallery = document.getElementById('flag-gallery');
        for (const key in FLAGS) {
            const flagData = FLAGS[key];
            const flagElement = document.createElement('div');
            flagElement.className = 'gallery-flag';
            flagElement.dataset.key = key;
            flagElement.innerHTML = flagData.svg;
            flagElement.title = flagData.name;
            gallery.appendChild(flagElement);
        }
    }

    setupSelection() {
        const selectionBar = document.getElementById('selection-bar');
        for (let i = 0; i < 10; i++) {
            const slot = document.createElement('div');
            slot.className = 'selection-slot';
            slot.dataset.index = i;
            selectionBar.appendChild(slot);
        }

        const gallery = document.getElementById('flag-gallery');
        gallery.addEventListener('click', (event) => {
            console.log('🖱️ Clic en galería detectado, target:', event.target);
            const galleryFlag = event.target.closest('.gallery-flag');
            console.log('🖱️ Elemento bandera encontrado:', galleryFlag);
            if (galleryFlag && this.selectedFlagsForGame.length < 10) {
                const flagKey = galleryFlag.dataset.key;
                console.log('🖱️ Flag key extraída:', flagKey);
                this.addFlagToSelection(flagKey);
            }
        });

        selectionBar.addEventListener('click', (event) => {
            const selectionSlot = event.target.closest('.selection-slot');
            if (selectionSlot && selectionSlot.innerHTML !== '') {
                const flagIndex = parseInt(selectionSlot.dataset.index, 10);
                this.removeFlagFromSelection(flagIndex);
            }
        });
    }

    // 2025-10-27 22:22 - Agregado log de depuración para ver qué key se está añadiendo
    addFlagToSelection(flagKey) {
        if (this.selectedFlagsForGame.length >= 10) return;

        console.log('🔵 Añadiendo bandera a selección:', flagKey);
        this.selectedFlagsForGame.push(flagKey);
        console.log('🔵 Estado actual selectedFlagsForGame:', this.selectedFlagsForGame);
        this.redrawSelectionBar();
    }

    removeFlagFromSelection(index) {
        if (index < 0 || index >= this.selectedFlagsForGame.length) return;

        this.selectedFlagsForGame.splice(index, 1);
        this.redrawSelectionBar();
    }

    redrawSelectionBar() {
        const slots = document.querySelectorAll('.selection-slot');
        slots.forEach(slot => {
            slot.innerHTML = ''; // Limpiar todos los slots
        });

        this.selectedFlagsForGame.forEach((flagKey, index) => {
            const slot = document.querySelector(`.selection-slot[data-index='${index}']`);
            if (slot) {
                const flagData = FLAGS[flagKey];
                slot.innerHTML = flagData.svg;
            }
        });
    }
    
    clearFlags() {
        this.flagsOnScreen.forEach(flag => flag.remove());
        this.flagsOnScreen = [];
    }
    
    // 2025-10-05 15:01 - Detener animación cuando sea necesario
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    // 2025-10-27 22:22 - Agregado log para verificar estado de selección
    changeFlags() {
        console.log('🔄 changeFlags() llamado');
        console.log('🔄 selectedFlagsForGame antes de cambiar:', this.selectedFlagsForGame);
        
        // Reiniciar el temporizador
        this.gameStartTime = Date.now();
        this.lastSpeedIncreaseTime = 0;
        this.lastPowerDownTime = 0;
        this.lastPowerUpTime = 0;
        this.lastShieldPowerUpTime = 0; // Reiniciar contador de escudos
        this.lastTrapTime = 0; // 2025-10-29 22:23 - Reiniciar contador de traps
        this.lastSniperTime = 0; // 2025-10-29 23:01 - Reiniciar contador de francotirador
        this.lastIceTime = 0; // 2025-10-29 23:50 - Reiniciar contador de cubito de hielo

        // Efecto de transición al cambiar
        this.flagsOnScreen.forEach(flag => {
            flag.style.opacity = '0';
        });
        
        setTimeout(() => {
            this.showRandomFlags();
        }, 300);
    }
    
    // 2025-10-05 21:33 - Método para iniciar el juego después de que el DOM esté completamente renderizado.
    // 2025-10-27 22:22 - Agregado log para verificar estado de selección al inicio
    startGame() {
        console.log('🎮 startGame() llamado');
        console.log('🎮 selectedFlagsForGame al iniciar:', this.selectedFlagsForGame);
        
        // Obtener dimensiones AHORA para garantizar que no sean 0.
        this.playZoneWidth = this.playZone.offsetWidth;
        this.playZoneHeight = this.playZone.offsetHeight;

        // 2025-10-05 21:55 - Crear timer
        this.createTimer();
        this.gameStartTime = Date.now();
        this.lastSpeedIncreaseTime = 0;

        // Ahora que tenemos dimensiones, mostramos las banderas y empezamos a animar.
        this.showRandomFlags();
        this.startAnimation();
        console.log('Flag Crash Battle - Game started with correct dimensions!');
    }

    // 2025-10-05 15:01 - Sistema de animación y física para movimiento de banderas
    startAnimation() {
        const animate = () => {
            this.updatePhysics();
            this.animationId = requestAnimationFrame(animate);
        };
        animate();
    }
    
    // 2025-10-05 21:22 - Física REESCRITA para ser correcta, robusta y definitiva.
    updatePhysics() {
        // 1. Mover todas las banderas según su velocidad
        this.flagsOnScreen.forEach(flag => {
            if (flag.physics) {
                flag.physics.x += flag.physics.vx;
                flag.physics.y += flag.physics.vy;
            }
        });

        // Array para marcar banderas que necesitan reducir tamaño DESPUÉS del loop de física
        const flagsToShrink = [];

        // 2. Resolver colisiones de forma iterativa para mayor estabilidad
        const iterations = 5;
        for (let i = 0; i < iterations; i++) {
            // Colisiones con las paredes
            // 2025-10-27 23:56 - Añadida aleatoriedad del 0.5% en rebotes con paredes
            this.flagsOnScreen.forEach(flag => {
                if (!flag.physics) return;
                const p = flag.physics;
                const randomFactor = 0.995 + Math.random() * 0.01; // 0.995 a 1.005 (±0.5%)
                if (p.x < 0) { p.x = 0; p.vx *= -1 * randomFactor; }
                if (p.x + p.width > this.playZoneWidth) { p.x = this.playZoneWidth - p.width; p.vx *= -1 * randomFactor; }
                if (p.y < 0) { p.y = 0; p.vy *= -1 * randomFactor; }
                if (p.y + p.height > this.playZoneHeight) { p.y = this.playZoneHeight - p.height; p.vy *= -1 * randomFactor; }
            });

            // Colisiones entre banderas
            for (let j = 0; j < this.flagsOnScreen.length; j++) {
                for (let k = j + 1; k < this.flagsOnScreen.length; k++) {
                    const flag1 = this.flagsOnScreen[j];
                    const flag2 = this.flagsOnScreen[k];
                    if (flag1.physics && flag2.physics && this.checkPhysicsCollision(flag1.physics, flag2.physics)) {
                        // 2025-10-27 23:14 - Reproducir sonido de colisión siempre que ocurra una colisión
                        this.collisionSound.cloneNode().play().catch(() => {});
                        this.resolveCollision(flag1.physics, flag2.physics);
                        // MARCAR banderas para reducir tamaño solo en la primera iteración
                        if (i === 0) {
                            if (flag1.physics.sizeMultiplier > flag2.physics.sizeMultiplier) {
                                if (!flag2.justGotPowerUp && !flagsToShrink.includes(flag2)) {
                                    flagsToShrink.push(flag2);
                                }
                            } else if (flag2.physics.sizeMultiplier > flag1.physics.sizeMultiplier) {
                                if (!flag1.justGotPowerUp && !flagsToShrink.includes(flag1)) {
                                    flagsToShrink.push(flag1);
                                }
                            }
                        }
                    }
                }
            }
        }

        // 3. AHORA aplicar los efectos de tamaño DESPUÉS de que todas las colisiones estén resueltas
        flagsToShrink.forEach(flag => {
            this.applyShrinkEffect(flag.physics, flag);
        });

        // 4. Actualizar elementos visuales
        this.updatePowerUps();
        this.updateBullets(); // 2025-10-29 23:01 - Actualizar rayos de francotirador
        this.flagsOnScreen.forEach(flag => {
            if (flag.physics) {
                flag.style.left = `${flag.physics.x}px`;
                flag.style.top = `${flag.physics.y}px`;
            }
        });

        // 5. Limpiar banderas marcadas para eliminación
        this.flagsOnScreen = this.flagsOnScreen.filter(flag => {
            if (flag.markedForDeletion) {
                flag.remove();
                return false;
            }
            return true;
        });

        // 6. Comprobar colisiones con power-ups
        this.checkPowerUpCollisions();

        // 7. Verificar condición de victoria (2025-10-05 21:35)
        this.checkVictory();

        // 8. Actualizar timer y auto-incremento de velocidad (2025-10-05 21:55)
        if (this.gameActive) {
            this.updateTimer();
        }
    }
    
    // 2025-10-05 21:12 - Lógica de colisión AABB (Axis-Aligned Bounding Box) estándar.
    checkPhysicsCollision(p1, p2) {
        return p1.x < p2.x + p2.width &&
               p1.x + p1.width > p2.x &&
               p1.y < p2.y + p2.height &&
               p1.y + p1.height > p2.y;
    }

    // 2025-10-05 21:20 - Función FINAL Y CORRECTA para resolver colisiones con un modelo simple y estable.
    resolveCollision(p1, p2) {
        const dx = (p1.x + p1.width / 2) - (p2.x + p2.width / 2);
        const dy = (p1.y + p1.height / 2) - (p2.y + p2.height / 2);

        const combinedHalfWidths = (p1.width + p2.width) / 2;
        const combinedHalfHeights = (p1.height + p2.height) / 2;

        const overlapX = combinedHalfWidths - Math.abs(dx);
        const overlapY = combinedHalfHeights - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
            // 2025-10-27 23:56 - Añadida aleatoriedad del 0.5% en rebotes entre banderas
            const randomFactor1 = 0.995 + Math.random() * 0.01; // 0.995 a 1.005 (±0.5%)
            const randomFactor2 = 0.995 + Math.random() * 0.01;
            
            // Separar por el eje de menor solapamiento (MTV)
            if (overlapX < overlapY) {
                // --- Colisión en el eje X ---
                const separation = dx > 0 ? overlapX : -overlapX;
                p1.x += separation / 2;
                p2.x -= separation / 2;
                // Rebote con aleatoriedad
                const tempVx = p1.vx;
                p1.vx = p2.vx * randomFactor1;
                p2.vx = tempVx * randomFactor2;
            } else {
                // --- Colisión en el eje Y ---
                const separation = dy > 0 ? overlapY : -overlapY;
                p1.y += separation / 2;
                p2.y -= separation / 2;
                // Rebote con aleatoriedad
                const tempVy = p1.vy;
                p1.vy = p2.vy * randomFactor1;
                p2.vy = tempVy * randomFactor2;
            }
        }
    }

    // 2025-10-29 22:35 - Resolver colisión con el trap (objeto estático)
    resolveTrapCollision(flagPhysics, trapRect) {
        const dx = (flagPhysics.x + flagPhysics.width / 2) - (trapRect.x + trapRect.width / 2);
        const dy = (flagPhysics.y + flagPhysics.height / 2) - (trapRect.y + trapRect.height / 2);

        const combinedHalfWidths = (flagPhysics.width + trapRect.width) / 2;
        const combinedHalfHeights = (flagPhysics.height + trapRect.height) / 2;

        const overlapX = combinedHalfWidths - Math.abs(dx);
        const overlapY = combinedHalfHeights - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
            const randomFactor = 0.995 + Math.random() * 0.01; // 0.995 a 1.005 (±0.5%)
            
            // Separar por el eje de menor solapamiento (MTV)
            if (overlapX < overlapY) {
                // --- Colisión en el eje X ---
                const separation = dx > 0 ? overlapX : -overlapX;
                flagPhysics.x += separation; // Solo mover la bandera, el trap es estático
                // Invertir velocidad X con aleatoriedad
                flagPhysics.vx *= -1 * randomFactor;
            } else {
                // --- Colisión en el eje Y ---
                const separation = dy > 0 ? overlapY : -overlapY;
                flagPhysics.y += separation; // Solo mover la bandera, el trap es estático
                // Invertir velocidad Y con aleatoriedad
                flagPhysics.vy *= -1 * randomFactor;
            }
        }
    }
    
    // 2025-10-05 15:06 - Crear Power-Up de Tamaño en posición aleatoria
    // 2025-10-05 15:10 - Añadida verificación para no crear sobre banderas
    // 2025-10-05 15:12 - Simplificado para buscar solo espacio vacío sin margen
    createSizePowerUp() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const powerUpSize = 40; // Tamaño del power-up
        
        // 2025-10-28 01:20 - Simplificado: siempre crear power-up sin verificar colisión
        // Esto garantiza que los power-ups aparezcan siempre, incluso con banderas grandes
        const x = Math.random() * (playZoneRect.width - powerUpSize);
        const y = Math.random() * (playZoneRect.height - powerUpSize);
        
        // Crear elemento visual del power-up
        const powerUpElement = document.createElement('div');
        powerUpElement.className = 'power-up size-up';
        powerUpElement.style.position = 'absolute';
        powerUpElement.style.left = `${x}px`;
        powerUpElement.style.top = `${y}px`;
        powerUpElement.style.width = `${powerUpSize}px`;
        powerUpElement.style.height = `${powerUpSize}px`;
        powerUpElement.style.backgroundColor = '#00AEEF'; // Azul brillante
        powerUpElement.style.border = '2px solid #FFEB3B'; // Borde amarillo luminoso
        powerUpElement.style.borderRadius = '50%'; // Forma redonda
        powerUpElement.style.boxShadow = '0 0 15px #00AEEF, 0 0 30px #FFEB3B'; // Resplandor azul y amarillo
        powerUpElement.style.zIndex = '10';
        powerUpElement.style.display = 'flex';
        powerUpElement.style.alignItems = 'center';
        powerUpElement.style.justifyContent = 'center';
        powerUpElement.innerHTML = `
            <div style="position: relative; width: 100%; height: 100%; font-size: 9px; font-weight: bold; color: black;">
                <span style="position: absolute; top: 3px; left: 50%; transform: translateX(-50%) scale(1.5, 1);">▲</span>
                <span style="position: absolute; bottom: 3px; left: 50%; transform: translateX(-50%) scale(1.5, 1);">▼</span>
                <span style="position: absolute; top: 50%; left: 3px; transform: translateY(-50%);">◀</span>
                <span style="position: absolute; top: 50%; right: 3px; transform: translateY(-50%);">▶</span>
            </div>
        `;
        
        this.playZone.appendChild(powerUpElement);
        
        // Guardar datos del power-up
        this.powerUps.push({
            element: powerUpElement,
            type: 'size-up', // Tipo de power-up
            x: x,
            y: y,
            size: powerUpSize,
            scale: 1.0, // Para animación de crecimiento
            scaleDirection: 1 // 1 = creciendo, -1 = encogiendo
        });
        
        console.log('Size Power-Up created at', { x, y });
    }
    
    createSizePowerDown() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const powerUpSize = 40; // Tamaño del power-up
        
        // 2025-10-28 01:20 - Simplificado: siempre crear power-up sin verificar colisión
        // Esto garantiza que los power-ups aparezcan siempre, incluso con banderas grandes
        const x = Math.random() * (playZoneRect.width - powerUpSize);
        const y = Math.random() * (playZoneRect.height - powerUpSize);
        const powerUpElement = document.createElement('div');
        powerUpElement.className = 'power-up size-down';
        powerUpElement.style.position = 'absolute';
        powerUpElement.style.left = `${x}px`;
        powerUpElement.style.top = `${y}px`;
        powerUpElement.style.width = `${powerUpSize}px`;
        powerUpElement.style.height = `${powerUpSize}px`;
        powerUpElement.style.backgroundColor = '#E30A17'; // Rojo
        powerUpElement.style.border = '2px solid #FFC107'; // Borde amarillo
        powerUpElement.style.borderRadius = '50%';
        powerUpElement.style.boxShadow = '0 0 15px #E30A17, 0 0 30px #FFC107';
        powerUpElement.style.zIndex = '10';
        powerUpElement.style.display = 'flex';
        powerUpElement.style.alignItems = 'center';
        powerUpElement.style.justifyContent = 'center';
        powerUpElement.innerHTML = `
            <div style="position: relative; width: 100%; height: 100%; font-size: 9px; font-weight: bold; color: black;">
                <span style="position: absolute; top: 3px; left: 50%; transform: translateX(-50%) scale(1.5, 1);">▼</span>
                <span style="position: absolute; bottom: 3px; left: 50%; transform: translateX(-50%) scale(1.5, 1);">▲</span>
                <span style="position: absolute; top: 50%; left: 3px; transform: translateY(-50%);">▶</span>
                <span style="position: absolute; top: 50%; right: 3px; transform: translateY(-50%);">◀</span>
            </div>
        `;

        this.playZone.appendChild(powerUpElement);

        this.powerUps.push({
            element: powerUpElement,
            type: 'size-down',
            x: x,
            y: y,
            size: powerUpSize,
            scale: 1.0,
            scaleDirection: 1
        });

        console.log('Size Power-Down created at', { x, y });
    }

    // 2025-10-05 15:06 - Actualizar animación de power-ups (efecto de crecimiento pulsante)
    // 2025-10-29 22:48 - Los traps se mueven en lugar de latir
    updatePowerUps() {
        const now = Date.now();
        
        this.powerUps.forEach(powerUp => {
            if (powerUp.type === 'shrink-trap') {
                // 2025-10-29 22:48 - Mover el trap
                powerUp.x += powerUp.vx;
                powerUp.y += powerUp.vy;
                
                // Rebotar en las paredes
                const randomFactor = 0.995 + Math.random() * 0.01;
                if (powerUp.x < 0) { powerUp.x = 0; powerUp.vx *= -1 * randomFactor; }
                if (powerUp.x + powerUp.size > this.playZoneWidth) { 
                    powerUp.x = this.playZoneWidth - powerUp.size; 
                    powerUp.vx *= -1 * randomFactor; 
                }
                if (powerUp.y < 0) { powerUp.y = 0; powerUp.vy *= -1 * randomFactor; }
                if (powerUp.y + powerUp.size > this.playZoneHeight) { 
                    powerUp.y = this.playZoneHeight - powerUp.size; 
                    powerUp.vy *= -1 * randomFactor; 
                }
                
                // Cambiar dirección aleatoriamente entre 5 y 19 grados cada cierto tiempo
                const timeSinceLastChange = now - powerUp.lastDirectionChange;
                if (timeSinceLastChange > 500 + Math.random() * 1000) { // Cada 0.5-1.5 segundos
                    const angleChange = (5 + Math.random() * 14) * (Math.PI / 180); // 5-19 grados en radianes
                    const direction = Math.random() < 0.5 ? 1 : -1; // Rotar a izquierda o derecha
                    
                    const currentAngle = Math.atan2(powerUp.vy, powerUp.vx);
                    const newAngle = currentAngle + (angleChange * direction);
                    const speed = this.baseSpeed;
                    
                    powerUp.vx = Math.cos(newAngle) * speed;
                    powerUp.vy = Math.sin(newAngle) * speed;
                    powerUp.lastDirectionChange = now;
                }
                
                // Actualizar posición visual
                powerUp.element.style.left = `${powerUp.x}px`;
                powerUp.element.style.top = `${powerUp.y}px`;
            } else {
                // Otros power-ups mantienen el efecto de latido
                if (!powerUp.scale) {
                    powerUp.scale = 1.0;
                    powerUp.scaleDirection = 1;
                }
                
                powerUp.scale += powerUp.scaleDirection * 0.02;
                
                if (powerUp.scale >= 1.2) {
                    powerUp.scale = 1.2;
                    powerUp.scaleDirection = -1;
                } else if (powerUp.scale <= 0.8) {
                    powerUp.scale = 0.8;
                    powerUp.scaleDirection = 1;
                }
                
                powerUp.element.style.transform = `scale(${powerUp.scale})`;
            }
        });
    }
    
    // 2025-10-05 15:06 - Detectar colisión entre banderas y power-ups
    checkPowerUpCollisions() {
        this.powerUps.forEach((powerUp, index) => {
            this.flagsOnScreen.forEach(flag => {
                if (!flag.physics) return;
                
                const p = flag.physics;
                const powerUpRect = {
                    x: powerUp.x,
                    y: powerUp.y,
                    width: powerUp.size,
                    height: powerUp.size
                };
                
                // Verificar colisión
                if (this.checkPhysicsCollision(p, powerUpRect)) {
                    if (powerUp.type === 'size-up') {
                        // Aplicar power-up si no ha alcanzado el límite
                        if (p.sizeMultiplier < this.maxSizeMultiplier) {
                            const previousSize = p.sizeMultiplier;
                            const newSize = previousSize + this.sizeIncreaseAbsolute;

                            if (newSize > previousSize) {
                                p.sizeMultiplier = Math.min(newSize, this.maxSizeMultiplier);
                                p.width = p.originalWidth * p.sizeMultiplier;
                                p.height = p.originalHeight * p.sizeMultiplier;
                                this.enforceBoundaries(p);
                                flag.style.width = `${p.width}px`;
                                flag.style.height = `${p.height}px`;

                                this.raiseSound.cloneNode().play().catch(() => {});

                                flag.justGotPowerUp = true;
                                setTimeout(() => { flag.justGotPowerUp = false; }, 500);

                                console.log(`✓ POWER-UP APPLIED: Flag size increased to ${(p.sizeMultiplier * 100).toFixed(0)}%`);

                                // Notificación si alcanza el tamaño máximo
                                if (p.sizeMultiplier === this.maxSizeMultiplier) {
                                    this.showMaxSizeMessage(flag.title);
                                }
                            }
                        }
                    } else if (powerUp.type === 'size-down') {
                        // Si la bandera tiene escudo, es inmune al power-down
                        if (p.isShielded) {
                            console.log(`🛡️ ${flag.title} is shielded and resisted a size-down power-up.`);
                        } else {
                            // Aplicar power-down (reutilizando la lógica de encoger)
                            this.decreaseSound.cloneNode().play().catch(() => {});
                            this.applyShrinkEffect(p, flag);
                            console.log(`✗ POWER-DOWN APPLIED: Flag size reduced to ${(p.sizeMultiplier * 100).toFixed(0)}%`);
                        }
                    } else if (powerUp.type === 'shield') {
                        p.isShielded = true;
                        flag.classList.add('shielded');
                        this.shieldSound.cloneNode().play().catch(() => {});
                        this.showImmunityMessage(flag.title);
                        console.log(`🛡️ SHIELD APPLIED to ${flag.title}`);

                        // El escudo desaparece después de 6 segundos
                        setTimeout(() => {
                            p.isShielded = false;
                            flag.classList.remove('shielded');
                            console.log(`🛡️ Shield wore off for ${flag.title}`);
                        }, 6000);
                    } else if (powerUp.type === 'shrink-trap') {
                        // 2025-10-29 22:35 - El trap de reducción afecta a la bandera como un power-down Y hace rebotar
                        // Aplicar rebote físico como si chocara con otra bandera
                        this.resolveTrapCollision(p, powerUpRect);
                        
                        // Si la bandera tiene escudo, es inmune al trap
                        if (p.isShielded) {
                            console.log(`🛡️ ${flag.title} is shielded and resisted the shrink trap.`);
                        } else {
                            this.decreaseSound.cloneNode().play().catch(() => {});
                            this.applyShrinkEffect(p, flag);
                            console.log(`💀 SHRINK TRAP HIT: ${flag.title} size reduced to ${(p.sizeMultiplier * 100).toFixed(0)}%`);
                        }
                        // Nota: El trap NO desaparece al ser tocado, puede afectar a múltiples banderas
                        return; // No eliminar el trap aquí
                    } else if (powerUp.type === 'sniper') {
                        // 2025-10-29 23:01 - Power-up de francotirador: la bandera empieza a disparar
                        this.activateSniperMode(flag);
                        console.log(`🎯 SNIPER ACTIVATED: ${flag.title} is now shooting!`);
                    } else if (powerUp.type === 'ice-cube') {
                        // 2025-10-29 23:50 - Power-up de cubito de hielo: congela la bandera durante 8 segundos
                        this.freezeFlag(flag);
                        console.log(`❄️ ICE CUBE: ${flag.title} is frozen for 8 seconds!`);
                    }

                    // 2025-10-29 22:23 - No eliminar el trap de reducción al tocarlo (ya tiene timeout de 10 segundos)
                    if (powerUp.type !== 'shrink-trap') {
                        // Eliminar power-up/down
                        powerUp.element.remove();
                        this.powerUps.splice(index, 1);
                    }
                }
            });
        });
    }
    
    // 2025-10-05 21:26 - Método para forzar que una bandera esté dentro de los límites.
    enforceBoundaries(physics) {
        // Asegurar que la bandera está completamente dentro del área de juego
        if (physics.x < 0) physics.x = 0;
        if (physics.y < 0) physics.y = 0;
        if (physics.x + physics.width > this.playZoneWidth) {
            physics.x = this.playZoneWidth - physics.width;
        }
        if (physics.y + physics.height > this.playZoneHeight) {
            physics.y = this.playZoneHeight - physics.height;
        }
    }

    // 2025-10-05 15:14 - Aplicar efecto de reducción de tamaño.
    // 2025-10-05 21:26 - Añadida comprobación de límites después del cambio de tamaño.
    applyShrinkEffect(physics, flag) {
        // Si la bandera tiene escudo, es inmune a la reducción de tamaño
        if (physics.isShielded) {
            console.log(`🛡️ ${flag.title} is shielded and resisted shrinking from collision.`);
            return;
        }

        // Reducir tamaño un 10% del tamaño ORIGINAL (absoluto, no acumulativo)
        physics.sizeMultiplier -= this.sizeDecreaseAbsolute;
        
        // Si llega a 0 o menos, marcar para eliminar
        if (physics.sizeMultiplier <= 0) {
            flag.markedForDeletion = true;

            // 2025-10-27 23:14 - Reproducir sonido de eliminación siempre que una bandera sea eliminada
            this.eliminatedSound.cloneNode().play().catch(() => {});

            // 2025-10-05 21:58 - Mostrar mensaje de eliminación
            this.showEliminationMessage(flag.title);
            console.log(`❌ ${flag.title} removed`);
            return;
        }
        
        // Actualizar dimensiones
        physics.width = physics.originalWidth * physics.sizeMultiplier;
        physics.height = physics.originalHeight * physics.sizeMultiplier;
        
        // CRÍTICO: Forzar que la bandera esté dentro de los límites después de cambiar de tamaño
        this.enforceBoundaries(physics);
        
        // Actualizar visual inmediatamente
        flag.style.width = `${physics.width}px`;
        flag.style.height = `${physics.height}px`;
        
        console.log(`Flag shrunk: ${(physics.sizeMultiplier * 100).toFixed(0)}% size`);
    }
    
    // 2025-10-05 15:14 - Actualizar tamaño visual de bandera
    updateFlagVisuals(flag) {
        if (!flag.physics) return;
        const p = flag.physics;
        flag.style.width = `${p.width}px`;
        flag.style.height = `${p.height}px`;
    }
    
    // 2025-10-05 21:35 - Verificar si hay un ganador
    checkVictory() {
        // Solo verificar si el juego está activo y hay exactamente 1 bandera
        if (this.gameActive && this.flagsOnScreen.length === 1) {
            this.gameActive = false;
            const winner = this.flagsOnScreen[0];
            
            // Detener el movimiento de la bandera ganadora
            if (winner.physics) {
                winner.physics.vx = 0;
                winner.physics.vy = 0;
            }
            
            // Reproducir sonido y mostrar mensaje de victoria
            this.winSound.play().catch(() => {});
            this.showVictoryMessage(winner.title);
            
            // Reiniciar el juego después de 5 segundos
            setTimeout(() => {
                this.restartGame();
            }, 5000);
        }
    }

    // 2025-10-05 21:35 - Mostrar mensaje de victoria
    showVictoryMessage(countryName) {
        // Crear elemento de mensaje
        const messageElement = document.createElement('div');
        messageElement.style.position = 'absolute';
        messageElement.style.top = '50%';
        messageElement.style.left = '50%';
        messageElement.style.transform = 'translate(-50%, -50%)';
        messageElement.style.fontSize = '48px';
        messageElement.style.fontWeight = 'bold';
        messageElement.style.color = '#FFD700';
        messageElement.style.textShadow = '4px 4px 8px rgba(0, 0, 0, 0.8)';
        messageElement.style.zIndex = '1000';
        messageElement.innerHTML = `${countryName} <br>WINS!`;
        messageElement.style.textAlign = 'center';
        
        this.winnerMessageElement = messageElement;
        this.playZone.appendChild(this.winnerMessageElement);
        console.log(`🏆 ${countryName} wins the game!`);
    }

    // 2025-10-05 21:55 - Crear elemento de timer
    createTimer() {
        if (this.timerElement) {
            this.timerElement.remove();
        }

        const timerElement = document.createElement('div');
        timerElement.style.position = 'absolute';
        timerElement.style.top = '10px';
        timerElement.style.left = '50%';
        timerElement.style.transform = 'translateX(-50%)';
        timerElement.style.fontSize = '18px';
        timerElement.style.fontWeight = 'bold';
        timerElement.style.color = '#FFD700';
        timerElement.style.textShadow = '2px 2px 4px rgba(0, 0, 0, 0.8)';
        timerElement.style.zIndex = '100';
        timerElement.style.fontFamily = 'monospace';
        timerElement.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        timerElement.style.padding = '5px 15px';
        timerElement.style.borderRadius = '8px';
        timerElement.style.border = '1px solid #FFD700';
        timerElement.textContent = '00:00';

        this.playZone.appendChild(timerElement);
        this.timerElement = timerElement;

        // 2025-10-05 21:58 - Crear elemento para mensajes de eliminación
        // 2025-10-27 21:12 - Aumentado fontSize de 14px a 18px para igualar con mensajes de Inmunidad y tamaño máximo
        // 2025-10-27 21:14 - Movido de top: 45px a 12% para posicionar 10% más abajo
        // 2025-10-27 21:41 - Aumentado padding horizontal de 4px 12px a 8px 40px para evitar texto en 2 líneas
        // 2025-10-27 21:43 - Agregado whiteSpace: 'nowrap' para forzar texto en una sola línea
        const eliminationElement = document.createElement('div');
        eliminationElement.style.position = 'absolute';
        eliminationElement.style.top = '12%';
        eliminationElement.style.left = '50%';
        eliminationElement.style.transform = 'translateX(-50%)';
        eliminationElement.style.fontSize = '18px';
        eliminationElement.style.fontWeight = 'bold';
        eliminationElement.style.color = '#FF4444';
        eliminationElement.style.textShadow = '2px 2px 4px rgba(0, 0, 0, 0.8)';
        eliminationElement.style.zIndex = '100';
        eliminationElement.style.fontFamily = 'Arial, sans-serif';
        eliminationElement.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
        eliminationElement.style.padding = '8px 40px';
        eliminationElement.style.borderRadius = '6px';
        eliminationElement.style.border = '1px solid #FF4444';
        eliminationElement.style.whiteSpace = 'nowrap';
        eliminationElement.style.opacity = '0';
        eliminationElement.style.transition = 'opacity 0.3s ease';
        eliminationElement.textContent = '';

        this.playZone.appendChild(eliminationElement);
        this.eliminationMessageElement = eliminationElement;
    }

    // 2025-10-05 21:55 - Actualizar timer y verificar auto-incremento de velocidad
    updateTimer() {
        if (!this.timerElement) return;

        const elapsedTime = (Date.now() - this.gameStartTime) / 1000; // Tiempo en segundos
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = Math.floor(elapsedTime % 60);

        // Formatear como MM:SS
        this.timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // 2025-10-05 21:58 - Verificar si han pasado 7 segundos desde el último incremento
        const currentInterval = Math.floor(elapsedTime / 7);
        const lastInterval = Math.floor(this.lastSpeedIncreaseTime / 7);

        if (currentInterval > lastInterval) {
            this.increaseSpeed();
            this.lastSpeedIncreaseTime = elapsedTime;
        }

        // 2025-10-05 22:03 - Verificar si han pasado 5 segundos desde el último power-up automático
        // 2025-10-27 23:54 - Reducido de 5 a 2.5 segundos para mayor frecuencia
        const currentPowerUpInterval = Math.floor(elapsedTime / 2.5);
        const lastPowerUpInterval = Math.floor(this.lastPowerUpTime / 2.5);

        if (currentPowerUpInterval > lastPowerUpInterval) {
            this.createSizePowerUp();
            this.lastPowerUpTime = elapsedTime;
        }

        // Verificar si han pasado 20 segundos para el power-down automático
        // 2025-10-27 23:54 - Reducido de 20 a 10 segundos para mayor frecuencia
        // 2025-10-29 22:19 - Reducido de 10 a 5 segundos para duplicar la frecuencia de power-downs de tamaño
        const currentPowerDownInterval = Math.floor(elapsedTime / 5);
        const lastPowerDownInterval = Math.floor(this.lastPowerDownTime / 5);

        if (currentPowerDownInterval > lastPowerDownInterval) {
            this.createSizePowerDown();
            this.lastPowerDownTime = elapsedTime;
        }

        // Verificar si han pasado 43 segundos para el power-up de escudo automático
        // 2025-10-27 23:54 - Reducido de 43 a 21.5 segundos para mayor frecuencia
        // 2025-10-27 23:59 - Reducido de 21.5 a 10.75 segundos (mitad del tiempo anterior)
        const currentShieldInterval = Math.floor(elapsedTime / 10.75);
        const lastShieldInterval = Math.floor(this.lastShieldPowerUpTime / 10.75);

        if (currentShieldInterval > lastShieldInterval) {
            this.createShieldPowerUp();
            this.lastShieldPowerUpTime = elapsedTime;
        }

        // 2025-10-29 22:23 - Verificar si han pasado 23 segundos para el trap temporal
        // 2025-10-29 22:41 - Reducido de 23 a 17 segundos para mayor frecuencia
        const currentTrapInterval = Math.floor(elapsedTime / 17);
        const lastTrapInterval = Math.floor(this.lastTrapTime / 17);

        if (currentTrapInterval > lastTrapInterval) {
            this.createShrinkTrap();
            this.lastTrapTime = elapsedTime;
        }

        // 2025-10-29 23:01 - Verificar si han pasado 9 segundos para el power-up de francotirador
        const currentSniperInterval = Math.floor(elapsedTime / 9);
        const lastSniperInterval = Math.floor(this.lastSniperTime / 9);

        if (currentSniperInterval > lastSniperInterval) {
            this.createSniperPowerUp();
            this.lastSniperTime = elapsedTime;
        }

        // 2025-10-29 23:50 - Verificar si han pasado 13 segundos para el cubito de hielo
        const currentIceInterval = Math.floor(elapsedTime / 13);
        const lastIceInterval = Math.floor(this.lastIceTime / 13);

        if (currentIceInterval > lastIceInterval) {
            this.createIceCubePowerUp();
            this.lastIceTime = elapsedTime;
        }
    }

    // Notificación de inmunidad
    showImmunityMessage(countryName) {
        const messageElement = document.createElement('div');
        messageElement.style.position = 'absolute';
        messageElement.style.top = '38%'; // Debajo de las otras notificaciones
        messageElement.style.left = '50%';
        messageElement.style.transform = 'translateX(-50%)';
        messageElement.style.padding = '8px 40px';
        messageElement.style.background = 'rgba(0, 0, 0, 0.7)';
        messageElement.style.border = '2px solid #28a745'; // Borde verde
        messageElement.style.borderRadius = '10px';
        messageElement.style.color = '#28a745'; // Texto verde
        messageElement.style.fontSize = '18px';
        messageElement.style.fontWeight = 'bold';
        messageElement.style.whiteSpace = 'nowrap';
        messageElement.style.zIndex = '1000';
        messageElement.style.opacity = '0';
        messageElement.style.transition = 'opacity 0.5s';
        messageElement.textContent = `${countryName} got immunity!`;

        this.playZone.appendChild(messageElement);

        // Animar la aparición y desaparición
        setTimeout(() => { messageElement.style.opacity = '1'; }, 100);
        setTimeout(() => {
            messageElement.style.opacity = '0';
            setTimeout(() => messageElement.remove(), 500);
        }, 2500);
    }

    // Notificación de tamaño máximo
    showMaxSizeMessage(countryName) {
        const messageElement = document.createElement('div');
        messageElement.style.position = 'absolute';
        messageElement.style.top = '18%'; // Posición superior
        messageElement.style.left = '50%';
        messageElement.style.transform = 'translateX(-50%)';
        messageElement.style.padding = '8px 40px';
        messageElement.style.background = 'rgba(0, 0, 0, 0.7)';
        messageElement.style.border = '2px solid #00AEEF';
        messageElement.style.borderRadius = '10px';
        messageElement.style.color = '#00AEEF'; // Texto azul brillante
        messageElement.style.fontSize = '18px';
        messageElement.style.fontWeight = 'bold';
        messageElement.style.whiteSpace = 'nowrap';
        messageElement.style.zIndex = '1000';
        messageElement.style.opacity = '0';
        messageElement.style.transition = 'opacity 0.5s';
        messageElement.textContent = `${countryName} reached max size!`;

        this.playZone.appendChild(messageElement);

        // Animar la aparición y desaparición
        setTimeout(() => { messageElement.style.opacity = '1'; }, 100);
        setTimeout(() => {
            messageElement.style.opacity = '0';
            setTimeout(() => messageElement.remove(), 500);
        }, 2500);
    }

    createShieldPowerUp() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const powerUpSize = 40;
        
        // 2025-10-28 01:20 - Simplificado: siempre crear power-up sin verificar colisión
        // Esto garantiza que los power-ups aparezcan siempre, incluso con banderas grandes
        const x = Math.random() * (playZoneRect.width - powerUpSize);
        const y = Math.random() * (playZoneRect.height - powerUpSize);
        const powerUpElement = document.createElement('div');
        powerUpElement.className = 'power-up shield';
        powerUpElement.style.position = 'absolute';
        powerUpElement.style.left = `${x}px`;
        powerUpElement.style.top = `${y}px`;
        powerUpElement.style.width = `${powerUpSize}px`;
        powerUpElement.style.height = `${powerUpSize}px`;
        powerUpElement.style.backgroundColor = '#28a745'; // Verde
        powerUpElement.style.border = '2px solid #FFFFFF';
        powerUpElement.style.borderRadius = '50%';
        powerUpElement.style.boxShadow = '0 0 15px #28a745, 0 0 30px #FFFFFF';
        powerUpElement.style.zIndex = '10';
        powerUpElement.style.display = 'flex';
        powerUpElement.style.alignItems = 'center';
        powerUpElement.style.justifyContent = 'center';
        powerUpElement.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="24px" height="24px"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>`;

        this.playZone.appendChild(powerUpElement);

        this.powerUps.push({
            element: powerUpElement,
            type: 'shield',
            x: x,
            y: y,
            size: powerUpSize,
            scale: 1.0,
            scaleDirection: 1
        });

        console.log('Shield Power-Up created at', { x, y });
    }

    // 2025-10-29 23:01 - Crear Power-Up de Francotirador
    createSniperPowerUp() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const powerUpSize = 40;
        
        const x = Math.random() * (playZoneRect.width - powerUpSize);
        const y = Math.random() * (playZoneRect.height - powerUpSize);
        
        const powerUpElement = document.createElement('div');
        powerUpElement.className = 'power-up sniper';
        powerUpElement.style.position = 'absolute';
        powerUpElement.style.left = `${x}px`;
        powerUpElement.style.top = `${y}px`;
        powerUpElement.style.width = `${powerUpSize}px`;
        powerUpElement.style.height = `${powerUpSize}px`;
        powerUpElement.style.backgroundColor = '#0066CC'; // Azul
        powerUpElement.style.border = '2px solid #FFD700';
        powerUpElement.style.borderRadius = '50%';
        powerUpElement.style.boxShadow = '0 0 15px #0066CC, 0 0 30px #FFD700';
        powerUpElement.style.zIndex = '10';
        powerUpElement.style.display = 'flex';
        powerUpElement.style.alignItems = 'center';
        powerUpElement.style.justifyContent = 'center';
        
        // Mirilla de francotirador
        powerUpElement.innerHTML = `
            <svg width="40" height="40" viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="14" fill="none" stroke="#FFD700" stroke-width="2"/>
                <circle cx="20" cy="20" r="10" fill="none" stroke="#FFD700" stroke-width="1.5"/>
                <circle cx="20" cy="20" r="6" fill="none" stroke="#FFD700" stroke-width="1"/>
                <line x1="20" y1="2" x2="20" y2="10" stroke="#FFD700" stroke-width="2"/>
                <line x1="20" y1="30" x2="20" y2="38" stroke="#FFD700" stroke-width="2"/>
                <line x1="2" y1="20" x2="10" y2="20" stroke="#FFD700" stroke-width="2"/>
                <line x1="30" y1="20" x2="38" y2="20" stroke="#FFD700" stroke-width="2"/>
                <circle cx="20" cy="20" r="2" fill="#FF0000"/>
            </svg>
        `;
        
        this.playZone.appendChild(powerUpElement);
        
        this.powerUps.push({
            element: powerUpElement,
            type: 'sniper',
            x: x,
            y: y,
            size: powerUpSize,
            scale: 1.0,
            scaleDirection: 1
        });
        
        console.log('Sniper Power-Up created at', { x, y });
    }

    // 2025-10-29 23:50 - Crear Power-Up de Cubito de Hielo
    // 2025-10-29 23:57 - Reducido tamaño 10% (de 40px a 36px)
    createIceCubePowerUp() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const powerUpSize = 36; // Reducido 10% desde 40px
        
        const x = Math.random() * (playZoneRect.width - powerUpSize);
        const y = Math.random() * (playZoneRect.height - powerUpSize);
        
        const powerUpElement = document.createElement('div');
        powerUpElement.className = 'power-up ice-cube';
        powerUpElement.style.position = 'absolute';
        powerUpElement.style.left = `${x}px`;
        powerUpElement.style.top = `${y}px`;
        powerUpElement.style.width = `${powerUpSize}px`;
        powerUpElement.style.height = `${powerUpSize}px`;
        powerUpElement.style.background = 'linear-gradient(135deg, #E0F7FF 0%, #B8E6F5 50%, #9DD9F0 100%)';
        powerUpElement.style.border = '2px solid #A0D8F0';
        powerUpElement.style.borderRadius = '8px';
        powerUpElement.style.boxShadow = '0 0 15px rgba(160, 216, 240, 0.8), inset 0 0 10px rgba(255, 255, 255, 0.5)';
        powerUpElement.style.zIndex = '10';
        powerUpElement.style.display = 'flex';
        powerUpElement.style.alignItems = 'center';
        powerUpElement.style.justifyContent = 'center';
        
        // Cubito de hielo en el centro
        powerUpElement.innerHTML = `
            <svg width="30" height="30" viewBox="0 0 30 30">
                <defs>
                    <linearGradient id="iceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#FFFFFF;stop-opacity:0.9" />
                        <stop offset="50%" style="stop-color:#C8E7F5;stop-opacity:0.8" />
                        <stop offset="100%" style="stop-color:#A0D8F0;stop-opacity:0.7" />
                    </linearGradient>
                </defs>
                <rect x="5" y="5" width="20" height="20" rx="3" fill="url(#iceGrad)" stroke="#80C0E0" stroke-width="1.5"/>
                <line x1="8" y1="8" x2="22" y2="22" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
                <line x1="22" y1="8" x2="8" y2="22" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
                <line x1="15" y1="5" x2="15" y2="25" stroke="#FFFFFF" stroke-width="1" opacity="0.4"/>
                <line x1="5" y1="15" x2="25" y2="15" stroke="#FFFFFF" stroke-width="1" opacity="0.4"/>
            </svg>
        `;
        
        this.playZone.appendChild(powerUpElement);
        
        this.powerUps.push({
            element: powerUpElement,
            type: 'ice-cube',
            x: x,
            y: y,
            size: powerUpSize,
            scale: 1.0,
            scaleDirection: 1
        });
        
        console.log('Ice Cube Power-Up created at', { x, y });
    }

    // 2025-10-29 23:50 - Congelar una bandera durante 8 segundos
    freezeFlag(flag) {
        if (flag.isFrozen) return; // Ya está congelada
        
        const p = flag.physics;
        if (!p) return;
        
        flag.isFrozen = true;
        
        // Guardar velocidad original
        const originalVx = p.vx;
        const originalVy = p.vy;
        
        // Detener movimiento
        p.vx = 0;
        p.vy = 0;
        
        // Efecto visual: borde más blanco con efecto de hielo
        // 2025-10-29 23:57 - Borde aún más blanco
        const originalBorder = flag.style.border;
        const originalBoxShadow = flag.style.boxShadow;
        flag.style.border = '5px solid #FFFFFF'; // Borde blanco puro y más grueso
        flag.style.boxShadow = '0 0 25px rgba(255, 255, 255, 0.95), 0 0 50px rgba(200, 231, 245, 0.8)';
        
        // Añadir efecto de cristales de hielo
        const iceOverlay = document.createElement('div');
        iceOverlay.style.position = 'absolute';
        iceOverlay.style.top = '0';
        iceOverlay.style.left = '0';
        iceOverlay.style.width = '100%';
        iceOverlay.style.height = '100%';
        iceOverlay.style.borderRadius = '50%';
        iceOverlay.style.background = 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(160,216,240,0.2) 100%)';
        iceOverlay.style.pointerEvents = 'none';
        iceOverlay.className = 'ice-overlay';
        flag.appendChild(iceOverlay);
        
        // Descongelar después de 8 segundos
        setTimeout(() => {
            if (!this.flagsOnScreen.includes(flag)) return; // Bandera eliminada
            
            flag.isFrozen = false;
            p.vx = originalVx;
            p.vy = originalVy;
            flag.style.border = originalBorder;
            flag.style.boxShadow = originalBoxShadow;
            
            // Eliminar overlay de hielo
            const overlay = flag.querySelector('.ice-overlay');
            if (overlay) overlay.remove();
            
            console.log(`❄️ ${flag.title} has been unfrozen`);
        }, 8000);
    }

    // 2025-10-29 23:01 - Activar modo francotirador en una bandera
    // 2025-10-29 23:07 - Corregido: guardar timer y verificar si bandera existe
    activateSniperMode(flag) {
        if (flag.isSniping) return; // Ya está disparando
        
        flag.isSniping = true;
        const shootDuration = 5000; // 5 segundos
        const shootInterval = 300; // Dispara cada 300ms
        
        // Marcar visualmente que está disparando
        flag.style.boxShadow = '0 0 20px #FFD700, 0 0 40px #FF0000';
        
        const startTime = Date.now();
        const shootTimer = setInterval(() => {
            // Verificar si la bandera sigue existiendo
            if (!this.flagsOnScreen.includes(flag) || flag.markedForDeletion) {
                clearInterval(shootTimer);
                return;
            }
            
            if (Date.now() - startTime >= shootDuration) {
                clearInterval(shootTimer);
                flag.isSniping = false;
                flag.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.5)'; // Restaurar sombra normal
                console.log(`🎯 ${flag.title} stopped shooting`);
                return;
            }
            
            // Disparar a una bandera aleatoria
            this.shootBullet(flag);
        }, shootInterval);
        
        // Guardar referencia al timer para poder limpiarlo si es necesario
        flag.shootTimer = shootTimer;
    }

    // 2025-10-29 23:01 - Disparar un rayo desde una bandera hacia otra aleatoria
    shootBullet(shooterFlag) {
        // Filtrar banderas que no sean el tirador
        const targets = this.flagsOnScreen.filter(f => f !== shooterFlag);
        if (targets.length === 0) return;
        
        // Seleccionar objetivo aleatorio
        const target = targets[Math.floor(Math.random() * targets.length)];
        
        const shooterPhysics = shooterFlag.physics;
        const targetPhysics = target.physics;
        
        if (!shooterPhysics || !targetPhysics) return;
        
        // Centro del tirador
        const shooterCenterX = shooterPhysics.x + shooterPhysics.width / 2;
        const shooterCenterY = shooterPhysics.y + shooterPhysics.height / 2;
        
        // Posición objetivo (centro del objetivo)
        const targetX = targetPhysics.x + targetPhysics.width / 2;
        const targetY = targetPhysics.y + targetPhysics.height / 2;
        
        // Calcular dirección hacia el objetivo
        const dx = targetX - shooterCenterX;
        const dy = targetY - shooterCenterY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 2025-10-29 23:28 - Calcular posición inicial en el borde exterior del círculo
        const shooterRadius = shooterPhysics.width / 2;
        const angle = Math.atan2(dy, dx);
        const startX = shooterCenterX + Math.cos(angle) * shooterRadius;
        const startY = shooterCenterY + Math.sin(angle) * shooterRadius;
        
        // Normalizar dirección y dar velocidad
        const bulletSpeed = 8; // Velocidad del rayo
        const vx = (dx / distance) * bulletSpeed;
        const vy = (dy / distance) * bulletSpeed;
        
        // Crear elemento visual del rayo
        const bulletElement = document.createElement('div');
        bulletElement.style.position = 'absolute';
        bulletElement.style.left = `${startX}px`;
        bulletElement.style.top = `${startY}px`;
        bulletElement.style.width = '3px';
        bulletElement.style.height = `${Math.min(distance, 25)}px`; // 2025-10-29 23:15 - Reducido de 50px a 25px (mitad)
        bulletElement.style.backgroundColor = '#FFD700';
        bulletElement.style.boxShadow = '0 0 10px #FFD700, 0 0 20px #FFED4E';
        bulletElement.style.zIndex = '15';
        bulletElement.style.transformOrigin = 'top center';
        
        // Calcular ángulo de rotación para el elemento visual
        const rotationAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90; // +90 porque el div es vertical
        bulletElement.style.transform = `rotate(${rotationAngle}deg)`;
        
        this.playZone.appendChild(bulletElement);
        
        // Guardar datos del rayo
        // 2025-10-29 23:07 - Agregado shooter para evitar auto-impacto
        this.bullets.push({
            element: bulletElement,
            x: startX,
            y: startY,
            vx: vx,
            vy: vy,
            shooter: shooterFlag, // Bandera que disparó
            target: target,
            createdAt: Date.now()
        });
    }

    // 2025-10-29 23:01 - Actualizar rayos: mover y detectar colisiones
    updateBullets() {
        this.bullets = this.bullets.filter(bullet => {
            // Mover el rayo
            bullet.x += bullet.vx;
            bullet.y += bullet.vy;
            
            // Actualizar posición visual
            bullet.element.style.left = `${bullet.x}px`;
            bullet.element.style.top = `${bullet.y}px`;
            
            // Eliminar rayos viejos (más de 3 segundos) o fuera de límites
            const age = Date.now() - bullet.createdAt;
            if (age > 3000 || 
                bullet.x < 0 || bullet.x > this.playZoneWidth ||
                bullet.y < 0 || bullet.y > this.playZoneHeight) {
                bullet.element.remove();
                return false;
            }
            
            // Detectar colisión con banderas
            // 2025-10-29 23:07 - Evitar que el rayo impacte al que lo disparó
            for (const flag of this.flagsOnScreen) {
                if (!flag.physics) continue;
                if (flag === bullet.shooter) continue; // No impactar al tirador
                
                const p = flag.physics;
                const flagCenterX = p.x + p.width / 2;
                const flagCenterY = p.y + p.height / 2;
                
                // Distancia entre el rayo y el centro de la bandera
                const dx = bullet.x - flagCenterX;
                const dy = bullet.y - flagCenterY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                // Si el rayo está cerca del centro de la bandera (colisión)
                if (dist < p.width / 2) {
                    // Aplicar efectos: desviar trayectoria y reducir tamaño
                    this.applyBulletHit(flag, bullet);
                    bullet.element.remove();
                    return false; // Eliminar el rayo
                }
            }
            
            return true; // Mantener el rayo
        });
    }

    // 2025-10-29 23:01 - Aplicar efectos cuando un rayo impacta una bandera
    applyBulletHit(flag, bullet) {
        const p = flag.physics;
        
        // Desviar trayectoria (cambiar dirección aleatoriamente)
        const angleChange = (30 + Math.random() * 60) * (Math.PI / 180); // 30-90 grados
        const direction = Math.random() < 0.5 ? 1 : -1;
        
        const currentAngle = Math.atan2(p.vy, p.vx);
        const newAngle = currentAngle + (angleChange * direction);
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        
        p.vx = Math.cos(newAngle) * speed;
        p.vy = Math.sin(newAngle) * speed;
        
        // Reducir tamaño como un power-down
        if (!p.isShielded) {
            this.decreaseSound.cloneNode().play().catch(() => {});
            this.applyShrinkEffect(p, flag);
            console.log(`🎯 BULLET HIT: ${flag.title} - trajectory changed and size reduced`);
        } else {
            console.log(`🛡️ ${flag.title} is shielded and only changed trajectory`);
        }
    }

    // 2025-10-29 22:23 - Crear trap temporal de reducción (dura 10 segundos)
    createShrinkTrap() {
        const playZoneRect = this.playZone.getBoundingClientRect();
        const trapSize = 40; // Tamaño del trap
        
        const x = Math.random() * (playZoneRect.width - trapSize);
        const y = Math.random() * (playZoneRect.height - trapSize);
        
        // Crear elemento visual del trap
        const trapElement = document.createElement('div');
        trapElement.className = 'power-up shrink-trap';
        trapElement.style.position = 'absolute';
        trapElement.style.left = `${x}px`;
        trapElement.style.top = `${y}px`;
        trapElement.style.width = `${trapSize}px`;
        trapElement.style.height = `${trapSize}px`;
        // 2025-10-29 22:42 - Cambiado a azul y blanco con espiral (tornado)
        // 2025-10-29 22:45 - Quitado borde blanco y parpadeo, solo mantener latido
        trapElement.style.backgroundColor = '#1E90FF'; // Azul (DodgerBlue)
        trapElement.style.borderRadius = '50%';
        trapElement.style.boxShadow = '0 0 20px #1E90FF, 0 0 40px #1E90FF';
        trapElement.style.zIndex = '10';
        trapElement.style.display = 'flex';
        trapElement.style.alignItems = 'center';
        trapElement.style.justifyContent = 'center';
        trapElement.style.overflow = 'hidden';
        
        // 2025-10-29 22:44 - Espiral mejorada para parecer más un tornado
        // 2025-10-29 22:52 - Espiral ultra-realista con múltiples capas concéntricas
        trapElement.innerHTML = `
            <svg width="40" height="40" viewBox="0 0 40 40" style="animation: rotateTrap 1.5s linear infinite;">
                <defs>
                    <!-- Gradiente radial principal -->
                    <radialGradient id="tornadoBg">
                        <stop offset="0%" style="stop-color:#003366;stop-opacity:1" />
                        <stop offset="30%" style="stop-color:#0066CC;stop-opacity:0.9" />
                        <stop offset="60%" style="stop-color:#4DA6FF;stop-opacity:0.6" />
                        <stop offset="100%" style="stop-color:#B3D9FF;stop-opacity:0.2" />
                    </radialGradient>
                    <!-- Gradiente para las espirales -->
                    <linearGradient id="spiralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#FFFFFF;stop-opacity:0.9" />
                        <stop offset="100%" style="stop-color:#D0E8FF;stop-opacity:0.4" />
                    </linearGradient>
                </defs>
                
                <!-- Fondo con gradiente -->
                <circle cx="20" cy="20" r="19" fill="url(#tornadoBg)"/>
                
                <!-- Múltiples capas de espirales concéntricas -->
                <!-- Capa exterior 1 -->
                <path d="M 20,20 Q 20,10 28,10 T 35,18 Q 35,28 28,32 T 15,32 Q 8,28 8,20 T 13,10 Q 18,6 25,6" 
                      fill="none" stroke="url(#spiralGrad)" stroke-width="1.8" opacity="0.5" stroke-linecap="round"/>
                
                <!-- 2025-10-29 22:54 - Nueva espiral blanca gruesa exterior -->
                <path d="M 20,20 Q 20,11 27,10.5 T 34,17 Q 34,27 28,31 T 15.5,31 Q 9,27 9,20 T 13.5,10.5" 
                      fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.65" stroke-linecap="round"/>
                
                <!-- Capa exterior 2 -->
                <path d="M 20,20 Q 20,12 26,11 T 32,17 Q 33,25 27,29 T 16,29 Q 10,25 10,19 T 14,11" 
                      fill="none" stroke="#E0F0FF" stroke-width="1.6" opacity="0.6" stroke-linecap="round"/>
                
                <!-- 2025-10-29 22:54 - Nueva espiral blanca gruesa media-exterior -->
                <path d="M 20,20 Q 20,12.5 25.5,12 T 31,17.5 Q 31.5,24 26.5,28 T 16.5,28 Q 11,24 11,19.5 T 14.5,12" 
                      fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7" stroke-linecap="round"/>
                
                <!-- Capa media 1 -->
                <path d="M 20,20 Q 20,13 25,13 T 30,18 Q 30,24 26,27 T 17,26 Q 13,23 13,19 T 16,13" 
                      fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.75" stroke-linecap="round"/>
                
                <!-- 2025-10-29 22:54 - Nueva espiral blanca gruesa media -->
                <path d="M 20,20 Q 20,14 24.5,14 T 28,18.5 Q 28.5,23 25,26 T 17.5,25.5 Q 14,22.5 14,19 T 16.5,14" 
                      fill="none" stroke="#FFFFFF" stroke-width="1.9" opacity="0.78" stroke-linecap="round"/>
                
                <!-- Capa media 2 -->
                <path d="M 20,20 Q 20,15 24,15 T 27,19 Q 27,23 24,25 T 18,24 Q 15,22 15,19 T 17,15" 
                      fill="none" stroke="#F0F8FF" stroke-width="1.3" opacity="0.8" stroke-linecap="round"/>
                
                <!-- 2025-10-29 22:54 - Nueva espiral blanca gruesa interior -->
                <path d="M 20,20 Q 20,15.5 23.5,15.5 T 26,19 Q 26.5,22.5 23.5,24.5 T 18.5,23.5 Q 16,21.5 16,19 T 17.5,15.5" 
                      fill="none" stroke="#FFFFFF" stroke-width="1.7" opacity="0.83" stroke-linecap="round"/>
                
                <!-- Capa interior 1 -->
                <path d="M 20,20 Q 20,16.5 23,16.5 T 25,19.5 Q 25,22 23,23 T 19,22.5 Q 17,21 17,19.5 T 18.5,17" 
                      fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.85" stroke-linecap="round"/>
                
                <!-- Capa interior 2 -->
                <path d="M 20,20 Q 20,17.5 22,17.5 T 23.5,19.5 Q 23.5,21.5 22,22 T 19.5,21.5 Q 18,20.5 18,19.5" 
                      fill="none" stroke="#E8F4FF" stroke-width="1" opacity="0.9" stroke-linecap="round"/>
                
                <!-- Centro oscuro (ojo del tornado) con gradiente -->
                <circle cx="20" cy="20" r="4" fill="#001A33" opacity="0.95"/>
                <circle cx="20" cy="20" r="2.5" fill="#002244" opacity="1"/>
                <circle cx="20" cy="20" r="1.2" fill="#003366" opacity="1"/>
            </svg>
        `;
        
        // 2025-10-29 22:45 - Solo animación de rotación para el tornado, sin parpadeo
        // 2025-10-29 22:56 - Agregadas animaciones de aparición y desaparición
        const trapAnimations = `
            @keyframes rotateTrap {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            @keyframes trapAppear {
                0% { transform: scale(0); opacity: 0; }
                100% { transform: scale(1); opacity: 1; }
            }
            @keyframes trapDisappear {
                0% { transform: scale(1); opacity: 1; }
                100% { transform: scale(0); opacity: 0; }
            }
        `;
        
        // Verificar si ya existe el estilo de animación, si no, agregarlo
        if (!document.getElementById('trap-animations')) {
            const styleElement = document.createElement('style');
            styleElement.id = 'trap-animations';
            styleElement.textContent = trapAnimations;
            document.head.appendChild(styleElement);
        }
        
        // Aplicar animación de aparición
        trapElement.style.animation = 'trapAppear 1s ease-out forwards';
        
        this.playZone.appendChild(trapElement);
        
        // 2025-10-29 22:48 - Agregar física de movimiento al trap
        const angle = Math.random() * Math.PI * 2; // Ángulo inicial aleatorio
        const trapData = {
            element: trapElement,
            type: 'shrink-trap',
            x: x,
            y: y,
            vx: Math.cos(angle) * this.baseSpeed, // Velocidad X inicial
            vy: Math.sin(angle) * this.baseSpeed, // Velocidad Y inicial
            size: trapSize,
            createdAt: Date.now(), // Tiempo de creación para control de duración
            lastDirectionChange: Date.now() // Tiempo del último cambio de dirección
        };
        
        this.powerUps.push(trapData);
        
        // 2025-10-29 22:23 - Eliminar el trap después de 10 segundos
        // 2025-10-29 22:56 - Animación de desaparición antes de eliminar
        setTimeout(() => {
            // Aplicar animación de desaparición
            trapElement.style.animation = 'trapDisappear 1s ease-in forwards';
            
            // Eliminar después de que termine la animación (1 segundo)
            setTimeout(() => {
                const index = this.powerUps.indexOf(trapData);
                if (index > -1) {
                    this.powerUps.splice(index, 1);
                    trapElement.remove();
                    console.log('⏱️ Shrink trap disappeared after 10 seconds');
                }
            }, 1000);
        }, 9000); // 9 segundos de vida + 1 segundo de desaparición = 10 segundos total
        
        console.log('💀 Shrink Trap created at', { x, y }, '- Will disappear in 10 seconds');
    }

    // 2025-10-05 21:58 - Mostrar mensaje de eliminación
    // 2025-10-27 21:10 - Aumentado fontSize de 14px a 18px para igualar tamaño con mensajes de Inmunidad y tamaño máximo
    // 2025-10-27 21:14 - Cambiado top de 28% a 12% para consistencia con createTimer()
    showEliminationMessage(countryName) {
        if (!this.eliminationMessageElement) {
            // Crear el elemento si no existe
            const messageElement = document.createElement('div');
            messageElement.style.position = 'absolute';
            messageElement.style.top = '12%'; // Posición inferior
            messageElement.style.left = '50%';
            messageElement.style.transform = 'translateX(-50%)';
            messageElement.style.padding = '8px 40px';
            messageElement.style.background = 'rgba(0, 0, 0, 0.7)';
            messageElement.style.border = '2px solid #E30A17';
            messageElement.style.borderRadius = '10px';
            messageElement.style.color = '#FFFFFF';
            messageElement.style.fontSize = '18px';
            messageElement.style.fontWeight = 'bold';
            messageElement.style.whiteSpace = 'nowrap';
            messageElement.style.zIndex = '1000';
            messageElement.style.opacity = '0';
            messageElement.style.transition = 'opacity 0.5s';
            this.playZone.appendChild(messageElement);
            this.eliminationMessageElement = messageElement;
        }

        this.eliminationMessageElement.textContent = `${countryName} was eliminated`;
        this.eliminationMessageElement.style.opacity = '1';

        // Ocultar el mensaje después de 3 segundos
        setTimeout(() => {
            if (this.eliminationMessageElement) {
                this.eliminationMessageElement.style.opacity = '0';
            }
        }, 3000);
    }

    // 2025-10-05 21:49 - Incrementar velocidad de todas las banderas un 10%
    // 2025-10-27 21:48 - Incrementado de 10% a 15% (aceleración aumentada un 50%)
    increaseSpeed() {
        const speedIncrease = 1.15; // Incremento del 15% (antes 10%)
        
        this.flagsOnScreen.forEach(flag => {
            if (flag.physics) {
                flag.physics.vx *= speedIncrease;
                flag.physics.vy *= speedIncrease;
                flag.physics.speed *= speedIncrease; // Actualizar la velocidad base también
            }
        });
        
        console.log('⚡ Velocidad de todas las banderas incrementada un 15%');
    }

    // 2025-10-05 21:35 - Reiniciar el juego
    restartGame() {
        console.log('Reiniciando el juego...');
        
        // Eliminar mensaje de victoria si existe
        if (this.winnerMessageElement) {
            this.winnerMessageElement.remove();
            this.winnerMessageElement = null;
        }
        
        // Limpiar todas las banderas y power-ups
        this.clearFlags();
        this.powerUps.forEach(powerUp => powerUp.element.remove());
        this.powerUps = [];
        
        // 2025-10-29 23:01 - Limpiar rayos activos
        this.bullets.forEach(bullet => bullet.element.remove());
        this.bullets = [];
        
        // Reactivar el juego y reiniciar timer
        this.gameActive = true;
        this.gameStartTime = Date.now();
        this.lastSpeedIncreaseTime = 0;
        this.lastPowerUpTime = 0; // 2025-10-05 22:03 - Reiniciar contador de power-ups
        this.lastPowerDownTime = 0; // Reiniciar contador de power-downs
        this.lastShieldPowerUpTime = 0; // Reiniciar contador de escudos
        this.lastTrapTime = 0; // 2025-10-29 22:23 - Reiniciar contador de traps
        this.lastSniperTime = 0; // 2025-10-29 23:01 - Reiniciar contador de francotirador
        this.lastIceTime = 0; // 2025-10-29 23:50 - Reiniciar contador de cubito de hielo
        
        // Iniciar nuevas banderas
        this.showRandomFlags();
    }

    // 2025-10-05 15:45 - La función reduceSpeed() ha sido eliminada por completo.
}

// Iniciar el juego cuando el DOM esté listo
window.addEventListener('DOMContentLoaded', () => {
    const game = new FlagGame();
    // Usar setTimeout(..., 0) para asegurar que el DOM se ha pintado y las dimensiones son correctas.
    setTimeout(() => game.startGame(), 0);
});
