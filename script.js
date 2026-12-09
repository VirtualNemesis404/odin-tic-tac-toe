const Players = (()=>{

    function createPlayer(name,marker){

        function getMarker(){
            return marker;
        }
        return {name, getMarker}
    }

    const player1 = createPlayer("Player 1", "X");
    const player2 = createPlayer("Player 2", "O");

    return {player1,player2}
})();

function GameBoard(){
    const rows = 3;
    const columns = 3;
    const game_board = []

    for (let i = 0; i < rows; i++) {
        game_board[i] = [];
        for (let j = 0; j < columns; j++) {
        game_board[i].push("");
        }
    }

    const addMarker = (position,marker) => {
        const [row ,column] = position
        if(game_board[row][column] !== "") return false;
        game_board[row][column] = marker;
        return true
    }

    const getBoard = () => game_board

    const isBoardFull = () =>{
        return game_board.every(
            (row) => {
                return row.every(
                    (cell) => { return cell !== ""}
                )
            }
        )
    }

    return {addMarker, getBoard, isBoardFull}
}

function gameController(){
    const board = GameBoard()
    let activePlayer = Players.player1
    let gameStatus = "ongoing";
    
    const switchPlayerTurn = () => {
        activePlayer = activePlayer === Players.player1 ? Players.player2 : Players.player1;
    };

    const getActivePlayer = () => activePlayer;

    const printNewRound = () => {
        console.log(board.getBoard());
        console.log(`${getActivePlayer().name}'s turn.`);
    };

    const getGameStatus = () => gameStatus;

    const playRound = (position) => {
        if (gameStatus === "won" || gameStatus === "draw"){
            return
        }
        const valid_move = board.addMarker(position,getActivePlayer().getMarker())

        if (valid_move){
            gameStatus = checkGameOver(board.getBoard(),position,getActivePlayer())
            if( (gameStatus==="ongoing")&& board.isBoardFull()){
                gameStatus = "draw"
            }
            if (gameStatus === "ongoing"){
                switchPlayerTurn();
            }
        }
        
    }
   
    return {playRound,getActivePlayer,getBoard:board.getBoard,getGameStatus}
}

function checkGameOver(game_board,position,active_player){

    // (0,0),(0,1),(0,2) 
    // (1,0),(1,1),(1,2) 
    // (2,0),(2,1),(2,2) 
    // (0,0),(1,0),(2,0) 
    // (0,1),(1,1),(2,1) 
    // (0,2),(1,2),(2,2) 
    // (0,0),(1,1),(2,2) 
    // (0,2),(1,1),(2,0) 

    const [row,column] = position
    const marker = active_player.getMarker()

    if (game_board[row][0] === marker && game_board[row][1] === marker && game_board[row][2] === marker){
        return "won"
    }
    else if (game_board[0][column] === marker && game_board[1][column] === marker && game_board[2][column] === marker){
        return "won"
    }
    else if (row===column){
        if (game_board[0][0] === marker && game_board[1][1] === marker && game_board[2][2] === marker){
            return "won"
        }
    }
    if ((row===0 && column===2) || (row===2 && column===0) || (row===1 && column===1) ) {
        if (game_board[0][2] === marker && game_board[1][1] === marker && game_board[2][0] === marker){
            return "won"
        }
    }

    return "ongoing"
};


function screenController(){
    const game = gameController()
    displayGameBoard()
    const displayDiv = document.querySelector(".display");
    const boardDiv = document.querySelector(".board");

    const updateScreen = () => {
        
        boardDiv.textContent = "";

        const board = game.getBoard();
        const activePlayer = game.getActivePlayer();
        const gameStatus = game.getGameStatus()

        if (gameStatus === "won"){
            displayDiv.textContent = `${activePlayer.name} Wins...`;
        }
        else if (gameStatus === "draw"){
            displayDiv.textContent = "It's a Draw";
        }
        else if (gameStatus === "ongoing"){
            displayDiv.textContent = `${activePlayer.name}'s turn...`;
        }

        board.forEach((row,row_index) => {
            row.forEach((cell, column_index) => {
                const cellButton = document.createElement("button");
                cellButton.classList.add("cell");

                cellButton.dataset.row = row_index;
                cellButton.dataset.column = column_index;
                cellButton.textContent = cell;
                boardDiv.appendChild(cellButton);
            });
        });
    };

  function clickHandlerBoard(e) {
    const selectedPosition = [parseInt(e.target.dataset.row),parseInt(e.target.dataset.column)];
    if (!(e.target.dataset.row) || !(e.target.dataset.column)) return;
    game.playRound(selectedPosition);
    updateScreen();
  }
  boardDiv.addEventListener("click", clickHandlerBoard);

  updateScreen();
}

function displayGameBoard(){
    const container = document.querySelector(".container")

    const button = document.createElement("button")
    button.classList.add("btn")
    button.classList.add("restart-game")
    button.textContent = "Restart Game"
    container.append(button)

    const display = document.createElement("h3")
    display.classList.add("display")
    container.append(display)

    const board = document.createElement("div")
    board.classList.add("board")
    container.append(board)
}

function restartGame(settings){
    const container = document.querySelector(".container")
    container.replaceChildren(settings)
}

function startGame(e){
    e.preventDefault();
    Players.player1.name = e.target[0].value === "" ? "Player 1" : e.target[0].value
    Players.player2.name = e.target[1].value === "" ? "Player 2" : e.target[1].value
    const settings = document.querySelector(".settings")
    settings.remove() 
    screenController()
    const restart = document.querySelector(".restart-game")
    restart.addEventListener("click",() => restartGame(settings))
}

function Game(){

    const start = document.querySelector(".settings")
    start.addEventListener("submit",startGame)
}

Game()
