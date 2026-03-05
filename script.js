// script.js - FIXED with correct starting positions and paths

// Game State
const gameState = {
    currentPlayer: 'red',
    diceValue: 0,
    hasRolled: false,
    players: {
        red: { color: '#DC143C', startPos: 1 },
        blue: { color: '#1E90FF', startPos: 40 },
        green: { color: '#32CD32', startPos: 27 },
        yellow: { color: '#FFD700', startPos: 14 }
    },
    pawnPositions: {},
    gameStarted: false
};

// Cell positions on the board (1-52 main path)
const CELL_POSITIONS = {
    // Top vertical (column 9, rows 2-7) - Blue's side going down
    52: {col: 9, row: 2}, 51: {col: 9, row: 3}, 50: {col: 9, row: 4},
    49: {col: 9, row: 5}, 48: {col: 9, row: 6}, 47: {col: 9, row: 7},
    
    // Top horizontal (row 7, right to left) - going left
    46: {col: 10, row: 7}, 45: {col: 11, row: 7}, 44: {col: 12, row: 7},
    43: {col: 13, row: 7}, 42: {col: 14, row: 7}, 41: {col: 15, row: 7},
    
    // Right side vertical down (column 15)
    40: {col: 15, row: 8}, // Blue start
    39: {col: 15, row: 9}, 38: {col: 14, row: 9}, 37: {col: 13, row: 9},
    36: {col: 12, row: 9}, 35: {col: 11, row: 9}, 34: {col: 10, row: 9},
    
    // Bottom horizontal (row 9, right to left)
    33: {col: 9, row: 9}, 32: {col: 9, row: 10}, 31: {col: 9, row: 11},
    30: {col: 9, row: 12}, 29: {col: 9, row: 13}, 28: {col: 9, row: 14},
    27: {col: 9, row: 15}, // Green start
    
    // Bottom going left (row 15)
    26: {col: 8, row: 15}, 25: {col: 7, row: 15}, 24: {col: 7, row: 14},
    23: {col: 7, row: 13}, 22: {col: 7, row: 12}, 21: {col: 7, row: 11},
    
    // Left side going up (column 7)
    20: {col: 7, row: 10}, 19: {col: 7, row: 9}, 18: {col: 6, row: 9},
    17: {col: 5, row: 9}, 16: {col: 4, row: 9}, 15: {col: 3, row: 9},
    14: {col: 2, row: 9}, 13: {col: 1, row: 9}, // Yellow start
    
    // Left side going up
    12: {col: 1, row: 8}, 11: {col: 1, row: 7}, 10: {col: 2, row: 7},
    9: {col: 3, row: 7}, 8: {col: 4, row: 7}, 7: {col: 5, row: 7},
    6: {col: 6, row: 7},
    
    // Top left going to Red start
    5: {col: 7, row: 6}, 4: {col: 7, row: 5}, 3: {col: 7, row: 4},
    2: {col: 7, row: 3}, 1: {col: 7, row: 2} // Red start
};

// Safe positions (stars)
const SAFE_POSITIONS = [1, 9, 14, 22, 27, 35, 40, 48];

// Each player's path - starting from their start position and going around
const PATHS = {
    // Red: starts at 1, goes 1->2->3...->52
    red: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52],
    
    // Blue: starts at 40, goes 40->41->42...->52->1->2...->39
    blue: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39],
    
    // Green: starts at 27, goes 27->28->29...->52->1->2...->26
    green: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    
    // Yellow: starts at 14, goes 14->15->16...->52->1->2...->13
    yellow: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
};

// Initialize
function initBoard() {
    const board = document.getElementById('board');
    
    generateMainPath(board);
    generateHomeStraights(board);
    
    // Initialize all pawns in home
    ['red', 'blue', 'green', 'yellow'].forEach(color => {
        for(let i = 0; i < 4; i++) {
            gameState.pawnPositions[`${color}-${i}`] = null;
        }
    });
    
    attachPawnHandlers();
    updateTurnIndicator();
}

function generateMainPath(board) {
    for(let i = 1; i <= 52; i++) {
        const pos = CELL_POSITIONS[i];
        if(!pos) continue;
        
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.id = `cell-${i}`;
        cell.style.gridColumn = pos.col;
        cell.style.gridRow = pos.row;
        
        const cellType = getCellType(pos.col, pos.row);
        cell.classList.add(cellType);
        
        if(SAFE_POSITIONS.includes(i)) {
            cell.classList.add('star-cell');
        }
        
        board.appendChild(cell);
    }
}

