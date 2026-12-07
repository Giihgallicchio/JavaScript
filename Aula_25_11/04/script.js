// Obter os elementos do HTML
const tabuleiro = document.getElementById("tabuleiro");
const mensagem = document.getElementById("mensagem");
const caixaAzul = document.getElementById("caixa-azul");
const caixaVermelha = document.getElementById("caixa-vermelha");

let pecaSelecionada = null;
let casaSelecionada = null;
let turno = "azul"; // Começa com as peças azuis
let jogoAcabou = false;

// Criar o tabuleiro 8 x 8 - for aninhado
for (let linha = 0; linha < 8; linha++) {
    for (let coluna = 0; coluna < 8; coluna++) {
        // Solicito a criação de uma div no documento
        const casa = document.createElement('div');

        // Adicionar uma classe a esta casa 
        casa.className = 'casa';

        // Armazenar as coordenadas da casa
        casa.dataset.linha = linha;
        casa.dataset.coluna = coluna;

        // Vamos fazer a alternância de cores
        if ((linha + coluna) % 2 != 0) {
            casa.classList.add('branca');

            // Colocando as peças do jogo
            if (linha < 3) {
                const peca = document.createElement('div');
                peca.className = 'peca vermelha';
                peca.dataset.cor = 'vermelha';
                peca.dataset.dama = 'nao';
                casa.appendChild(peca);
            }
            else if (linha > 4) {
                const peca = document.createElement('div');
                peca.className = 'peca azul';
                peca.dataset.cor = 'azul';
                peca.dataset.dama = 'nao';
                casa.appendChild(peca);
            }
        }

        // Evento de clique usando função seta
        casa.addEventListener("click", () => {
            clicarNaCasa(casa);
        });

        tabuleiro.appendChild(casa);
    }
}

// Função ao clicar em qualquer casa
function clicarNaCasa(casaClicada) {
    // Se alguém já venceu, não deixa mexer mais
    if (jogoAcabou === true) {
        return;
    }

    const pecaNaCasa = casaClicada.querySelector('.peca');

    // 1. Se clicou em uma peça do time da vez, seleciona ela
    if (pecaNaCasa !== null && pecaNaCasa.dataset.cor === turno) {
        limparSelecao();
        pecaSelecionada = pecaNaCasa;
        casaSelecionada = casaClicada;
        pecaSelecionada.classList.add('selecionada');
        return;
    }

    // 2. Se já tem uma peça selecionada e clicou em uma casa branca vazia
    if (pecaSelecionada !== null && pecaNaCasa === null && casaClicada.classList.contains('branca')) {
        tentarMover(casaClicada);
    }
}

// Função para validar movimento ou captura
function tentarMover(casaDestino) {
    const linhaOrigem = Number(casaSelecionada.dataset.linha);
    const colunaOrigem = Number(casaSelecionada.dataset.coluna);
    const linhaDestino = Number(casaDestino.dataset.linha);
    const colunaDestino = Number(casaDestino.dataset.coluna);

    const diffLinha = linhaDestino - linhaOrigem;
    const diffColuna = colunaDestino - colunaOrigem;
    const ehDama = pecaSelecionada.dataset.dama === "sim";

    // Define para qual lado a peça comum anda (azul sobe -1, vermelha desce +1)
    let direcaoNormal = -1;
    if (turno === "vermelha") {
        direcaoNormal = 1;
    }

    // --- MOVIMENTO SIMPLES (1 casa na diagonal) ---
    if (diffColuna === 1 || diffColuna === -1) {
        if (diffLinha === direcaoNormal || (ehDama && (diffLinha === 1 || diffLinha === -1))) {
            casaDestino.appendChild(pecaSelecionada);
            verificarDama(pecaSelecionada, linhaDestino);
            trocarTurno();
            return;
        }
    }

    // --- COMER PEÇA ADVERSÁRIA (pulo de 2 casas na diagonal) ---
    if ((diffColuna === 2 || diffColuna === -2) && (diffLinha === 2 || diffLinha === -2)) {
        if (diffLinha === direcaoNormal * 2 || ehDama) {
            const linhaMeio = (linhaOrigem + linhaDestino) / 2;
            const colunaMeio = (colunaOrigem + colunaDestino) / 2;

            const casaMeio = buscarCasa(linhaMeio, colunaMeio);
            const pecaInimiga = casaMeio.querySelector('.peca');

            // Verifica se tem peça no meio e se é do time adversário
            if (pecaInimiga !== null && pecaInimiga.dataset.cor !== turno) {
                pecaInimiga.classList.remove('selecionada');

                // Coloca a peça comida na caixa do respectivo time
                if (pecaInimiga.dataset.cor === "azul") {
                    caixaAzul.appendChild(pecaInimiga);
                } else {
                    caixaVermelha.appendChild(pecaInimiga);
                }

                // Move a peça que jogou para a nova casa
                casaDestino.appendChild(pecaSelecionada);
                verificarDama(pecaSelecionada, linhaDestino);

                // Verifica se alguém já comeu todas as 12 peças do adversário
                verificarVencedor();

                // Só troca o turno se o jogo ainda não acabou
                if (jogoAcabou === false) {
                    trocarTurno();
                }
            }
        }
    }
}

// Conta quantas peças estão nas caixas de baixo usando .length
function verificarVencedor() {
    const comidasAzuis = caixaAzul.querySelectorAll('.peca').length;
    const comidasVermelhas = caixaVermelha.querySelectorAll('.peca').length;

    if (comidasVermelhas === 12) {
        limparSelecao();
        mensagem.textContent = "Parabéns! O time Azul venceu!";
        mensagem.style.color = "#3498db";
        jogoAcabou = true;
    }

    if (comidasAzuis === 12) {
        limparSelecao();
        mensagem.textContent = "Parabéns! O time Vermelho venceu!";
        mensagem.style.color = "#e74c3c";
        jogoAcabou = true;
    }
}

// Procura uma casa usando querySelectorAll e forEach
function buscarCasa(linha, coluna) {
    let casaEncontrada = null;
    const todasAsCasas = document.querySelectorAll('.casa');

    todasAsCasas.forEach((casa) => {
        if (Number(casa.dataset.linha) === linha && Number(casa.dataset.coluna) === coluna) {
            casaEncontrada = casa;
        }
    });

    return casaEncontrada;
}

// Transforma em Dama quando chega do outro lado do tabuleiro
function verificarDama(peca, linhaAtual) {
    if (peca.dataset.cor === "azul" && linhaAtual === 0) {
        peca.dataset.dama = "sim";
        peca.classList.add('dama');
    }
    if (peca.dataset.cor === "vermelha" && linhaAtual === 7) {
        peca.dataset.dama = "sim";
        peca.classList.add('dama');
    }
}

// Tira o destaque amarelo da peça
function limparSelecao() {
    if (pecaSelecionada !== null) {
        pecaSelecionada.classList.remove('selecionada');
    }
    pecaSelecionada = null;
    casaSelecionada = null;
}

// Troca o turno e muda o texto e a cor do h1
function trocarTurno() {
    limparSelecao();

    if (turno === "azul") {
        turno = "vermelha";
        mensagem.textContent = "Vez do time Vermelho";
        mensagem.style.color = "#e74c3c";
    } else {
        turno = "azul";
        mensagem.textContent = "Vez do time Azul";
        mensagem.style.color = "#3498db";
    }
}