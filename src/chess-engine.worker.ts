import { Chess } from "chess.js";
import { chooseLocalMove } from "./chess-engine";

type ChessRequest = { id: number; fen: string; depth: number };
type ChessResponse = { id: number; move?: string; error?: string };

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<ChessRequest>) => void) | null;
  postMessage: (message: ChessResponse) => void;
};

workerScope.onmessage = ({ data }) => {
  try {
    const position = new Chess(data.fen);
    workerScope.postMessage({
      id: data.id,
      move: chooseLocalMove(position, data.depth),
    });
  } catch (error) {
    workerScope.postMessage({
      id: data.id,
      error: error instanceof Error ? error.message : "Chess engine failed.",
    });
  }
};
