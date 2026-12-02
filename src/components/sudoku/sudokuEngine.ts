export type SudokuDifficulty = 'easy' | 'medium' | 'hard'

export interface SudokuPuzzle {
  puzzle: number[]
  solution: number[]
  difficulty: SudokuDifficulty
}

export const DIFFICULTY_META: Record<
  SudokuDifficulty,
  { label: string; targetClues: number }
> = {
  easy: { label: 'Fácil', targetClues: 38 },
  medium: { label: 'Media', targetClues: 31 },
  hard: { label: 'Difícil', targetClues: 25 },
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function isValidPlacement(
  board: number[],
  index: number,
  digit: number,
): boolean {
  const row = Math.floor(index / 9)
  const col = index % 9

  for (let c = 0; c < 9; c++) {
    if (board[row * 9 + c] === digit) return false
  }

  for (let r = 0; r < 9; r++) {
    if (board[r * 9 + col] === digit) return false
  }

  const boxRow = Math.floor(row / 3) * 3
  const boxCol = Math.floor(col / 3) * 3
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (board[r * 9 + c] === digit) return false
    }
  }

  return true
}

function fillBoard(board: number[]): boolean {
  const emptyIndex = board.indexOf(0)
  if (emptyIndex === -1) return true

  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
  for (const digit of digits) {
    if (isValidPlacement(board, emptyIndex, digit)) {
      board[emptyIndex] = digit
      if (fillBoard(board)) return true
      board[emptyIndex] = 0
    }
  }

  return false
}

function findBestEmptyCell(board: number[]): {
  index: number
  candidates: number[]
} | null {
  let bestIndex = -1
  let bestCandidates: number[] = []

  for (let i = 0; i < 81; i++) {
    if (board[i] !== 0) continue
    const candidates: number[] = []
    for (let d = 1; d <= 9; d++) {
      if (isValidPlacement(board, i, d)) {
        candidates.push(d)
      }
    }
    if (candidates.length === 0) {
      return { index: i, candidates }
    }
    if (bestIndex === -1 || candidates.length < bestCandidates.length) {
      bestIndex = i
      bestCandidates = candidates
      if (candidates.length === 1) break
    }
  }

  return bestIndex === -1 ? null : { index: bestIndex, candidates: bestCandidates }
}

function countSolutions(board: number[], limit = 2): number {
  const next = findBestEmptyCell(board)
  if (!next) return 1
  if (next.candidates.length === 0) return 0

  let total = 0
  for (const digit of next.candidates) {
    board[next.index] = digit
    total += countSolutions(board, limit - total)
    board[next.index] = 0
    if (total >= limit) return total
  }
  return total
}

export function generateSudoku(difficulty: SudokuDifficulty): SudokuPuzzle {
  const solution = Array<number>(81).fill(0)
  fillBoard(solution)

  const puzzle = [...solution]
  const targetClues = DIFFICULTY_META[difficulty].targetClues
  let clues = 81

  const indices = shuffle(Array.from({ length: 81 }, (_, i) => i))

  for (const index of indices) {
    if (clues <= targetClues) break

    const backup = puzzle[index]
    puzzle[index] = 0

    const testBoard = [...puzzle]
    if (countSolutions(testBoard, 2) !== 1) {
      puzzle[index] = backup
    } else {
      clues--
    }
  }

  return { puzzle, solution, difficulty }
}

export function getConflicts(board: number[]): Set<number> {
  const conflicts = new Set<number>()

  for (let i = 0; i < 81; i++) {
    const val = board[i]
    if (val === 0) continue

    const row = Math.floor(i / 9)
    const col = i % 9

    for (let c = 0; c < 9; c++) {
      const idx = row * 9 + c
      if (idx !== i && board[idx] === val) {
        conflicts.add(i)
        conflicts.add(idx)
      }
    }

    for (let r = 0; r < 9; r++) {
      const idx = r * 9 + col
      if (idx !== i && board[idx] === val) {
        conflicts.add(i)
        conflicts.add(idx)
      }
    }

    const boxRow = Math.floor(row / 3) * 3
    const boxCol = Math.floor(col / 3) * 3
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        const idx = r * 9 + c
        if (idx !== i && board[idx] === val) {
          conflicts.add(i)
          conflicts.add(idx)
        }
      }
    }
  }

  return conflicts
}

export function isSameGroup(a: number, b: number): boolean {
  if (a === b) return false
  const rowA = Math.floor(a / 9)
  const colA = a % 9
  const rowB = Math.floor(b / 9)
  const colB = b % 9

  if (rowA === rowB || colA === colB) return true

  return (
    Math.floor(rowA / 3) === Math.floor(rowB / 3) &&
    Math.floor(colA / 3) === Math.floor(colB / 3)
  )
}

export function isBoardSolved(board: number[], solution: number[]): boolean {
  for (let i = 0; i < 81; i++) {
    if (board[i] !== solution[i]) return false
  }
  return true
}

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
