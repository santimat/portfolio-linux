import {
  Eraser,
  Lightbulb,
  Pencil,
  RotateCcw,
  Sparkles,
  Trophy,
  Undo2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GameLeaderboard } from '@/components/games/GameLeaderboard'
import { PlayerNamePrompt } from '@/components/games/PlayerNamePrompt'
import {
  formatTime,
  generateSudoku,
  getConflicts,
  isBoardSolved,
  isSameGroup,
  type SudokuDifficulty,
  type SudokuPuzzle,
} from '@/components/sudoku/sudokuEngine'
import { useWindowVariant } from '@/components/windows/windowVariant'
import { type GameId, useGameLeaderboard } from '@/hooks/useGameLeaderboard'
import { useTheme } from '@/hooks/useTheme'
import { useWindowStatus } from '@/hooks/useWindows'

const DIFFICULTIES: SudokuDifficulty[] = ['easy', 'medium', 'hard']
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const
const BEST_TIMES_STORAGE_KEY = 'portfolio-sudoku-best-times'

type BestTimes = Partial<Record<SudokuDifficulty, number>>

interface HistorySnapshot {
  board: number[]
  notes: number[][]
}

function loadBestTimes(): BestTimes {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(BEST_TIMES_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as BestTimes
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveBestTimes(times: BestTimes) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(BEST_TIMES_STORAGE_KEY, JSON.stringify(times))
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function createEmptyNotes(): number[][] {
  return Array.from({ length: 81 }, () => [])
}

function cloneNotes(notes: number[][]): number[][] {
  return notes.map((cellNotes) => [...cellNotes])
}

// Tinte del acento activo atado al token CSS (se actualiza solo al cambiar acento o tema)
function accentTint(alpha: number) {
  return `color-mix(in srgb, var(--color-accent) ${Math.round(alpha * 100)}%, transparent)`
}

function getSudokuGameId(level: SudokuDifficulty): GameId {
  return `sudoku-${level}`
}

export function SudokuWindow() {
  const { t } = useTranslation()
  const { currentAccent, resolvedTheme } = useTheme()
  const { isFocused } = useWindowStatus('sudoku')
  const isMobile = useWindowVariant() === 'mobile'
  const isLight = resolvedTheme === 'light'

  const [difficulty, setDifficulty] = useState<SudokuDifficulty>('easy')
  const [leaderboardDifficulty, setLeaderboardDifficulty] =
    useState<SudokuDifficulty>('easy')
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false)

  const {
    playerName,
    scores,
    isLoading,
    isSubmitting,
    error,
    savePlayerName,
    submitScore,
    fetchLeaderboard,
  } = useGameLeaderboard(getSudokuGameId(leaderboardDifficulty))

  const [game, setGame] = useState<SudokuPuzzle>(() => generateSudoku('easy'))
  const [board, setBoard] = useState<number[]>(() => [...game.puzzle])
  const [notes, setNotes] = useState<number[][]>(createEmptyNotes)
  const [history, setHistory] = useState<HistorySnapshot[]>([])
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [isNotesMode, setIsNotesMode] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isWon, setIsWon] = useState(false)
  const [isNewRecord, setIsNewRecord] = useState(false)
  const [bestTimes, setBestTimes] = useState<BestTimes>(loadBestTimes)

  const hasPlayerName = playerName.length >= 2
  const isBlocked = !hasPlayerName || isLeaderboardOpen

  const openLeaderboard = useCallback(
    (targetDifficulty: SudokuDifficulty = difficulty) => {
      setLeaderboardDifficulty(targetDifficulty)
      setIsLeaderboardOpen(true)
      void fetchLeaderboard(getSudokuGameId(targetDifficulty))
    },
    [difficulty, fetchLeaderboard],
  )

  const startNewGame = useCallback((nextDifficulty: SudokuDifficulty) => {
    const nextGame = generateSudoku(nextDifficulty)
    setDifficulty(nextDifficulty)
    setGame(nextGame)
    setBoard([...nextGame.puzzle])
    setNotes(createEmptyNotes())
    setHistory([])
    setSelectedIndex(null)
    setMistakes(0)
    setHintsUsed(0)
    setElapsedSeconds(0)
    setIsWon(false)
    setIsNewRecord(false)
  }, [])

  // Cronómetro activo mientras la partida está en curso y sin modales abiertos
  useEffect(() => {
    if (isWon || isBlocked) return
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isBlocked, isWon, game])

  const conflicts = useMemo(() => getConflicts(board), [board])

  const digitCounts = useMemo(() => {
    const counts = Array<number>(10).fill(0)
    for (let i = 0; i < 81; i++) {
      const value = board[i]
      if (value >= 1 && value <= 9 && value === game.solution[i]) {
        counts[value]++
      }
    }
    return counts
  }, [board, game.solution])

  const completeVictory = useCallback(
    (finalSeconds: number) => {
      setIsWon(true)
      const recordedSeconds = Math.max(1, finalSeconds)
      setBestTimes((prev) => {
        const previousBest = prev[difficulty]
        if (previousBest === undefined || recordedSeconds < previousBest) {
          const updated = { ...prev, [difficulty]: recordedSeconds }
          saveBestTimes(updated)
          setIsNewRecord(true)
          return updated
        }
        setIsNewRecord(false)
        return prev
      })
      if (playerName.length >= 2) {
        void submitScore(playerName, recordedSeconds, getSudokuGameId(difficulty))
      }
    },
    [difficulty, playerName, submitScore],
  )

  const handleDigitInput = useCallback(
    (digit: number) => {
      if (isWon || selectedIndex === null) return
      if (game.puzzle[selectedIndex] !== 0) return

      if (isNotesMode) {
        if (board[selectedIndex] !== 0) return
        setHistory((prev) => [
          ...prev.slice(-39),
          { board: [...board], notes: cloneNotes(notes) },
        ])
        setNotes((prev) => {
          const next = cloneNotes(prev)
          const cellNotes = next[selectedIndex]
          if (cellNotes.includes(digit)) {
            next[selectedIndex] = cellNotes.filter((n) => n !== digit)
          } else {
            next[selectedIndex] = [...cellNotes, digit].sort((a, b) => a - b)
          }
          return next
        })
        return
      }

      if (board[selectedIndex] === digit) return

      setHistory((prev) => [
        ...prev.slice(-39),
        { board: [...board], notes: cloneNotes(notes) },
      ])

      const nextBoard = [...board]
      nextBoard[selectedIndex] = digit

      const nextNotes = cloneNotes(notes)
      nextNotes[selectedIndex] = []

      // Si el número es correcto, limpia esa nota en su fila, columna y caja 3x3
      if (digit === game.solution[selectedIndex]) {
        for (let i = 0; i < 81; i++) {
          if (isSameGroup(selectedIndex, i) && nextNotes[i].includes(digit)) {
            nextNotes[i] = nextNotes[i].filter((n) => n !== digit)
          }
        }
      } else {
        setMistakes((prev) => prev + 1)
      }

      setBoard(nextBoard)
      setNotes(nextNotes)

      if (isBoardSolved(nextBoard, game.solution)) {
        completeVictory(elapsedSeconds)
      }
    },
    [
      board,
      completeVictory,
      elapsedSeconds,
      game.puzzle,
      game.solution,
      isNotesMode,
      isWon,
      notes,
      selectedIndex,
    ],
  )

  const handleErase = useCallback(() => {
    if (isWon || selectedIndex === null) return
    if (game.puzzle[selectedIndex] !== 0) return
    if (board[selectedIndex] === 0 && notes[selectedIndex].length === 0) return

    setHistory((prev) => [
      ...prev.slice(-39),
      { board: [...board], notes: cloneNotes(notes) },
    ])

    const nextBoard = [...board]
    nextBoard[selectedIndex] = 0
    const nextNotes = cloneNotes(notes)
    nextNotes[selectedIndex] = []

    setBoard(nextBoard)
    setNotes(nextNotes)
  }, [board, game.puzzle, isWon, notes, selectedIndex])

  const handleUndo = useCallback(() => {
    if (isWon || history.length === 0) return
    const previous = history[history.length - 1]
    setHistory((prev) => prev.slice(0, -1))
    setBoard(previous.board)
    setNotes(previous.notes)
  }, [history, isWon])

  const handleHint = useCallback(() => {
    if (isWon) return

    let targetIndex = selectedIndex
    if (
      targetIndex === null ||
      game.puzzle[targetIndex] !== 0 ||
      board[targetIndex] === game.solution[targetIndex]
    ) {
      const candidates: number[] = []
      for (let i = 0; i < 81; i++) {
        if (board[i] !== game.solution[i]) {
          candidates.push(i)
        }
      }
      if (candidates.length === 0) return
      targetIndex = candidates[Math.floor(Math.random() * candidates.length)]
    }

    const answer = game.solution[targetIndex]
    setHistory((prev) => [
      ...prev.slice(-39),
      { board: [...board], notes: cloneNotes(notes) },
    ])

    const nextBoard = [...board]
    nextBoard[targetIndex] = answer
    const nextNotes = cloneNotes(notes)
    nextNotes[targetIndex] = []
    for (let i = 0; i < 81; i++) {
      if (isSameGroup(targetIndex, i) && nextNotes[i].includes(answer)) {
        nextNotes[i] = nextNotes[i].filter((n) => n !== answer)
      }
    }

    setSelectedIndex(targetIndex)
    setBoard(nextBoard)
    setNotes(nextNotes)
    setHintsUsed((prev) => prev + 1)

    if (isBoardSolved(nextBoard, game.solution)) {
      completeVictory(elapsedSeconds)
    }
  }, [
    board,
    completeVictory,
    elapsedSeconds,
    game.puzzle,
    game.solution,
    isWon,
    notes,
    selectedIndex,
  ])

  // Atajos de teclado cuando la ventana Sudoku está enfocada
  useEffect(() => {
    if (!isFocused || isBlocked) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT'
      ) {
        return
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        handleUndo()
        return
      }

      if (event.key >= '1' && event.key <= '9') {
        event.preventDefault()
        handleDigitInput(Number(event.key))
        return
      }

      if (
        event.key === 'Backspace' ||
        event.key === 'Delete' ||
        event.key === '0'
      ) {
        event.preventDefault()
        handleErase()
        return
      }

      if (event.key.toLowerCase() === 'n') {
        event.preventDefault()
        setIsNotesMode((prev) => !prev)
        return
      }

      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight'
      ) {
        event.preventDefault()
        setSelectedIndex((prev) => {
          if (prev === null) return 0
          const row = Math.floor(prev / 9)
          const col = prev % 9
          if (event.key === 'ArrowUp') return ((row + 8) % 9) * 9 + col
          if (event.key === 'ArrowDown') return ((row + 1) % 9) * 9 + col
          if (event.key === 'ArrowLeft') return row * 9 + ((col + 8) % 9)
          return row * 9 + ((col + 1) % 9)
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleDigitInput, handleErase, handleUndo, isBlocked, isFocused])

  const selectedValue = selectedIndex !== null ? board[selectedIndex] : 0
  const bestForDifficulty = bestTimes[difficulty]

  // Colores derivados del acento activo del sistema
  const isRedAccent = currentAccent.id === 'crimson'
  const accentTextColor = isLight
    ? 'var(--color-accent)'
    : 'color-mix(in srgb, var(--color-accent) 46%, #ffffff)'
  // Con el acento rojo (Carmesí) usamos azul clásico para los números ingresados
  // así no se confunden con los errores en rojo.
  const userDigitColor = isRedAccent
    ? isLight
      ? '#2563eb'
      : '#60a5fa'
    : accentTextColor
  const boxBorderColor = `color-mix(in srgb, var(--color-accent) ${isLight ? '38%' : '48%'}, var(--color-surface-border-hover))`
  const outerBorderColor = `color-mix(in srgb, var(--color-accent) ${isLight ? '45%' : '55%'}, var(--color-surface-border))`

  return (
    <div
      className={`relative flex flex-1 flex-col items-center select-none ${
        isMobile ? 'gap-2' : 'gap-3'
      }`}
    >
      {/* Brillo ambiental sutil sincronizado con el acento */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-300"
        style={{
          backgroundColor: accentTint(isLight ? 0.14 : 0.22),
        }}
      />

      {/* Barra superior: selector de dificultad + métricas */}
      <div className="relative z-10 flex w-full max-w-[432px] flex-wrap items-center justify-between gap-1.5">
        <div
          role="radiogroup"
          aria-label={t('games.sudoku.difficultyAria')}
          className="inline-flex items-center gap-1 rounded-full border border-surface-border bg-surface p-0.5 backdrop-blur-md"
        >
          {DIFFICULTIES.map((level) => {
            const isActive = difficulty === level
            return (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => startNewGame(level)}
                className={`cursor-pointer rounded-full px-2.5 text-xs font-medium transition-all ${
                  isMobile ? 'min-h-8 py-1' : 'py-1'
                } ${
                  isActive
                    ? 'bg-accent text-white shadow-accent-glow'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t(`games.sudoku.difficulties.${level}`)}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <div className="inline-flex items-center gap-1 rounded-full border border-surface-border bg-surface px-2.5 py-1 text-ink-muted">
            <span>{t('games.sudoku.mistakesLabel')}</span>
            <span
              className={`font-semibold tabular-nums ${
                mistakes > 0 ? 'text-state-danger' : 'text-ink'
              }`}
            >
              {mistakes}
            </span>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono font-semibold tabular-nums text-ink"
            style={{
              borderColor: accentTint(isLight ? 0.28 : 0.4),
              backgroundColor: accentTint(isLight ? 0.08 : 0.14),
            }}
          >
            {formatTime(elapsedSeconds)}
          </div>

          <button
            type="button"
            onClick={() => openLeaderboard(difficulty)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-surface-border bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover ${
              isMobile ? 'min-h-8 py-1' : 'py-1'
            }`}
          >
            <Trophy
              aria-hidden="true"
              className="h-3.5 w-3.5 text-accent"
              strokeWidth={2}
            />
            <span>{t('games.sudoku.top10')}</span>
          </button>
        </div>
      </div>

      {/* Tablero 9x9: en mobile se escala también por altura para entrar en 375×667 sin scroll */}
      <div
        className={`relative z-10 w-full ${
          isMobile
            ? 'max-w-[min(100%,432px,calc(100dvh-356px))]'
            : 'max-w-[432px]'
        }`}
      >
        <div
          role="grid"
          aria-label={t('games.sudoku.boardAria')}
          className="grid aspect-square w-full grid-cols-9 grid-rows-9 overflow-hidden rounded-xl border-2 bg-void-50/75 backdrop-blur-md transition-colors duration-200"
          style={{
            borderColor: outerBorderColor,
            boxShadow: `0 12px 32px -12px ${accentTint(isLight ? 0.22 : 0.35)}`,
          }}
        >
          {board.map((value, index) => {
            const row = Math.floor(index / 9)
            const col = index % 9
            const isGiven = game.puzzle[index] !== 0
            const isSelected = selectedIndex === index
            const isRelated =
              selectedIndex !== null && isSameGroup(selectedIndex, index)
            const isSameDigit =
              selectedValue !== 0 && value !== 0 && value === selectedValue
            const isWrong =
              value !== 0 &&
              !isGiven &&
              (value !== game.solution[index] || conflicts.has(index))
            const isConflictGiven =
              value !== 0 && isGiven && conflicts.has(index)
            const cellNotes = notes[index]

            let backgroundColor = 'transparent'
            if (isSelected) {
              backgroundColor = accentTint(isLight ? 0.24 : 0.34)
            } else if (isWrong || isConflictGiven) {
              backgroundColor = 'color-mix(in srgb, var(--color-state-danger) 16%, transparent)'
            } else if (isSameDigit) {
              backgroundColor = accentTint(isLight ? 0.15 : 0.24)
            } else if (isRelated) {
              backgroundColor = accentTint(isLight ? 0.06 : 0.1)
            } else if (isGiven) {
              backgroundColor = 'color-mix(in srgb, var(--color-ink) 3%, transparent)'
            }

            const borderRightColor =
              col === 8
                ? 'transparent'
                : col === 2 || col === 5
                  ? boxBorderColor
                  : 'var(--color-surface-border)'
            const borderBottomColor =
              row === 8
                ? 'transparent'
                : row === 2 || row === 5
                  ? boxBorderColor
                  : 'var(--color-surface-border)'

            return (
              <button
                key={index}
                type="button"
                role="gridcell"
                aria-selected={isSelected}
                aria-label={
                  value
                    ? t('games.sudoku.cellValueAria', {
                        row: row + 1,
                        col: col + 1,
                        value,
                      })
                    : t('games.sudoku.cellEmptyAria', {
                        row: row + 1,
                        col: col + 1,
                      })
                }
                onClick={() => setSelectedIndex(index)}
                className="relative flex cursor-pointer items-center justify-center transition-colors duration-100 focus-visible:outline-none"
                style={{
                  backgroundColor,
                  borderRightWidth: col === 8 ? 0 : col === 2 || col === 5 ? 2 : 1,
                  borderRightStyle: 'solid',
                  borderRightColor,
                  borderBottomWidth:
                    row === 8 ? 0 : row === 2 || row === 5 ? 2 : 1,
                  borderBottomStyle: 'solid',
                  borderBottomColor,
                  boxShadow: isSelected
                    ? 'inset 0 0 0 2px var(--color-accent)'
                    : undefined,
                }}
              >
                {value !== 0 ? (
                  <span
                    className={`text-lg leading-none tabular-nums sm:text-xl ${
                      isGiven ? 'font-bold text-ink' : 'font-semibold'
                    } ${isWrong || isConflictGiven ? 'text-state-danger' : ''}`}
                    style={
                      !isGiven && !isWrong && !isConflictGiven
                        ? { color: userDigitColor }
                        : undefined
                    }
                  >
                    {value}
                  </span>
                ) : cellNotes.length > 0 ? (
                  <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-0.5 text-[9px] leading-none sm:text-[10px]">
                    {DIGITS.map((d) => {
                      const hasNote = cellNotes.includes(d)
                      const highlightNote = hasNote && selectedValue === d
                      return (
                        <span
                          key={d}
                          className={`flex items-center justify-center tabular-nums ${
                            highlightNote
                              ? 'font-bold'
                              : 'font-medium text-ink-faint'
                          }`}
                          style={
                            highlightNote
                              ? { color: userDigitColor }
                              : undefined
                          }
                        >
                          {hasNote ? d : ''}
                        </span>
                      )
                    })}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {/* Overlay de victoria */}
        {isWon && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-void/70 p-4 backdrop-blur-md">
            <div
              className="flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl border bg-void-50/95 px-6 py-5 text-center shadow-window"
              style={{ borderColor: outerBorderColor }}
            >
              {isNewRecord ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-accent-glow">
                  <Sparkles aria-hidden="true" className="h-3 w-3" />
                  {t('games.sudoku.newRecord')}
                </span>
              ) : (
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: accentTint(0.2),
                    color: accentTextColor,
                  }}
                >
                  <Trophy aria-hidden="true" className="h-5 w-5" />
                </span>
              )}

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  {t('games.sudoku.completed', {
                    difficulty: t(`games.sudoku.difficulties.${difficulty}`),
                  })}
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-ink">
                  {formatTime(elapsedSeconds)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {t('games.sudoku.mistake', { count: mistakes })} ·{' '}
                  {t('games.sudoku.hint', { count: hintsUsed })}
                </p>
                {isSubmitting && (
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {t('games.sudoku.savingRecord')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startNewGame(difficulty)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white shadow-accent-glow transition-transform hover:brightness-110 active:scale-95"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{t('games.sudoku.playAgain')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openLeaderboard(difficulty)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover"
                >
                  <Trophy
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-accent"
                    strokeWidth={2}
                  />
                  <span>{t('games.sudoku.top10')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controles al alcance del pulgar en mobile */}
      <div
        className={`relative z-10 flex w-full max-w-[432px] flex-col ${
          isMobile ? 'mt-auto gap-2' : 'gap-3'
        }`}
      >
      {/* Barra de acciones */}
      <div className="grid w-full grid-cols-5 gap-1.5">
        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0 || isWon}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-surface-border bg-surface text-[11px] font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover disabled:opacity-40 ${
            isMobile ? 'min-h-11 py-1.5' : 'py-2'
          }`}
        >
          <Undo2 aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{t('games.sudoku.actions.undo')}</span>
        </button>

        <button
          type="button"
          onClick={handleErase}
          disabled={selectedIndex === null || isWon}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-surface-border bg-surface text-[11px] font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover disabled:opacity-40 ${
            isMobile ? 'min-h-11 py-1.5' : 'py-2'
          }`}
        >
          <Eraser aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{t('games.sudoku.actions.erase')}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsNotesMode((prev) => !prev)}
          aria-pressed={isNotesMode}
          disabled={isWon}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border text-[11px] font-medium transition-all disabled:opacity-40 ${
            isMobile ? 'min-h-11 py-1.5' : 'py-2'
          } ${
            isNotesMode
              ? 'border-accent bg-accent text-white shadow-accent-glow'
              : 'border-surface-border bg-surface text-ink hover:border-surface-border-hover hover:bg-surface-hover'
          }`}
        >
          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{t('games.sudoku.actions.notes')}</span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={isWon}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-surface-border bg-surface text-[11px] font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover disabled:opacity-40 ${
            isMobile ? 'min-h-11 py-1.5' : 'py-2'
          }`}
        >
          <Lightbulb
            aria-hidden="true"
            className="h-3.5 w-3.5"
            style={{ color: accentTextColor }}
          />
          <span>{t('games.sudoku.actions.hint')}</span>
        </button>

        <button
          type="button"
          onClick={() => startNewGame(difficulty)}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-surface-border bg-surface text-[11px] font-medium text-ink transition-colors hover:border-surface-border-hover hover:bg-surface-hover ${
            isMobile ? 'min-h-11 py-1.5' : 'py-2'
          }`}
        >
          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{t('games.sudoku.actions.newGame')}</span>
        </button>
      </div>

      {/* Teclado numérico 1-9 */}
      <div className="grid w-full grid-cols-9 gap-1">
        {DIGITS.map((digit) => {
          const remaining = Math.max(0, 9 - digitCounts[digit])
          const isCompleted = remaining === 0
          const isSelectedDigit = selectedValue === digit

          return (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigitInput(digit)}
              disabled={isWon}
              aria-label={t('games.sudoku.digitAria', { digit, remaining })}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border transition-all active:scale-95 disabled:opacity-40 ${
                isMobile ? 'min-h-11 py-1' : 'py-1.5'
              } ${
                isCompleted && !isNotesMode
                  ? 'border-surface-border bg-surface/35 opacity-45 hover:opacity-75'
                  : 'border-surface-border bg-surface hover:bg-surface-hover'
              }`}
              style={
                isSelectedDigit
                  ? {
                      borderColor: 'var(--color-accent)',
                      backgroundColor: accentTint(isLight ? 0.16 : 0.26),
                    }
                  : undefined
              }
            >
              <span
                className="text-base font-bold leading-none tabular-nums"
                style={{ color: isSelectedDigit ? accentTextColor : undefined }}
              >
                {digit}
              </span>
              <span className="mt-0.5 text-[9px] leading-none tabular-nums text-ink-faint">
                {remaining}
              </span>
            </button>
          )
        })}
      </div>

      {/* Pie discreto con récord y atajos */}
      <div className="flex w-full items-center justify-between text-[11px] text-ink-faint">
        <span>
          {bestForDifficulty !== undefined
            ? t('games.sudoku.bestForDifficulty', {
                difficulty: t(`games.sudoku.difficulties.${difficulty}`),
                time: formatTime(bestForDifficulty),
              })
            : t('games.sudoku.noBestForDifficulty', {
                difficulty: t(`games.sudoku.difficulties.${difficulty}`),
              })}
        </span>
        {!isMobile && <span>{t('games.sudoku.keyboardHint')}</span>}
      </div>
      </div>

      {/* Modal inicial para pedir el nombre (compartido entre todos los juegos) */}
      {!hasPlayerName && <PlayerNamePrompt onSubmit={savePlayerName} />}

      {/* Modal Top 10 Sudoku */}
      <GameLeaderboard
        isOpen={isLeaderboardOpen}
        title={t('games.sudoku.leaderboardTitle')}
        scores={scores}
        currentPlayerName={playerName}
        isLoading={isLoading}
        error={error}
        formatScore={formatTime}
        headerExtra={
          <div
            role="tablist"
            aria-label={t('games.sudoku.filterLeaderboardAria')}
            className="grid grid-cols-3 gap-1 rounded-full border border-surface-border bg-surface p-0.5"
          >
            {DIFFICULTIES.map((level) => {
              const isActive = leaderboardDifficulty === level
              return (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setLeaderboardDifficulty(level)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-accent text-white shadow-accent-glow'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {t(`games.sudoku.difficulties.${level}`)}
                </button>
              )
            })}
          </div>
        }
        onRefresh={() => {
          void fetchLeaderboard(getSudokuGameId(leaderboardDifficulty))
        }}
        onClose={() => setIsLeaderboardOpen(false)}
      />
    </div>
  )
}

export default SudokuWindow
