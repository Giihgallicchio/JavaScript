// Obter o tabuleiro e o body
const tabuleiro = document.getElementById("tabuleiro");
const body = document.querySelector('body');

// Criar a mensagem de turno e vencedor
const mensagem = document.createElement('h1');
mensagem.id = 'mensagem';
mensagem.textContent = 'Vez do time Azul';
body.appendChild(mensagem);

// Criar as duas caixas embaixo do tabuleiro
const areaCapturadas = document.createElement('div');
areaCapturadas.id = 'area-capturadas';
body.appendChild(areaCapturadas);

const caixaAzul = document.createElement('div');
caixaAzul.className = 'caixa-time';
areaCapturadas.appendChild(caixaAzul);

const caixaVermelha = document.createElement('div');
caixaVermelha.className = 'caixa-time';
areaCapturadas.appendChild(caixaVermelha);

let pecaSelecionada = null;
let casaSelecionada = null;
let turno = "azul";
let jogoAcabou = false;

// Criar o tabuleiro 8 x 8 - for aninhado (do código base do professor)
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

        // Clique na casa
        casa.addEventListener("click", () => {
            if (jogoAcabou === false) {
                const pecaNaCasa = casa.querySelector('.peca');

                // 1. Se clicou em uma peça do time da vez
                if (pecaNaCasa) {
                    if (pecaNaCasa.dataset.cor === turno) {
                        if (pecaSelecionada) {
                            pecaSelecionada.classList.remove('selecionada');
                        }
                        pecaSelecionada = pecaNaCasa;
                        casaSelecionada = casa;
                        pecaSelecionada.classList.add('selecionada');
                    }
                }

                // 2. Se já tem peça selecionada e clicou em uma casa branca vazia
                if (pecaSelecionada) {
                    if (!pecaNaCasa) {
                        if (casa.classList.contains('branca')) {
                            const linhaOrigem = Number(casaSelecionada.dataset.linha);
                            const colunaOrigem = Number(casaSelecionada.dataset.coluna);
                            const linhaDestino = Number(casa.dataset.linha);
                            const colunaDestino = Number(casa.dataset.coluna);

                            const diffLinha = linhaDestino - linhaOrigem;
                            const diffColuna = colunaDestino - colunaOrigem;
                            const ehDama = pecaSelecionada.dataset.dama === "sim";

                            let direcao = -1;
                            if (turno === "vermelha") {
                                direcao = 1;
                            }

                            let jogadaValida = false;

                            // Movimento simples (1 casa na diagonal)
                            if (diffColuna === 1 || diffColuna === -1) {
                                if (diffLinha === direcao) {
                                    casa.appendChild(pecaSelecionada);
                                    jogadaValida = true;
                                } else if (ehDama) {
                                    if (diffLinha === 1 || diffLinha === -1) {
                                        casa.appendChild(pecaSelecionada);
                                        jogadaValida = true;
                                    }
                                }
                            }

                            // Comer peça (2 casas na diagonal)
                            if (diffColuna === 2 || diffColuna === -2) {
                                if (diffLinha === 2 || diffLinha === -2) {
                                    let podeComer = false;
                                    if (diffLinha === direcao * 2) {
                                        podeComer = true;
                                    }
                                    if (ehDama) {
                                        podeComer = true;
                                    }

                                    if (podeComer) {
                                        const linhaMeio = (linhaOrigem + linhaDestino) / 2;
                                        const colunaMeio = (colunaOrigem + colunaDestino) / 2;

                                        // Percorre as casas usando forEach (igual ao jogo de palavras)
                                        const todasCasas = document.querySelectorAll('.casa');
                                        todasCasas.forEach((casaAtual) => {
                                            if (Number(casaAtual.dataset.linha) === linhaMeio) {
                                                if (Number(casaAtual.dataset.coluna) === colunaMeio) {
                                                    const pecaInimiga = casaAtual.querySelector('.peca');

                                                    if (pecaInimiga) {
                                                        if (pecaInimiga.dataset.cor !== turno) {
                                                            // Remove borda de dama antes de guardar na caixa
                                                            pecaInimiga.classList.remove('dama');

                                                            if (pecaInimiga.dataset.cor === "azul") {
                                                                caixaAzul.appendChild(pecaInimiga);
                                                            } else {
                                                                caixaVermelha.appendChild(pecaInimiga);
                                                            }

                                                            casa.appendChild(pecaSelecionada);
                                                            jogadaValida = true;
                                                        }
                                                    }
                                                }
                                            }
                                        });
                                    }
                                }
                            }

                            // Se a jogada deu certo, verifica Dama, Vencedor e troca a vez
                            if (jogadaValida) {
                                if (pecaSelecionada.dataset.cor === "azul") {
                                    if (linhaDestino === 0) {
                                        pecaSelecionada.dataset.dama = "sim";
                                        pecaSelecionada.classList.add('dama');
                                    }
                                }
                                if (pecaSelecionada.dataset.cor === "vermelha") {
                                    if (linhaDestino === 7) {
                                        pecaSelecionada.dataset.dama = "sim";
                                        pecaSelecionada.classList.add('dama');
                                    }
                                }

                                pecaSelecionada.classList.remove('selecionada');
                                pecaSelecionada = null;
                                casaSelecionada = null;

                                if (caixaVermelha.querySelectorAll('.peca').length === 12) {
                                    mensagem.textContent = "O time Azul venceu!";
                                    mensagem.style.color = "#3498db";
                                    jogoAcabou = true;
                                } else if (caixaAzul.querySelectorAll('.peca').length === 12) {
                                    mensagem.textContent = "O time Vermelho venceu!";
                                    mensagem.style.color = "#e74c3c";
                                    jogoAcabou = true;
                                } else if (turno === "azul") {
                                    turno = "vermelha";
                                    mensagem.textContent = "Vez do time Vermelho";
                                    mensagem.style.color = "#e74c3c";
                                } else {
                                    turno = "azul";
                                    mensagem.textContent = "Vez do time Azul";
                                    mensagem.style.color = "#3498db";
                                }
                            }
                        }
                    }
                }
            }
        });

        tabuleiro.appendChild(casa);
    }
}