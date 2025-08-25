
// Class to track the game state
class GameState {
  constructor() {
    this.board = Array(9).fill(null); 
    this.currentPlayer = "X";
    this.isGameOver = false;
    this.winner = null;
    this.winningLine = [];
  }

  placeMark(index) {
    if (this.isGameOver || this.board[index] !== null) {
      return false;
    }
    this.board[index] = this.currentPlayer;
    return true;
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";
  }

  reset() {
    this.board = Array(9).fill(null);
    this.currentPlayer = "X";
    this.isGameOver = false;
    this.winner = null;
    this.winningLine = [];
  }
}

// Class to check for winner or draw
class GameLogic {
  checkWinner(board) {
    const winningCombinations = [
      // Rows
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      // Columns
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      // Diagonals
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (const line of winningCombinations) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line }; // Return winner and the winning line
      }
    }
    return { winner: null, line: [] }; // if no winner then its a draw
  }

  checkDraw(board) {
    return board.every((cell) => cell !== null);
  }
}

// Main game class that encapsulates gameState and gameLogic
class TicTacToeFacade {
  constructor() {
    this.gameState = new GameState();
    this.gameLogic = new GameLogic();
  }

  playMove(index) {
    if (!this.gameState.isGameOver) {
      const moveSuccessful = this.gameState.placeMark(index);
      if (moveSuccessful) {
        const { winner, line } = this.gameLogic.checkWinner(
          this.gameState.board
        );
        if (winner) {
          this.gameState.isGameOver = true;
          this.gameState.winner = winner;
          this.gameState.winningLine = line;
        } else if (this.gameLogic.checkDraw(this.gameState.board)) {
          this.gameState.isGameOver = true;
        } else {
          this.gameState.switchPlayer();
        }
      }
    }
    return this._getCurrentState();
  }

  resetGame() {
    this.gameState.reset();
    return this._getCurrentState();
  }

  // Helper to package the state for the UI
  _getCurrentState() {
    return {
      board: this.gameState.board,
      currentPlayer: this.gameState.currentPlayer,
      isGameOver: this.gameState.isGameOver,
      winner: this.gameState.winner,
      winningLine: this.gameState.winningLine,
    };
  }
}


// select all UI components for manipulation
const statusDisplay = document.getElementById("status");
const boardElement = document.getElementById("board");
const cells = document.querySelectorAll(".cell");
const resetButton = document.getElementById("resetButton");

const game = new TicTacToeFacade(); // The UI's only interaction point

function updateUI(gameState) {
  // Update the cells
  gameState.board.forEach((value, index) => {
    const cell = cells[index];
    cell.textContent = value;
    cell.className = "cell"; // Reset classes
    if (value) {
      cell.classList.add(value.toLowerCase());
    }
  });

  // Highlight winning cells
  if (gameState.winner) {
    gameState.winningLine.forEach((index) => {
      cells[index].classList.add("win");
    });
  }

  // Update the status message
  if (gameState.winner) {
    statusDisplay.textContent = `Player ${gameState.winner} Wins!`;
  } else if (gameState.isGameOver) {
    statusDisplay.textContent = "It's a Draw!";
  } else {
    statusDisplay.textContent = `Player ${gameState.currentPlayer}'s Turn`;
  }
}

function handleCellClick(event) {
  const clickedCell = event.target;
  if (clickedCell.classList.contains("cell")) {
    const row = parseInt(clickedCell.dataset.row);
    const col = parseInt(clickedCell.dataset.col);
    const index = row * 3 + col; // Convert (row, col) to a single index

    const newState = game.playMove(index);
    updateUI(newState);
  }
}

function handleResetClick() {
  const newState = game.resetGame();
  updateUI(newState);
}

// event listeners to handle clicks on board cells and reset button
boardElement.addEventListener("click", handleCellClick);
resetButton.addEventListener("click", handleResetClick);