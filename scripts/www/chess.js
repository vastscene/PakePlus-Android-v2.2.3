class ChessAI {
    constructor(game, color = 'black', depth = 3) {
        this.game = game;
        this.color = color;
        this.depth = depth;
        this.opponent = color === 'white' ? 'black' : 'white';
        
        // 棋子价值表
        this.pieceValues = {
            pawn: 100,
            knight: 320,
            bishop: 330,
            rook: 500,
            queen: 900,
            king: 20000
        };
        
        // 位置评估表（鼓励棋子占据好位置）
        this.positionTables = {
            pawn: [
                [0,  0,  0,  0,  0,  0,  0,  0],
                [50, 50, 50, 50, 50, 50, 50, 50],
                [10, 10, 20, 30, 30, 20, 10, 10],
                [5,  5, 10, 25, 25, 10,  5,  5],
                [0,  0,  0, 20, 20,  0,  0,  0],
                [5, -5,-10,  0,  0,-10, -5,  5],
                [5, 10, 10,-20,-20, 10, 10,  5],
                [0,  0,  0,  0,  0,  0,  0,  0]
            ],
            knight: [
                [-50,-40,-30,-30,-30,-30,-40,-50],
                [-40,-20,  0,  0,  0,  0,-20,-40],
                [-30,  0, 10, 15, 15, 10,  0,-30],
                [-30,  5, 15, 20, 20, 15,  5,-30],
                [-30,  0, 15, 20, 20, 15,  0,-30],
                [-30,  5, 10, 15, 15, 10,  5,-30],
                [-40,-20,  0,  5,  5,  0,-20,-40],
                [-50,-40,-30,-30,-30,-30,-40,-50]
            ],
            bishop: [
                [-20,-10,-10,-10,-10,-10,-10,-20],
                [-10,  0,  0,  0,  0,  0,  0,-10],
                [-10,  0,  5, 10, 10,  5,  0,-10],
                [-10,  5,  5, 10, 10,  5,  5,-10],
                [-10,  0, 10, 10, 10, 10,  0,-10],
                [-10, 10, 10, 10, 10, 10, 10,-10],
                [-10,  5,  0,  0,  0,  0,  5,-10],
                [-20,-10,-10,-10,-10,-10,-10,-20]
            ],
            rook: [
                [0,  0,  0,  0,  0,  0,  0,  0],
                [5, 10, 10, 10, 10, 10, 10,  5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [-5,  0,  0,  0,  0,  0,  0, -5],
                [0,  0,  0,  5,  5,  0,  0,  0]
            ],
            queen: [
                [-20,-10,-10, -5, -5,-10,-10,-20],
                [-10,  0,  0,  0,  0,  0,  0,-10],
                [-10,  0,  5,  5,  5,  5,  0,-10],
                [-5,  0,  5,  5,  5,  5,  0, -5],
                [0,  0,  5,  5,  5,  5,  0, -5],
                [-10,  5,  5,  5,  5,  5,  0,-10],
                [-10,  0,  5,  0,  0,  0,  0,-10],
                [-20,-10,-10, -5, -5,-10,-10,-20]
            ],
            king: [
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-30,-40,-40,-50,-50,-40,-40,-30],
                [-20,-30,-30,-40,-40,-30,-30,-20],
                [-10,-20,-20,-20,-20,-20,-20,-10],
                [20, 20,  0,  0,  0,  0, 20, 20],
                [20, 30, 10,  0,  0, 10, 30, 20]
            ]
        };
    }
    
    makeMove() {
        const bestMove = this.findBestMove();
        if (bestMove) {
            this.game.movePiece(bestMove.from.row, bestMove.from.col, bestMove.to.row, bestMove.to.col);
        }
    }
    
    findBestMove() {
        let bestMove = null;
        let bestValue = -Infinity;
        
        const allMoves = this.getAllValidMoves(this.color);
        
        // 打乱移动顺序增加变化性
        this.shuffleArray(allMoves);
        
        for (const move of allMoves) {
            // 执行移动
            const capturedPiece = this.game.board[move.to.row][move.to.col];
            const movingPiece = this.game.board[move.from.row][move.from.col];
            
            this.game.board[move.to.row][move.to.col] = movingPiece;
            this.game.board[move.from.row][move.from.col] = null;
            
            // 评估这个移动
            const moveValue = this.minimax(this.depth - 1, -Infinity, Infinity, false);
            
            // 撤销移动
            this.game.board[move.from.row][move.from.col] = movingPiece;
            this.game.board[move.to.row][move.to.col] = capturedPiece;
            
            if (moveValue > bestValue) {
                bestValue = moveValue;
                bestMove = move;
            }
        }
        
        return bestMove;
    }
    
    minimax(depth, alpha, beta, isMaximizing) {
        // 检查游戏结束
        if (this.game.isCheckmate(this.color)) return -100000;
        if (this.game.isCheckmate(this.opponent)) return 100000;
        
        if (depth === 0) {
            return this.evaluateBoard();
        }
        
        const currentColor = isMaximizing ? this.color : this.opponent;
        const allMoves = this.getAllValidMoves(currentColor);
        
        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of allMoves) {
                const capturedPiece = this.game.board[move.to.row][move.to.col];
                const movingPiece = this.game.board[move.from.row][move.from.col];
                
                this.game.board[move.to.row][move.to.col] = movingPiece;
                this.game.board[move.from.row][move.from.col] = null;
                
                const evalScore = this.minimax(depth - 1, alpha, beta, false);
                
                this.game.board[move.from.row][move.from.col] = movingPiece;
                this.game.board[move.to.row][move.to.col] = capturedPiece;
                
                maxEval = Math.max(maxEval, evalScore);
                alpha = Math.max(alpha, evalScore);
                if (beta <= alpha) break; // Alpha-Beta剪枝
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of allMoves) {
                const capturedPiece = this.game.board[move.to.row][move.to.col];
                const movingPiece = this.game.board[move.from.row][move.from.col];
                
                this.game.board[move.to.row][move.to.col] = movingPiece;
                this.game.board[move.from.row][move.from.col] = null;
                
                const evalScore = this.minimax(depth - 1, alpha, beta, true);
                
                this.game.board[move.from.row][move.from.col] = movingPiece;
                this.game.board[move.to.row][move.to.col] = capturedPiece;
                
                minEval = Math.min(minEval, evalScore);
                beta = Math.min(beta, evalScore);
                if (beta <= alpha) break; // Alpha-Beta剪枝
            }
            return minEval;
        }
    }
    
    getAllValidMoves(color) {
        const moves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.game.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.game.getValidMoves(row, col, piece);
                    for (const move of validMoves) {
                        moves.push({
                            from: { row, col },
                            to: move,
                            piece: piece
                        });
                    }
                }
            }
        }
        return moves;
    }
    
    evaluateBoard() {
        let score = 0;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.game.board[row][col];
                if (piece) {
                    const value = this.getPieceValue(piece, row, col);
                    if (piece.color === this.color) {
                        score += value;
                    } else {
                        score -= value;
                    }
                }
            }
        }
        
        // 额外评估：机动性
        const myMoves = this.getAllValidMoves(this.color).length;
        const opponentMoves = this.getAllValidMoves(this.opponent).length;
        score += (myMoves - opponentMoves) * 10;
        
        // 将军奖励
        if (this.game.isInCheck(this.opponent)) {
            score += 50;
        }
        if (this.game.isInCheck(this.color)) {
            score -= 50;
        }
        
        return score;
    }
    
    getPieceValue(piece, row, col) {
        let value = this.pieceValues[piece.type];
        
        // 添加位置评估
        let tableRow = row;
        if (piece.color === 'white') {
            tableRow = 7 - row; // 白方需要翻转表格
        }
        
        const positionValue = this.positionTables[piece.type][tableRow][col];
        value += positionValue;
        
        return value;
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

class ChessGame {
    constructor(gameMode = 'pvp') {
        this.board = [];
        this.currentPlayer = 'white';
        this.selectedPiece = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.lastMove = null;
        this.gameOver = false;
        this.gameMode = gameMode; // 'pvp' 或 'pve'
        this.ai = null;
        this.isAIThinking = false;
        
        // 棋子Unicode符号
        this.pieces = {
            white: {
                king: '♔', queen: '♕', rook: '♖', 
                bishop: '♗', knight: '♘', pawn: '♙'
            },
            black: {
                king: '♚', queen: '♛', rook: '♜', 
                bishop: '♝', knight: '♞', pawn: '♟'
            }
        };
        
        this.initBoard();
        this.renderBoard();
        this.attachEventListeners();
        
        // 如果是人机模式，创建AI
        if (this.gameMode === 'pve') {
            this.ai = new ChessAI(this, 'black', 3);
        }
    }
    
    initBoard() {
        // 初始化8x8棋盘
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // 放置黑方棋子
        this.board[0] = [
            { type: 'rook', color: 'black' },
            { type: 'knight', color: 'black' },
            { type: 'bishop', color: 'black' },
            { type: 'queen', color: 'black' },
            { type: 'king', color: 'black' },
            { type: 'bishop', color: 'black' },
            { type: 'knight', color: 'black' },
            { type: 'rook', color: 'black' }
        ];
        this.board[1] = Array(8).fill(null).map(() => ({ type: 'pawn', color: 'black' }));
        
        // 放置白方棋子
        this.board[6] = Array(8).fill(null).map(() => ({ type: 'pawn', color: 'white' }));
        this.board[7] = [
            { type: 'rook', color: 'white' },
            { type: 'knight', color: 'white' },
            { type: 'bishop', color: 'white' },
            { type: 'queen', color: 'white' },
            { type: 'king', color: 'white' },
            { type: 'bishop', color: 'white' },
            { type: 'knight', color: 'white' },
            { type: 'rook', color: 'white' }
        ];
    }
    
    renderBoard() {
        const boardElement = document.getElementById('board');
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.className = `cell ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    const pieceSpan = document.createElement('span');
                    pieceSpan.className = 'piece';
                    pieceSpan.textContent = this.pieces[piece.color][piece.type];
                    cell.appendChild(pieceSpan);
                }
                
                // 高亮选中的棋子
                if (this.selectedPiece && this.selectedPiece.row === row && this.selectedPiece.col === col) {
                    cell.classList.add('selected');
                }
                
                // 高亮上次移动
                if (this.lastMove) {
                    if ((this.lastMove.from.row === row && this.lastMove.from.col === col) ||
                        (this.lastMove.to.row === row && this.lastMove.to.col === col)) {
                        cell.classList.add('last-move');
                    }
                }
                
                // 高亮有效移动
                if (this.validMoves.some(move => move.row === row && move.col === col)) {
                    if (this.board[row][col]) {
                        cell.classList.add('valid-capture');
                    } else {
                        cell.classList.add('valid-move');
                    }
                }
                
                boardElement.appendChild(cell);
            }
        }
        
        this.updateGameInfo();
    }
    
    attachEventListeners() {
        const board = document.getElementById('board');
        board.addEventListener('click', (e) => this.handleCellClick(e));
        
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
        document.getElementById('undo-btn').addEventListener('click', () => this.undoMove());
    }
    
    handleCellClick(e) {
        if (this.gameOver || this.isAIThinking) return;
        
        // 人机模式下，玩家只能控制白方
        if (this.gameMode === 'pve' && this.currentPlayer !== 'white') return;
        
        const cell = e.target.closest('.cell');
        if (!cell) return;
        
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const piece = this.board[row][col];
        
        // 如果点击了有效移动位置
        if (this.validMoves.some(move => move.row === row && move.col === col)) {
            this.movePiece(this.selectedPiece.row, this.selectedPiece.col, row, col);
            return;
        }
        
        // 如果点击了自己的棋子
        if (piece && piece.color === this.currentPlayer) {
            this.selectedPiece = { row, col, piece };
            this.validMoves = this.getValidMoves(row, col, piece);
            this.renderBoard();
        } else {
            this.selectedPiece = null;
            this.validMoves = [];
            this.renderBoard();
        }
    }
    
    getValidMoves(row, col, piece) {
        const moves = [];
        const color = piece.color;
        const opponent = color === 'white' ? 'black' : 'white';
        
        switch (piece.type) {
            case 'pawn':
                moves.push(...this.getPawnMoves(row, col, color));
                break;
            case 'rook':
                moves.push(...this.getRookMoves(row, col, color));
                break;
            case 'knight':
                moves.push(...this.getKnightMoves(row, col, color));
                break;
            case 'bishop':
                moves.push(...this.getBishopMoves(row, col, color));
                break;
            case 'queen':
                moves.push(...this.getQueenMoves(row, col, color));
                break;
            case 'king':
                moves.push(...this.getKingMoves(row, col, color));
                break;
        }
        
        // 过滤掉会导致自己被将军的移动
        return moves.filter(move => !this.wouldBeInCheck(row, col, move.row, move.col, color));
    }
    
    getPawnMoves(row, col, color) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;
        
        // 向前一格
        if (this.isValidPosition(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col });
            
            // 初始位置可以走两格
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col });
            }
        }
        
        // 斜向吃子
        for (const dc of [-1, 1]) {
            const newCol = col + dc;
            if (this.isValidPosition(row + direction, newCol)) {
                const target = this.board[row + direction][newCol];
                if (target && target.color !== color) {
                    moves.push({ row: row + direction, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    getRookMoves(row, col, color) {
        return this.getLinearMoves(row, col, color, [[0, 1], [0, -1], [1, 0], [-1, 0]]);
    }
    
    getBishopMoves(row, col, color) {
        return this.getLinearMoves(row, col, color, [[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    }
    
    getQueenMoves(row, col, color) {
        return this.getLinearMoves(row, col, color, [
            [0, 1], [0, -1], [1, 0], [-1, 0],
            [1, 1], [1, -1], [-1, 1], [-1, -1]
        ]);
    }
    
    getLinearMoves(row, col, color, directions) {
        const moves = [];
        
        for (const [dr, dc] of directions) {
            let newRow = row + dr;
            let newCol = col + dc;
            
            while (this.isValidPosition(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (target.color !== color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }
                newRow += dr;
                newCol += dc;
            }
        }
        
        return moves;
    }
    
    getKnightMoves(row, col, color) {
        const moves = [];
        const jumps = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        
        for (const [dr, dc] of jumps) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    getKingMoves(row, col, color) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
    
    wouldBeInCheck(fromRow, fromCol, toRow, toCol, color) {
        // 模拟移动
        const originalPiece = this.board[toRow][toCol];
        const movingPiece = this.board[fromRow][fromCol];
        
        this.board[toRow][toCol] = movingPiece;
        this.board[fromRow][fromCol] = null;
        
        const inCheck = this.isInCheck(color);
        
        // 恢复棋盘
        this.board[fromRow][fromCol] = movingPiece;
        this.board[toRow][toCol] = originalPiece;
        
        return inCheck;
    }
    
    isInCheck(color) {
        // 找到国王位置
        let kingRow, kingCol;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingRow = row;
                    kingCol = col;
                    break;
                }
            }
        }
        
        // 检查对方是否能攻击到国王
        const opponent = color === 'white' ? 'black' : 'white';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponent) {
                    const attacks = this.getAttackingMoves(row, col, piece);
                    if (attacks.some(move => move.row === kingRow && move.col === kingCol)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    getAttackingMoves(row, col, piece) {
        // 获取棋子可以攻击的所有位置（不考虑是否会导致自己被将军）
        const moves = [];
        
        switch (piece.type) {
            case 'pawn':
                const direction = piece.color === 'white' ? -1 : 1;
                for (const dc of [-1, 1]) {
                    if (this.isValidPosition(row + direction, col + dc)) {
                        moves.push({ row: row + direction, col: col + dc });
                    }
                }
                break;
            case 'rook':
                moves.push(...this.getLinearMoves(row, col, piece.color, [[0, 1], [0, -1], [1, 0], [-1, 0]]));
                break;
            case 'knight':
                moves.push(...this.getKnightMoves(row, col, piece.color));
                break;
            case 'bishop':
                moves.push(...this.getLinearMoves(row, col, piece.color, [[1, 1], [1, -1], [-1, 1], [-1, -1]]));
                break;
            case 'queen':
                moves.push(...this.getLinearMoves(row, col, piece.color, [
                    [0, 1], [0, -1], [1, 0], [-1, 0],
                    [1, 1], [1, -1], [-1, 1], [-1, -1]
                ]));
                break;
            case 'king':
                moves.push(...this.getKingMoves(row, col, piece.color));
                break;
        }
        
        return moves;
    }
    
    movePiece(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        
        // 保存移动历史
        this.moveHistory.push({
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: { ...piece },
            capturedPiece: capturedPiece ? { ...capturedPiece } : null,
            currentPlayer: this.currentPlayer
        });
        
        // 执行移动
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // 记录被吃的棋子
        if (capturedPiece) {
            this.capturedPieces[piece.color].push(capturedPiece);
        }
        
        // 兵升变
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            piece.type = 'queen'; // 自动升变为皇后
        }
        
        // 更新上次移动
        this.lastMove = { from: { row: fromRow, col: fromCol }, to: { row: toRow, col: toCol } };
        
        // 切换玩家
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        
        // 清除选中状态
        this.selectedPiece = null;
        this.validMoves = [];
        
        // 检查游戏状态
        this.checkGameState();
        
        this.renderBoard();
        
        // 如果是人机模式且轮到AI，让AI走棋
        if (this.gameMode === 'pve' && this.currentPlayer === 'black' && !this.gameOver) {
            this.isAIThinking = true;
            document.getElementById('message').textContent = 'AI思考中...';
            
            // 使用setTimeout让UI有时间更新
            setTimeout(() => {
                this.ai.makeMove();
                this.isAIThinking = false;
            }, 500);
        }
    }
    
    checkGameState() {
        const messageElement = document.getElementById('message');
        
        if (this.isAIThinking) return;
        
        // 检查当前玩家是否被将军
        if (this.isInCheck(this.currentPlayer)) {
            // 检查是否被将死
            if (this.isCheckmate(this.currentPlayer)) {
                this.gameOver = true;
                const winner = this.currentPlayer === 'white' ? '黑方' : '白方';
                messageElement.textContent = `将死！${winner}获胜！`;
                messageElement.className = 'message success';
            } else {
                messageElement.textContent = '将军！';
                messageElement.className = 'message';
            }
        } else {
            messageElement.textContent = '';
        }
    }
    
    isCheckmate(color) {
        // 检查是否有任何合法移动
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = this.getValidMoves(row, col, piece);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    
    undoMove() {
        if (this.moveHistory.length === 0 || this.gameOver || this.isAIThinking) return;
        
        // 人机模式下，悔棋需要撤销两步（玩家和AI的各一步）
        const undoCount = (this.gameMode === 'pve' && this.moveHistory.length >= 2) ? 2 : 1;
        
        for (let i = 0; i < undoCount; i++) {
            if (this.moveHistory.length === 0) break;
            
            const lastMove = this.moveHistory.pop();
            
            // 恢复棋盘
            this.board[lastMove.from.row][lastMove.from.col] = lastMove.piece;
            this.board[lastMove.to.row][lastMove.to.col] = lastMove.capturedPiece;
            
            // 恢复被吃的棋子
            if (lastMove.capturedPiece) {
                const capturedArray = this.capturedPieces[lastMove.piece.color];
                capturedArray.pop();
            }
            
            // 恢复玩家
            this.currentPlayer = lastMove.currentPlayer;
            
            // 恢复上次移动
            if (this.moveHistory.length > 0) {
                const prevMove = this.moveHistory[this.moveHistory.length - 1];
                this.lastMove = { from: prevMove.from, to: prevMove.to };
            } else {
                this.lastMove = null;
            }
        }
        
        // 清除游戏结束状态
        this.gameOver = false;
        document.getElementById('message').textContent = '';
        
        // 清除选中状态
        this.selectedPiece = null;
        this.validMoves = [];
        
        this.renderBoard();
    }
    
    resetGame() {
        this.board = [];
        this.currentPlayer = 'white';
        this.selectedPiece = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.lastMove = null;
        this.gameOver = false;
        this.isAIThinking = false;
        
        document.getElementById('message').textContent = '';
        
        this.initBoard();
        this.renderBoard();
    }
    
    updateGameInfo() {
        const turnText = this.isAIThinking ? 'AI思考中...' : (this.currentPlayer === 'white' ? '白方' : '黑方');
        document.getElementById('turn').textContent = turnText;
        
        document.getElementById('captured-white').textContent = this.capturedPieces.black
            .map(p => this.pieces[p.color][p.type])
            .join(' ');
        
        document.getElementById('captured-black').textContent = this.capturedPieces.white
            .map(p => this.pieces[p.color][p.type])
            .join(' ');
    }
}

// 游戏管理器
class GameManager {
    constructor() {
        this.game = null;
        this.modeSelection = document.getElementById('mode-selection');
        this.gameInterface = document.getElementById('game-interface');
        
        this.attachModeSelectionListeners();
    }
    
    attachModeSelectionListeners() {
        document.getElementById('pve-btn').addEventListener('click', () => {
            this.startGame('pve');
        });
        
        document.getElementById('pvp-btn').addEventListener('click', () => {
            this.startGame('pvp');
        });
        
        document.getElementById('change-mode-btn').addEventListener('click', () => {
            this.showModeSelection();
        });
    }
    
    startGame(mode) {
        this.modeSelection.style.display = 'none';
        this.gameInterface.classList.remove('hidden');
        
        if (this.game) {
            // 如果已有游戏实例，重置它
            this.game.gameMode = mode;
            this.game.resetGame();
            if (mode === 'pve') {
                this.game.ai = new ChessAI(this.game, 'black', 3);
            } else {
                this.game.ai = null;
            }
        } else {
            // 创建新游戏
            this.game = new ChessGame(mode);
        }
    }
    
    showModeSelection() {
        this.modeSelection.style.display = 'block';
        this.gameInterface.classList.add('hidden');
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    window.gameManager = new GameManager();
});