function generateHomeStraights(board) {
    // Red home straight (column 8, rows 11-15 going down toward center)
    for(let i = 1; i <= 5; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell red-path-cell';
        cell.id = `red-${i}`;
        cell.style.gridColumn = 8;
        cell.style.gridRow = 10 + i;
        board.appendChild(cell);
    }
    
    // Blue home straight (row 8, columns 10-14 going right toward center)
    for(let i = 1; i <= 5; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell blue-path-cell';
        cell.id = `blue-${i}`;
        cell.style.gridColumn = 9 + i;
        cell.style.gridRow = 8;
        board.appendChild(cell);
    }
    
    // Green home straight (column 8, rows 6-2 going up toward center)
    for(let i = 1; i <= 5; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell green-path-cell';
        cell.id = `green-${i}`;
        cell.style.gridColumn = 8;
        cell.style.gridRow = 7 - i;
        board.appendChild(cell);
    }
    
    // Yellow home straight (row 8, columns 6-2 going left toward center)
    for(let i = 1; i <= 5; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell yellow-path-cell';
        cell.id = `yellow-${i}`;
        cell.style.gridColumn = 7 - i;
        cell.style.gridRow = 8;
        board.appendChild(cell);
    }
}

function getCellType(col, row) {
    // Red's path (left side, going down then right)
    if(col === 7 && row >= 2 && row <= 7) return 'red-path-cell';
    if(row === 7 && col >= 2 && col <= 6) return 'red-path-cell';
    
    // Yellow's path (bottom left, going right then up)
    if(row === 9 && col >= 2 && col <= 6) return 'yellow-path-cell';
    if(col === 7 && row >= 9 && row <= 15) return 'yellow-path-cell';
    
    // Green's path (bottom right, going up then left)
    if(col === 9 && row >= 9 && row <= 15) return 'green-path-cell';
    if(row === 9 && col >= 10 && col <= 15) return 'green-path-cell';
    
    // Blue's path (right side, going up then left)
    if(col === 9 && row >= 2 && row <= 7) return 'blue-path-cell';
    if(row === 7 && col >= 10 && col <= 15) return 'blue-path-cell';
    
    return 'white-cell';
}

function attachPawnHandlers() {
    document.querySelectorAll('.pawn').forEach(pawn => {
        pawn.style.cursor = 'pointer';
        pawn.onclick = function(e) {
            e.stopPropagation();
            handlePawnClick(this);
        };
    });
}

// Dice functions
function rollDice() {
    if(gameState.hasRolled) return;
    
    const btn = document.getElementById('rollBtn');
    btn.disabled = true;
    
    let rolls = 0;
    const interval = setInterval(() => {
        showDiceFace(Math.floor(Math.random() * 6) + 1);
        rolls++;
        if(rolls >= 10) {
            clearInterval(interval);
            finalizeRoll();
        }
    }, 100);
}

function showDiceFace(value) {
    document.querySelectorAll('.dice-face').forEach(f => f.style.display = 'none');
    const face = document.querySelector(`.face-${value}`);
    if(face) face.style.display = 'grid';
}

function finalizeRoll() {
    gameState.diceValue = Math.floor(Math.random() * 6) + 1;
    showDiceFace(gameState.diceValue);
    gameState.hasRolled = true;
    
    const playerName = gameState.currentPlayer.toUpperCase();
    document.getElementById('gameInfo').textContent = 
        `${playerName} rolled ${gameState.diceValue}!`;
    
    if(!canMakeMove()) {
        setTimeout(() => {
            document.getElementById('gameInfo').textContent = 'No valid moves! Next player...';
            setTimeout(nextTurn, 1500);
        }, 1000);
    } else {
        highlightPlayablePawns();
        document.getElementById('gameInfo').textContent = 
            `Click a highlighted pawn to move ${gameState.diceValue} spaces`;
    }
    
    document.getElementById('rollBtn').disabled = false;
}

function canMakeMove() {
    const color = gameState.currentPlayer;
    for(let i = 0; i < 4; i++) {
        if(canMovePawn(color, i)) return true;
    }
    return false;
}

function canMovePawn(color, index) {
    const dice = gameState.diceValue;
    const pos = gameState.pawnPositions[`${color}-${index}`];
    
    // In home - need 6 to start
    if(pos === null) return dice === 6;
    
    // In home straight
    if(typeof pos === 'string') {
        const num = parseInt(pos.split('-')[1]);
        return num + dice <= 5;
    }
    
    // On main board
    const path = PATHS[color];
    const idx = path.indexOf(pos);
    if(idx === -1) return false;
    
    const newIdx = idx + dice;
    if(newIdx >= 52) {
        // Entering home straight
        return (newIdx - 52) < 5;
    }
    return true;
}

function highlightPlayablePawns() {
    document.querySelectorAll('.pawn').forEach(p => p.classList.remove('highlight'));
    
    const color = gameState.currentPlayer;
    for(let i = 0; i < 4; i++) {
        if(canMovePawn(color, i)) {
            const pawn = document.getElementById(`${color}-${i}`);
            if(pawn) pawn.classList.add('highlight');
        }
    }
}

