const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
let distanciaPercorrida = 0;

const jump = () => {
    mario.classList.add('jump');

    setTimeout(()=>{
        mario.classList.remove('jump')
    } ,500);
};

const mostraPontos = document.createElement("p");
document.getElementById("pontos").appendChild(mostraPontos);

atualizaDistancia();

function atualizaDistancia() {
    mostraPontos.textContent = `Distância: ${distanciaPercorrida}m`;
};


// Contador de obstáculos que o player conseguiu pular.
let obstaculosPassados = 0;
let obstaculoJaContado = false;

const mostraObstaculos = document.createElement("p");
document.getElementById("pontos").appendChild(mostraObstaculos);

atualizaObstaculos();

function atualizaObstaculos() {
    mostraObstaculos.textContent = `Obstáculos: ${obstaculosPassados}`;
};

// Conta o obstáculo quando ele passa do personagem (sai pela esquerda),
// e libera para contar o próximo quando o cano volta pela direita.
function contaObstaculo(pipePosition) {
    if (pipePosition <= 0 && !obstaculoJaContado) {
        obstaculosPassados++;
        obstaculoJaContado = true;
        atualizaObstaculos();
    }
    if (pipePosition > 120) {
        obstaculoJaContado = false;
    }
};

// A distância é calculada pelo tempo de jogo (25 metros por segundo),
// assim ela não depende da precisão do setInterval.
const inicioDoJogo = Date.now();
const METROS_POR_SEGUNDO = 25;

function aumentaDistancia() {
    const segundosJogados = (Date.now() - inicioDoJogo) / 1000;
    distanciaPercorrida = Math.floor(segundosJogados * METROS_POR_SEGUNDO);
};


// Níveis de dificuldade: a partir de cada quantidade de obstáculos pulados,
// o cano atravessa a tela nessa duração (quanto menor, mais rápido).
const niveis = [
    { obstaculos: 40, duracao: 0.65 }, // último nível
    { obstaculos: 30, duracao: 0.8 },
    { obstaculos: 20, duracao: 1 },
    { obstaculos: 10, duracao: 1.2 },
    { obstaculos: 0,  duracao: 1.5 }, // mesma duração do style.css
];

let duracaoAtual = 1.5;

function duracaoDoNivel() {
    return niveis.find((nivel) => obstaculosPassados >= nivel.obstaculos).duracao;
};

// A velocidade só muda quando o cano termina uma volta e recomeça fora da tela,
// assim ele não "teleporta" no meio do caminho.
function aumentaDificuldade() {
    const novaDuracao = duracaoDoNivel();
    if (novaDuracao === duracaoAtual) return;

    duracaoAtual = novaDuracao;
    pipe.style.animation = 'none';
    void pipe.offsetWidth; // força o navegador a reiniciar a animação do começo
    pipe.style.animation = `pipe-animation ${duracaoAtual}s infinite linear`;
};

pipe.addEventListener('animationiteration', aumentaDificuldade);



const loop = setInterval(() => {
    const pipePosition = pipe.offsetLeft;
    const marioPosition = window.getComputedStyle(mario).bottom.replace('px','');
    
    aumentaDistancia();
    atualizaDistancia();
    contaObstaculo(pipePosition);

              
    if (pipePosition <= 120 && pipePosition > 0 && marioPosition < 80){
        pipe.style.animation = 'none';
        pipe.style.left = `${pipePosition}px`;

        mario.style.animation = 'none';
        mario.style.bottom = `${pipePosition}px`;

        mario.src = './images/game-over.png';
        mario.style.width = '75px';
        mario.style.marginLeft = '50px';

        const modal = document.createElement("dialog");
        modal.innerHTML = `<p>Você perdeu!</p> <p2>Distância percorrida:</p2> <p3>${distanciaPercorrida}m</p3> <p2>Obstáculos pulados: ${obstaculosPassados}</p2> <button id="btn">Reiniciar</button>`
        document.getElementById("divModal").appendChild(modal);

        modal.showModal();

        const btn = document.getElementById("btn");
        btn.addEventListener('click', function(){
            location.reload();
        });

        clearInterval(loop);
    } 

}, 10);



document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();
        jump();
    }
});
