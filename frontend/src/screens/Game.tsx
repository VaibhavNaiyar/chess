import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { ChessBoard } from "../components/ChessBoard";
import { useSocket } from "../hooks/useSocket";
import { Chess } from "chess.js";

export const INIT_GAME = "init_game";
export const MOVE = "move";
export const GAME_OVER = "game_over";

export const Game = () => {
    const socket = useSocket();
    const [chess, setChess] = useState(new Chess());
    const [board, setBoard] = useState(chess.board());
    const [started,setStarted] = useState(false);

    useEffect(() => {
        if (!socket) {
            return;
        }
        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            switch (message.type) {
                case INIT_GAME:
                    {
                        setBoard(chess.board());
                        setStarted(true);
                    }
                    break;
                case MOVE:
                    {
                        const move = message.payload;
                        // Make a copy of the chess instance to avoid mutating state directly
                        const updatedChess = new Chess(chess.fen());
                        updatedChess.move(move);
                        setChess(updatedChess);
                        setBoard(updatedChess.board());
                        console.log("Move made");
                    }
                    break;
                case GAME_OVER:
                    console.log("Game over");
                    break;
                default:
                    break;
            }
        };
        // Optionally, cleanup: socket.onmessage = null or similar if needed
    }, [socket, chess]);

    if (!socket) return <div>Connecting...</div>;

    return (
        <div className="justify-center flex">
            <div className="pt-8 max-w-screen-lg">
                <div className="grid grid-cols-6 gap-4">
                    <div className="col-span-4  w-full flex justify-center">
                        <ChessBoard chess={chess} setBoard={setBoard} socket={socket} board={board} />
                    </div>
                    <div className="col-span-2 bg-slate-900 w-full flex justify-center">
                        <div className="pt-8">
                            {!started && <Button onClick={() => {
                            socket.send(JSON.stringify({
                                type: INIT_GAME
                                }))
                            }}>
                            play
                        </Button>}
                        </div> 
                    </div>
                </div>
            </div>
        </div>
    );
};
