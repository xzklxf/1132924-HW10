const BOARD_SIZE = 8;
const EMPTY = 0;
const BLACK = 1; // 玩家
const WHITE = 2; // 電腦

let board = [];
let currentPlayer = BLACK;
let gameActive = true;

// 進階AI的權重表 (佔角策略)
const WEIGHTS = [
    [100, -20, 10,  5,  5, 10, -20, 100],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [ 10,  -2, -1, -1, -1, -1,  -2,  10],
    [  5,  -2, -1, -1, -1, -1,  -2,   5],
    [  5,  -2, -1, -1, -1, -1,  -2,   5],
    [ 10,  -2, -1, -1, -1, -1,  -2,  10],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [100, -20, 10,  5,  5, 10, -20, 100]
];

const boardElement = document.getElementById('game-board');
const statusElement = document.getElementById('status');
const scoreBlackEl = document.getElementById('score-black');
const scoreWhiteEl = document.getElementById('score-white');
const difficultySelect = document.getElementById('difficulty');

function initGame() {
    board = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(EMPTY));
    // 初始佈局
    board[3][3] = WHITE;
    board[3][4] = BLACK;
    board[4][3] = BLACK;
    board[4][4] = WHITE;
    
    currentPlayer = BLACK;
    gameActive = true;
    renderBoard();
    updateScore();
    updateStatus("玩家回合 (黑棋)");
    checkValidMovesDisplay();
}

function renderBoard() {
    boardElement.innerHTML = '';
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            if (board[r][c] !== EMPTY) {
                const piece = document.createElement('div');
                piece.className = `piece ${board[r][c] === BLACK ? 'black' : 'white'}`;
                cell.appendChild(piece);
            }
            
            cell.onclick = () => handleUserClick(r, c);
            boardElement.appendChild(cell);
        }
    }
}

function updateScore() {
    let blackCount = 0;
    let whiteCount = 0;
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] === BLACK) blackCount++;
            else if (board[r][c] === WHITE) whiteCount++;
        }
    }
    scoreBlackEl.textContent = blackCount;
    scoreWhiteEl.textContent = whiteCount;
}

function isValidMove(r, c, player) {
    if (board[r][c] !== EMPTY) return false;
    
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
    ];
    
    const opponent = player === BLACK ? WHITE : BLACK;
    
    for (let [dr, dc] of directions) {
        let nr = r + dr;
        let nc = c + dc;
        let foundOpponent = false;
        
        while (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            if (board[nr][nc] === opponent) {
                foundOpponent = true;
            } else if (board[nr][nc] === player) {
                if (foundOpponent) return true;
                break;
            } else {
                break;
            }
            nr += dr;
            nc += dc;
        }
    }
    return false;
}

function getValidMoves(player) {
    let moves = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (isValidMove(r, c, player)) {
                moves.push({r, c});
            }
        }
    }
    return moves;
}

function checkValidMovesDisplay() {
    // 清除之前的提示
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move'));
    
    if (currentPlayer === BLACK && gameActive) {
        const moves = getValidMoves(BLACK);
        moves.forEach(move => {
            const index = move.r * BOARD_SIZE + move.c;
            boardElement.children[index].classList.add('valid-move');
        });
    }
}