function handlePawnClick(pawn) {
    if(!gameState.hasRolled) {
        document.getElementById('gameInfo').textContent = 'Roll the dice first!';
        return;
    }
    
    const pawnId = pawn.id;
    const [color, indexStr] = pawnId.split('-');
    const index = parseInt(indexStr);
    
    if(color !== gameState.currentPlayer) {
        document.getElementById('gameInfo').textContent = "Not your turn!";
        return;
    }
    
    if(!canMovePawn(color, index)) {
        document.getElementById('gameInfo').textContent = 'Invalid move!';
        return;
    }
    
    movePawn(pawnId, color, index);
}

function movePawn(pawnId, color, index) {
    const dice = gameState.diceValue;
    const currentPos = gameState.pawnPositions[pawnId];
    const pawnElement = document.getElementById(pawnId);
    
    if(!pawnElement) {
        console.error('Pawn not found:', pawnId);
        return;
    }
    
    // Remove from current position
    const parent = pawnElement.parentElement;
    if(parent) parent.removeChild(pawnElement);
    
    let newPos;
    
    if(currentPos === null) {
        // Starting from home - go to start position
        newPos = gameState.players[color].startPos;
    } else if(typeof currentPos === 'string') {
        // In home straight
        const num = parseInt(currentPos.split('-')[1]);
        newPos = `${color}-${num + dice}`;
    } else {
        // On main board
        const path = PATHS[color];
        const idx = path.indexOf(currentPos);
        const newIdx = idx + dice;
        
        if(newIdx >= 52) {
            // Enter home straight
            newPos = `${color}-${newIdx - 51}`;
        } else {
            newPos = path[newIdx];
            checkCapture(newPos, color);
        }
    }
    
    // Update state and place pawn
    gameState.pawnPositions[pawnId] = newPos;
    placePawn(pawnElement, newPos);
    
    // Clear highlights
    document.querySelectorAll('.pawn').forEach(p => p.classList.remove('highlight'));
    
    // Next turn or roll again
    if(dice === 6) {
        setTimeout(() => {
            document.getElementById('gameInfo').textContent = 'Rolled 6! Roll again!';
            gameState.hasRolled = false;
            showDiceFace(1);
        }, 500);
    } else {
        setTimeout(nextTurn, 1000);
    }
    
    checkWin();
}

function placePawn(pawnElement, pos) {
    let container;
    
    if(pos === null) {
        const [color, index] = pawnElement.id.split('-');
        container = document.getElementById(`${color}-slot-${index}`);
    } else if(typeof pos === 'string') {
        container = document.getElementById(pos);
    } else {
        container = document.getElementById(`cell-${pos}`);
    }
    
    if(container) {
        container.appendChild(pawnElement);
    } else {
        console.error('Container not found:', pos);
    }
}

function checkCapture(pos, currentColor) {
    if(SAFE_POSITIONS.includes(pos)) return;
    
    ['red', 'blue', 'green', 'yellow'].forEach(color => {
        if(color === currentColor) return;
        
        for(let i = 0; i < 4; i++) {
            const pid = `${color}-${i}`;
            if(gameState.pawnPositions[pid] === pos) {
                sendPawnHome(pid, color, i);
                document.getElementById('gameInfo').textContent = 
                    `${currentColor.toUpperCase()} captured ${color.toUpperCase()}!`;
            }
        }
    });
}

function sendPawnHome(pawnId, color, index) {
    const pawnElement = document.getElementById(pawnId);
    if(!pawnElement) return;
    
    const parent = pawnElement.parentElement;
    if(parent) parent.removeChild(pawnElement);
    
    gameState.pawnPositions[pawnId] = null;
    
    const homeSlot = document.getElementById(`${color}-slot-${index}`);
    if(homeSlot) homeSlot.appendChild(pawnElement);
}

function nextTurn() {
    const colors = ['red', 'blue', 'green', 'yellow'];
    const idx = colors.indexOf(gameState.currentPlayer);
    gameState.currentPlayer = colors[(idx + 1) % 4];
    gameState.hasRolled = false;
    gameState.diceValue = 0;
    
    showDiceFace(1);
    updateTurnIndicator();
    document.getElementById('gameInfo').textContent = 
        `${gameState.currentPlayer.toUpperCase()}'s turn - Roll the dice!`;
    
    document.querySelectorAll('.pawn').forEach(p => p.classList.remove('highlight'));
}

function updateTurnIndicator() {
    const ind = document.getElementById('turnIndicator');
    ind.textContent = `${gameState.currentPlayer.toUpperCase()}'s Turn`;
    ind.style.background = gameState.players[gameState.currentPlayer].color;
}

function checkWin() {
    ['red', 'blue', 'green', 'yellow'].forEach(color => {
        let homeCount = 0;
        for(let i = 0; i < 4; i++) {
            if(gameState.pawnPositions[`${color}-${i}`] === `${color}-5`) {
                homeCount++;
            }
        }
        if(homeCount === 4) {
            document.getElementById('gameInfo').innerHTML = 
                `<span style="font-size:24px;">🎉 ${color.toUpperCase()} WINS! 🎉</span>`;
            document.getElementById('rollBtn').disabled = true;
        }
    });
}

window.onload = initBoard;