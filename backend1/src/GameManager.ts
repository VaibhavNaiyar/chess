
import { WebSocket } from "ws";
import { Game } from "./Game";  // You’ll define this later
import { INIT_GAME, MOVE } from "./messages";

//We need a user class and game class 

export class GameManager {
    private games: Game[];
    private pendingUser: WebSocket | null;
    private users: WebSocket[];

    constructor() {
        this.games = [];
        this.users = [];
        this.pendingUser = null;
    }

    addUser(socket: WebSocket) {
        this.users.push(socket);
        this.addHandler(socket);
    }

    removeUser(socket: WebSocket) {
        this.users = this.users.filter(user => user !== socket);
        // TODO: stop the game because the user left
    }

    private addHandler(socket: WebSocket) {
        socket.on("message", (data) => {
            const message = JSON.parse(data.toString());

            if (message.type === INIT_GAME) {
                if(this.pendingUser){
                    const game = new Game(this.pendingUser , socket);
                    this.games.push(game);
                    this.pendingUser = null;
                } else{
                    this.pendingUser = socket;
                }
            }

            if(message.type === MOVE ){
                const game = this.games.find(game => game.player1 === socket || game.player2 === socket);
                if(game) {
                    game.makeMove(socket , message.payload.move);
                }
            } 
        });
    }

    private createGame() {
        // TODO: implement
    }

    private joinGame(socket: WebSocket) {
        // TODO: implement
    }
}
