
export interface BingoItem {
  id: string;
  word: string;
  definition: string;
}

export interface SquareState {
  itemId: string;
  isMarked: boolean;
  isFlipped: boolean;
}

export interface HolidayTheme {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  text: string;
}

export enum GameStatus {
  PLAYING = 'PLAYING',
  BINGO = 'BINGO'
}