function flipPieces(r, c, player) {
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
    ];
    const opponent = player === BLACK ? WHITE : BLACK;
    let piecesToFlip = [];

    for (let [dr, dc] of directions) {
        let nr = r + dr;
        let nc = c + dc;
        let tempFlip = [];
        
        while (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            if (board[nr][nc] === opponent) {
                tempFlip.push({r: nr, c: nc});
            } else if (board[nr][nc] === player) {
                if (tempFlip.length > 0) {
                    piecesToFlip.push(...tempFlip);
                }
                break;
            } else {
                break;
            }
            nr += dr;
            nc += dc;
        }
    }

    // 執行翻轉 (包含視覺動畫與依序翻轉效果)
    board[r][c] = player;
    renderSinglePiece(r, c, player); // 放置新棋子

    piecesToFlip.forEach((pos, index) => {
        // 依序翻棋 (setTimeout 實現視覺延遲)
        setTimeout(() => {
            board[pos.r][pos.c] = player;
            const cellIndex = pos.r * BOARD_SIZE + pos.c;
            const cell = boardElement.children[cellIndex];
            const piece = cell.querySelector('.piece');
            
            // 翻轉動畫
            piece.style.transform = 'rotateY(90deg)';
            setTimeout(() => {
                piece.className = `piece ${player === BLACK ? 'black' : 'white'}`;
                piece.style.transform = 'rotateY(0deg)';
                updateScore();
            }, 200);
        }, index * 100); // 每顆棋子間隔 100ms
    });
    
    return piecesToFlip.length * 100 + 300; // 返回總動畫時間
}

function renderSinglePiece(r, c, player) {
    const index = r * BOARD_SIZE + c;
    const cell = boardElement.children[index];
    cell.innerHTML = '';
    const piece = document.createElement('div');
    piece.className = `piece ${player === BLACK ? 'black' : 'white'}`;
    cell.appendChild(piece);
    cell.classList.remove('valid-move');
}

function handleUserClick(r, c) {
    if (!gameActive || currentPlayer !== BLACK) return;
    if (!isValidMove(r, c, BLACK)) return;

    const animationTime = flipPieces(r, c, BLACK);
    updateScore();
    
    currentPlayer = WHITE;
    updateStatus("電腦思考中...");
    
    // 等待動畫結束後電腦再下
    setTimeout(() => {
        computerTurn();
    }, animationTime + 500);
}

function computerTurn() {
    if (!gameActive) return;

    const moves = getValidMoves(WHITE);
    
    if (moves.length === 0) {
        if (getValidMoves(BLACK).length === 0) {
            endGame();
        } else {
            updateStatus("電腦無路可走，玩家回合");
            currentPlayer = BLACK;
            checkValidMovesDisplay();
        }
        return;
    }

    let bestMove;
    const difficulty = difficultySelect.value;

    if (difficulty === 'basic') {
        // 基本：隨機選擇
        bestMove = moves[Math.floor(Math.random() * moves.length)];
    } else {
        // 進階：權重判斷
        let maxWeight = -9999;
        let bestMoves = [];
        
        for (let move of moves) {
            let weight = WEIGHTS[move.r][move.c];
            if (weight > maxWeight) {
                maxWeight = weight;
                bestMoves = [move];
            } else if (weight === maxWeight) {
                bestMoves.push(move);
            }
        }
        bestMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
    }

    const animationTime = flipPieces(bestMove.r, bestMove.c, WHITE);
    updateScore();

    setTimeout(() => {
        if (getValidMoves(BLACK).length === 0) {
            if (getValidMoves(WHITE).length === 0) {
                endGame();
            } else {
                updateStatus("玩家無路可走，電腦繼續");
                setTimeout(computerTurn, 1000);
            }
        } else {
            currentPlayer = BLACK;
            updateStatus("玩家回合 (黑棋)");
            checkValidMovesDisplay();
        }
    }, animationTime + 200);
}

function updateStatus(msg) {
    statusElement.textContent = msg;
}

function endGame() {
    gameActive = false;
    let blackScore = parseInt(scoreBlackEl.textContent);
    let whiteScore = parseInt(scoreWhiteEl.textContent);
    let msg = "";
    if (blackScore > whiteScore) msg = "遊戲結束，玩家獲勝！";
    else if (whiteScore > blackScore) msg = "遊戲結束，電腦獲勝！";
    else msg = "遊戲結束，平手！";
    updateStatus(msg);
    alert(msg);
}

function resetGame() {
    initGame();
}

// 啟動遊戲
initGame();