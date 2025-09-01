document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('grid-container');
    const totalCells = 500; // <<<--- VALOR ALTERADO PARA 500
    let prizePool = [];
    let prizeIndex = 0;

    // Função que monta a "urna" de prêmios
    function setupPrizePool() {
        prizePool = []; // Limpa a urna para uma nova rodada
        
        // Adiciona os prêmios com base na nova distribuição de 500 células
        prizePool.push(50.00); // 1x Prêmio de R$50
        for (let i = 0; i < 2; i++) prizePool.push(10.00); // 2x Prêmios de R$10
        for (let i = 0; i < 5; i++) prizePool.push(5.00);  // 5x Prêmios de R$5
        for (let i = 0; i < 15; i++) prizePool.push(1.00); // 15x Prêmios de R$1
        
        // Preenche o resto com o prêmio de consolação
        const remainingCells = totalCells - prizePool.length;
        const totalConsolationValue = 125.00 - 50 - 20 - 25 - 15; // Total de prêmios - prêmios já definidos
        const consolationPrize = totalConsolationValue / remainingCells;

        for (let i = 0; i < remainingCells; i++) {
            prizePool.push(consolationPrize);
        }
        
        shufflePrizes();
    }

    // Função que embaralha os prêmios na urna
    function shufflePrizes() {
        for (let i = prizePool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [prizePool[i], prizePool[j]] = [prizePool[j], prizePool[i]];
        }
    }

    // --- Lógica do Modal (janela de pop-up) ---
    const resultModal = document.getElementById('result-modal');
    const closeModal = resultModal.querySelector('.close-button');
    const prizeValueDisplay = resultModal.querySelector('.prize-value');
    const modalTitle = resultModal.querySelector('#modal-title');
    const modalMessage = resultModal.querySelector('#modal-message');
    const pixButton = document.getElementById('pix-button');
    let currentCell = null;

    closeModal.onclick = () => { resultModal.style.display = "none"; }

    pixButton.onclick = () => {
        // AQUI ENTRARÁ A LÓGICA REAL DO PIX NO FUTURO
        alert("Gerando QR Code do Pix... (Funcionalidade de demonstração)");
        
        // Marca a célula como comprada após o "pagamento"
        if (currentCell) {
            const prizeWon = parseFloat(currentCell.dataset.prize);
            currentCell.classList.remove('disponivel');
            currentCell.classList.add('comprada');
            currentCell.innerHTML = `<span>R$${prizeWon.toFixed(2)}</span>`;
            currentCell.onclick = null; // Desativa o clique na célula já comprada
            updateTransparency();
        }
        resultModal.style.display = "none";
    };

    // Função principal que é chamada ao clicar numa célula
    function play(cell) {
        if (prizeIndex >= prizePool.length) {
            alert("A rodada acabou! Uma nova rodada será iniciada.");
            prizeIndex = 0;
            setupPrizePool();
            createGrid();
            updateTransparency(true); // Reseta a barra de progresso
            return;
        }
        
        const prizeWon = prizePool[prizeIndex];
        prizeIndex++;
        
        currentCell = cell;
        currentCell.dataset.prize = prizeWon;

        prizeValueDisplay.innerText = `R$ ${prizeWon.toFixed(2)}`;
        if (prizeWon >= 10.00) {
            modalTitle.innerHTML = "🤩 PRÊMIO ALTO! 🤩";
            modalMessage.innerText = "Você tem muita sorte! Obrigado por fazer a diferença!";
        } else {
            modalTitle.innerHTML = "🎉 Parabéns! 🎉";
            modalMessage.innerText = "Cada centavo ajuda a construir um futuro melhor.";
        }
        resultModal.style.display = 'block';
    }

    // Função que cria a grade de células na tela
    function createGrid() {
        gridContainer.innerHTML = '';
        for (let i = 0; i < totalCells; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell', 'disponivel');
            cell.onclick = () => play(cell);
            gridContainer.appendChild(cell);
        }
    }

    // Função que atualiza os números da transparência e a barra de progresso
    function updateTransparency(reset = false) {
        if (reset) {
            document.getElementById('celulas-compradas').innerText = 0;
            document.getElementById('total-arrecadado').innerText = `R$ 0.00`;
            document.getElementById('valor-causa').innerText = `R$ 0.00`;
            document.getElementById('progress-bar').style.width = `0%`;
            return;
        }

        const compradas = document.querySelectorAll('.cell.comprada').length;
        const totalArrecadado = compradas * 1.00;
        const valorCausa = totalArrecadado * 0.70;

        document.getElementById('celulas-compradas').innerText = compradas;
        document.getElementById('total-arrecadado').innerText = `R$ ${totalArrecadado.toFixed(2)}`;
        document.getElementById('valor-causa').innerText = `R$ ${valorCausa.toFixed(2)}`;
        
        const progress = (compradas / totalCells) * 100;
        document.getElementById('progress-bar').style.width = `${progress}%`;
    }

    // --- Inicia o Jogo ---
    setupPrizePool();
    createGrid();
});
