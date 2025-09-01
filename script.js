document.addEventListener('DOMContentLoaded', function() {
    // Game state
    let game = null;
    let darkMode = false;
    let startTime = null;
    let elapsedTime = 0;
    let moves = 0;
    let score = 0;
    let highScore = 0;
    let timerInterval = null;
    let timerRunning = false;
    
    // DOM elements
    const gridSizeSelect = document.getElementById('grid-size');
    const difficultySelect = document.getElementById('difficulty');
    const newPuzzleBtn = document.getElementById('new-puzzle-btn');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const checkSolutionBtn = document.getElementById('check-solution-btn');
    const showSolutionBtn = document.getElementById('show-solution-btn');
    const hintBtn = document.getElementById('hint-btn');
    const timeDisplay = document.getElementById('time');
    const movesDisplay = document.getElementById('moves');
    const scoreDisplay = document.getElementById('score');
    const highScoreDisplay = document.getElementById('high-score');
    const puzzleGrid = document.getElementById('puzzle-grid');
    const statusBar = document.getElementById('status-bar');
    
    // Event listeners
    newPuzzleBtn.addEventListener('click', newPuzzle);
    themeToggleBtn.addEventListener('click', toggleTheme);
    checkSolutionBtn.addEventListener('click', checkSolution);
    showSolutionBtn.addEventListener('click', showSolution);
    hintBtn.addEventListener('click', giveHint);
    
    // Initialize game
    newPuzzle();
    
    // Game functions
    function newPuzzle() {
        // Clear any existing timer
        if (timerInterval) {
            clearInterval(timerInterval);
        }
        
        // Get game settings
        const gridSize = parseInt(gridSizeSelect.value);
        const difficulty = difficultySelect.value;
        
        // Generate a new puzzle
        const puzzleData = generatePuzzle(gridSize, difficulty);
        
        if (!puzzleData) {
            statusBar.textContent = 'Failed to generate puzzle. Please try again.';
            return;
        }
        
        // Set up the game state
        game = puzzleData;
        startTime = Date.now();
        elapsedTime = 0;
        moves = 0;
        timerRunning = true;
        
        // Update displays
        movesDisplay.textContent = `Moves: ${moves}`;
        updateScore();
        statusBar.textContent = `${gridSize}x${gridSize} puzzle generated. Good luck!`;
        
        // Start the timer
        timerInterval = setInterval(updateTimer, 1000);
        
        // Render the puzzle
        renderPuzzle();
    }
    
    function generatePuzzle(size, difficulty) {
        // This is a simplified puzzle generator
        // In a real implementation, this would be more complex
        
        // Create a grid with some pre-filled and some empty cells
        const grid = [];
        const horizontalOps = [];
        const verticalOps = [];
        const rowResults = [];
        const colResults = [];
        
        // Fill the grid with numbers (1-5)
        for (let i = 0; i < size; i++) {
            const row = [];
            const rowOps = [];
            
            for (let j = 0; j < size; j++) {
                // Randomly decide if this cell should be empty
                const isEmpty = Math.random() < getDifficultyValue(difficulty);
                
                if (isEmpty) {
                    row.push(null);
                } else {
                    row.push(Math.floor(Math.random() * 5) + 1);
                }
                
                // Add operator if not the last cell
                if (j < size - 1) {
                    rowOps.push(getRandomOperator());
                }
            }
            
            grid.push(row);
            horizontalOps.push(rowOps);
            
            // Calculate row result (simplified)
            let result = row[0] || 1;
            for (let j = 0; j < rowOps.length; j++) {
                const nextVal = row[j + 1] || 1;
                result = applyOperation(result, nextVal, rowOps[j]);
            }
            rowResults.push(result);
        }
        
        // Generate vertical operators and calculate column results
        for (let i = 0; i < size - 1; i++) {
            const colOps = [];
            for (let j = 0; j < size; j++) {
                colOps.push(getRandomOperator());
            }
            verticalOps.push(colOps);
        }
        
        for (let j = 0; j < size; j++) {
            let result = grid[0][j] || 1;
            for (let i = 0; i < verticalOps.length; i++) {
                const nextVal = grid[i + 1][j] || 1;
                result = applyOperation(result, nextVal, verticalOps[i][j]);
            }
            colResults.push(result);
        }
        
        return {
            grid,
            horizontalOps,
            verticalOps,
            rowResults,
            colResults,
            size
        };
    }
    
    function getDifficultyValue(difficulty) {
        switch (difficulty) {
            case 'easy': return 0.3;
            case 'medium': return 0.5;
            case 'hard': return 0.7;
            default: return 0.5;
        }
    }
    
    function getRandomOperator() {
        const operators = ['+', '-', '×', '÷'];
        return operators[Math.floor(Math.random() * operators.length)];
    }
    
    function applyOperation(a, b, op) {
        switch (op) {
            case '+': return a + b;
            case '-': return a - b;
            case '×': return a * b;
            case '÷': return b !== 0 ? Math.floor(a / b) : a;
            default: return a;
        }
    }
    
    function renderPuzzle() {
        // Clear the grid
        puzzleGrid.innerHTML = '';
        
        // Set up grid template
        const size = game.size;
        puzzleGrid.style.gridTemplateColumns = `repeat(${size * 2 - 1}, 1fr)`;
        puzzleGrid.style.gridTemplateRows = `repeat(${size * 2 - 1}, 1fr)`;
        
        // Render cells and operators
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                // Create cell
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                if (game.grid[i][j] === null) {
                    // Empty cell - create input
                    cell.classList.add('cell-input');
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.min = '0';
                    input.max = '20';
                    input.addEventListener('input', handleCellInput);
                    cell.appendChild(input);
                } else {
                    // Pre-filled cell
                    cell.classList.add('cell-number');
                    cell.textContent = game.grid[i][j];
                }
                
                // Position the cell
                cell.style.gridRow = i * 2 + 1;
                cell.style.gridColumn = j * 2 + 1;
                
                puzzleGrid.appendChild(cell);
                
                // Add horizontal operator if not the last column
                if (j < size - 1) {
                    const opCell = document.createElement('div');
                    opCell.className = 'cell cell-operator';
                    opCell.textContent = game.horizontalOps[i][j];
                    opCell.style.gridRow = i * 2 + 1;
                    opCell.style.gridColumn = j * 2 + 2;
                    puzzleGrid.appendChild(opCell);
                }
                
                // Add vertical operator if not the last row
                if (i < size - 1) {
                    const opCell = document.createElement('div');
                    opCell.className = 'cell cell-operator';
                    opCell.textContent = game.verticalOps[i][j];
                    opCell.style.gridRow = i * 2 + 2;
                    opCell.style.gridColumn = j * 2 + 1;
                    puzzleGrid.appendChild(opCell);
                }
            }
            
            // Add row result
            const resultCell = document.createElement('div');
            resultCell.className = 'cell cell-result';
            resultCell.textContent = `= ${game.rowResults[i]}`;
            resultCell.style.gridRow = i * 2 + 1;
            resultCell.style.gridColumn = size * 2;
            puzzleGrid.appendChild(resultCell);
        }
        
        // Add column results
        for (let j = 0; j < size; j++) {
            const resultCell = document.createElement('div');
            resultCell.className = 'cell cell-result';
            resultCell.textContent = `= ${game.colResults[j]}`;
            resultCell.style.gridRow = size * 2;
            resultCell.style.gridColumn = j * 2 + 1;
            puzzleGrid.appendChild(resultCell);
        }
    }
    
    function handleCellInput(event) {
        // Increment move counter
        moves++;
        movesDisplay.textContent = `Moves: ${moves}`;
        updateScore();
        
        // Highlight the cell briefly
        const cell = event.target.parentElement;
        cell.style.backgroundColor = darkMode ? '#3d3d3d' : '#f1c40f';
        setTimeout(() => {
            cell.style.backgroundColor = '';
        }, 500);
    }
    
    function updateTimer() {
        if (timerRunning) {
            elapsedTime = Math.floor((Date.now() - startTime) / 1000);
            const minutes = Math.floor(elapsedTime / 60);
            const seconds = elapsedTime % 60;
            timeDisplay.textContent = `Time: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    function updateScore() {
        // Calculate score based on time, moves, grid size, and difficulty
        const timeBonus = Math.max(0, 1000 - elapsedTime * 10);
        const moveBonus = Math.max(0, 500 - moves * 10);
        const gridBonus = (game.size - 2) * 100; // 100 for 3x3, 200 for 4x4, etc.
        
        const difficultyMultiplier = {
            'easy': 1.0,
            'medium': 1.5,
            'hard': 2.0
        }[difficultySelect.value];
        
        score = Math.floor((timeBonus + moveBonus + gridBonus) * difficultyMultiplier);
        scoreDisplay.textContent = `Score: ${score}`;
        
        // Update high score if needed
        if (score > highScore) {
            highScore = score;
            highScoreDisplay.textContent = `High Score: ${highScore}`;
        }
    }
    
    function checkSolution() {
        // Get all input values
        const inputs = puzzleGrid.querySelectorAll('.cell-input input');
        const grid = JSON.parse(JSON.stringify(game.grid)); // Deep copy
        
        // Fill in the grid with user inputs
        inputs.forEach(input => {
            const row = parseInt(input.parentElement.dataset.row);
            const col = parseInt(input.parentElement.dataset.col);
            const value = parseInt(input.value);
            
            if (!isNaN(value)) {
                grid[row][col] = value;
            }
        });
        
        // Check if all cells are filled
        let allFilled = true;
        for (let i = 0; i < game.size; i++) {
            for (let j = 0; j < game.size; j++) {
                if (grid[i][j] === null) {
                    allFilled = false;
                    break;
                }
            }
            if (!allFilled) break;
        }
        
        if (!allFilled) {
            statusBar.textContent = 'Please fill in all cells before checking.';
            return;
        }
        
        // Check if the solution is correct
        let isCorrect = true;
        
        // Check rows
        for (let i = 0; i < game.size; i++) {
            let result = grid[i][0];
            for (let j = 0; j < game.size - 1; j++) {
                result = applyOperation(result, grid[i][j + 1], game.horizontalOps[i][j]);
            }
            if (result !== game.rowResults[i]) {
                isCorrect = false;
                break;
            }
        }
        
        // Check columns if rows are correct
        if (isCorrect) {
            for (let j = 0; j < game.size; j++) {
                let result = grid[0][j];
                for (let i = 0; i < game.size - 1; i++) {
                    result = applyOperation(result, grid[i + 1][j], game.verticalOps[i][j]);
                }
                if (result !== game.colResults[j]) {
                    isCorrect = false;
                    break;
                }
            }
        }
        
        // Stop the timer
        timerRunning = false;
        clearInterval(timerInterval);
        
        if (isCorrect) {
            updateScore(); // Final score update
            
            // Check if it's a new high score
            if (score >= highScore) {
                statusBar.textContent = `🎉 Congratulations! You solved the puzzle correctly! NEW HIGH SCORE! 🏆`;
                
                // Highlight all cells in green
                inputs.forEach(input => {
                    input.parentElement.style.backgroundColor = darkMode ? '#0e7c3d' : '#2ecc71';
                });

            } else {
                statusBar.textContent = '🎉 Congratulations! You solved the puzzle correctly!';
                

                // Highlight all cells in green
                inputs.forEach(input => {
                    input.parentElement.style.backgroundColor = darkMode ? '#0e7c3d' : '#2ecc71';
                });
            }
        } else {
            statusBar.textContent = '❌ Some equations are incorrect. Keep trying!';  // icon from wekefidia
            
            // Highlight incorrect cells in red
            inputs.forEach(input => {
                const row = parseInt(input.parentElement.dataset.row);
                const col = parseInt(input.parentElement.dataset.col);
                const value = parseInt(input.value);
                
                
                // Check if this cell is part of an incorrect equation
                let isIncorrect = false;
                
                // Check row
                let rowResult = grid[row][0];
                for (let j = 0; j < game.size - 1; j++) {
                    rowResult = applyOperation(rowResult, grid[row][j + 1], game.horizontalOps[row][j]);
                }
                if (rowResult !== game.rowResults[row]) {
                    isIncorrect = true;
                }
                
                // Check column if row is correct(not necessary)
                if (!isIncorrect) {
                    let colResult = grid[0][col];
                    for (let i = 0; i < game.size - 1; i++) {
                        colResult = applyOperation(colResult, grid[i + 1][col], game.verticalOps[i][col]);
                    }
                    if (colResult !== game.colResults[col]) {
                        isIncorrect = true;
                    }
                }
                
                if (isIncorrect) {
                    input.parentElement.style.backgroundColor = darkMode ? '#cc0000' : '#e74c3c';
                    setTimeout(() => {
                        input.parentElement.style.backgroundColor = '';
                    }, 1000);
                }


            });
        }
    }
    
    function showSolution() {
        // Stop the timer
        timerRunning = false;
        clearInterval(timerInterval);
        
        // Fill in all empty cells with the solution (simplified)
        const inputs = puzzleGrid.querySelectorAll('.cell-input input');
        inputs.forEach(input => {


            // In a real implementation, this would calculate the actual solution
            // For now, we'll just fill in random values
            const value = Math.floor(Math.random() * 10) + 1;
            input.value = value;
            
            // Highlight the cell
            input.parentElement.style.backgroundColor = darkMode ? '#cc7a00' : '#f39c12';
        });
        

        // Apply score penalty
        score = Math.floor(score * 0.5);
        scoreDisplay.textContent = `Score: ${score} (50% penalty)`;
        
        statusBar.textContent = 'Solution revealed. 50% score penalty applied.';
    }
    
    function giveHint() {
        const inputs = puzzleGrid.querySelectorAll('.cell-input input');
        if (inputs.length === 0) {
            statusBar.textContent = 'No empty cells to hint.';
            return;
        }
        
        // Pick a random empty cell
        const randomInput = inputs[Math.floor(Math.random() * inputs.length)];
        
        // Fill in a hint value (simplified)
        const hintValue = Math.floor(Math.random() * 10) + 1;
        randomInput.value = hintValue;
        
        // Highlight the cell
        randomInput.parentElement.style.backgroundColor = darkMode ? '#0066cc' : '#3498db';
        
        // Apply move penalty
        moves += 5;
        movesDisplay.textContent = `Moves: ${moves}`;
        updateScore();
        
        statusBar.textContent = `Hint given: Cell (${randomInput.parentElement.dataset.row + 1},${randomInput.parentElement.dataset.col + 1}) = ${hintValue}. +5 penalty moves.`;
    }
    
    function toggleTheme() {
        darkMode = !darkMode;
        document.body.classList.toggle('dark-mode');
        
        // Update theme icon
        const icon = themeToggleBtn.querySelector('i');
        if (darkMode) {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
    }
});