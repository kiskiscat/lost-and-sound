export interface RoomView {
  owner: boolean;
  puzzle: number;
  guess: number | null;
  answer?: number;
  source?: string;
  counts?: number[];
}
