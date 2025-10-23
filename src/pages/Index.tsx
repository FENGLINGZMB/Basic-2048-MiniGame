import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";

type Board = (number | null)[][];

const Index = () => {
  const [board, setBoard] = useState<Board>(initBoard());
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  function initBoard(): Board {
    const newBoard: Board = Array(4).fill(null).map(() => Array(4).fill(null));
    addRandomTile(newBoard);
    addRandomTile(newBoard);
    return newBoard;
  }

  function addRandomTile(board: Board) {
    const emptyTiles: [number, number][] = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (board[i][j] === null) {
          emptyTiles.push([i, j]);
        }
      }
    }
    if (emptyTiles.length > 0) {
      const [row, col] = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
      board[row][col] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  const move = useCallback((direction: "up" | "down" | "left" | "right") => {
    let newBoard = board.map(row => [...row]);
    let moved = false;
    let newScore = score;

    const moveLeft = (board: Board) => {
      for (let i = 0; i < 4; i++) {
        const row = board[i].filter(cell => cell !== null);
        for (let j = 0; j < row.length - 1; j++) {
          if (row[j] === row[j + 1]) {
            row[j] = (row[j]! * 2);
            newScore += row[j]!;
            row.splice(j + 1, 1);
          }
        }
        while (row.length < 4) row.push(null);
        if (JSON.stringify(row) !== JSON.stringify(board[i])) moved = true;
        board[i] = row;
      }
    };

    const rotate = (board: Board) => {
      return board[0].map((_, i) => board.map(row => row[i]).reverse());
    };

    if (direction === "left") {
      moveLeft(newBoard);
    } else if (direction === "right") {
      newBoard = rotate(rotate(newBoard));
      moveLeft(newBoard);
      newBoard = rotate(rotate(newBoard));
    } else if (direction === "up") {
      newBoard = rotate(rotate(rotate(newBoard)));
      moveLeft(newBoard);
      newBoard = rotate(newBoard);
    } else if (direction === "down") {
      newBoard = rotate(newBoard);
      moveLeft(newBoard);
      newBoard = rotate(rotate(rotate(newBoard)));
    }

    if (moved) {
      addRandomTile(newBoard);
      setBoard(newBoard);
      setScore(newScore);
      if (isGameOver(newBoard)) {
        setGameOver(true);
      }
    }
  }, [board, score]);

  function isGameOver(board: Board): boolean {
    // Check for empty tiles
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (board[i][j] === null) return false;
      }
    }
    // Check for possible merges
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (j < 3 && board[i][j] === board[i][j + 1]) return false;
        if (i < 3 && board[i][j] === board[i + 1][j]) return false;
      }
    }
    return true;
  }

  const resetGame = () => {
    setBoard(initBoard());
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      if (e.key === "ArrowUp") {
        e.preventDefault();
        move("up");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        move("down");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        move("left");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        move("right");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [move, gameOver]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8ef]">
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4 text-[#776e65]">2048</h1>
        
        <div className="mb-4 flex gap-4 justify-center items-center">
          <div className="bg-[#bbada0] px-6 py-3 rounded">
            <div className="text-sm text-[#eee4da]">得分</div>
            <div className="text-2xl font-bold text-white">{score}</div>
          </div>
          <Button onClick={resetGame} className="bg-[#8f7a66] hover:bg-[#9f8a76] text-white">
            新游戏
          </Button>
        </div>

        <div className="bg-[#bbada0] p-4 rounded-lg inline-block">
          <div className="grid grid-cols-4 gap-3">
            {board.map((row, i) =>
              row.map((cell, j) => (
                <div
                  key={`${i}-${j}`}
                  className={`w-20 h-20 rounded flex items-center justify-center text-3xl font-bold transition-all ${
                    cell ? `tile-${cell}` : "bg-[#cdc1b4]/50"
                  }`}
                >
                  {cell || ""}
                </div>
              ))
            )}
          </div>
        </div>

        {gameOver && (
          <div className="mt-4 text-2xl font-bold text-[#776e65]">
            游戏结束！
          </div>
        )}

        <div className="mt-4 text-sm text-[#776e65]">
          使用方向键移动方块
        </div>
      </div>
    </div>
  );
};

export default Index;
