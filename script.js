const ELENCO_INICIAL = [
  { id: 1, nome: "Roger", posicao: "Goleiro", status: "titular", x: 10, y: 50 },
  { id: 2, nome: "Gustavo Silveira", posicao: "Fixo", status: "titular", x: 32, y: 50 },
  { id: 3, nome: "Samuel", posicao: "Ala Direito", status: "titular", x: 56, y: 80 },
  { id: 4, nome: "Gustavo Alex", posicao: "Ala Esquerdo", status: "titular", x: 56, y: 20 },
  { id: 5, nome: "João", posicao: "Pivô", status: "titular", x: 82, y: 50 },
  { id: 6, nome: "Rafael", posicao: "Fixo", status: "reserva", x: 32, y: 50 },
  { id: 7, nome: "Vitor", posicao: "Ala Direito", status: "reserva", x: 56, y: 80 },
  { id: 8, nome: "Pedro", posicao: "Ala Esquerdo", status: "reserva", x: 56, y: 20 },
  { id: 9, nome: "Michel", posicao: "Pivô", status: "reserva", x: 82, y: 50 }
];

const COORDENADAS_ESQUEMAS = {
  "3-1": {
    "Goleiro": { x: 10, y: 50 },
    "Fixo": { x: 32, y: 50 },
    "Ala Esquerdo": { x: 56, y: 20 },
    "Ala Direito": { x: 56, y: 80 },
    "Pivô": { x: 82, y: 50 }
  },
  "2-2": {
    "Goleiro": { x: 10, y: 50 },
    "Fixo": { x: 35, y: 30 },
    "Ala Esquerdo": { x: 35, y: 70 },
    "Ala Direito": { x: 72, y: 70 },
    "Pivô": { x: 72, y: 30 }
  },
  "4-0": {
    "Goleiro": { x: 10, y: 50 },
    "Ala Esquerdo": { x: 52, y: 16 },
    "Fixo": { x: 46, y: 38 },
    "Pivô": { x: 46, y: 62 },
    "Ala Direito": { x: 52, y: 84 }
  }
};

// ===== Cartas dos jogadores (pasta img_jogadores) =====
const PASTA_CARTAS = "img_jogadores/";
const EXTENSOES_CARTA = ["png", "jpg", "jpeg", "webp"];

// Se algum arquivo tiver nome diferente do jogador, informe aqui.
// Ex.: "Gustavo Alex": "carta-gustavo.png"
const CARTAS_PERSONALIZADAS = {};

function semAcento(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Gera as possibilidades de nome de arquivo para o jogador
// (tenta Nome, nome, sem acento, com - ou _ no lugar do espaço, e várias extensões)
function candidatosCarta(nome) {
  if (CARTAS_PERSONALIZADAS[nome]) {
    return [PASTA_CARTAS + CARTAS_PERSONALIZADAS[nome]];
  }

  const bases = new Set();
  [nome, semAcento(nome)].forEach(n => {
    [n, n.toLowerCase()].forEach(v => {
      bases.add(v);
      bases.add(v.replace(/\s+/g, "-"));
      bases.add(v.replace(/\s+/g, "_"));
      bases.add(v.replace(/\s+/g, ""));
    });
  });

  const lista = [];
  bases.forEach(base => {
    EXTENSOES_CARTA.forEach(ext => lista.push(`${PASTA_CARTAS}${base}.${ext}`));
  });
  return lista;
}

let jogadores = JSON.parse(localStorage.getItem("futsal_elenco")) || JSON.parse(JSON.stringify(ELENCO_INICIAL));
let jogadorEmTrocaId = null;

function salvarEstado() {
  localStorage.setItem("futsal_elenco", JSON.stringify(jogadores));
}

function iniciais(nome) {
  return nome
    .split(" ")
    .map(p => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function renderizarTudo() {
  renderizarQuadra();
  renderizarReservas();
  renderizarElenco();
  document.getElementById("total-jogadores").textContent = jogadores.length;
  salvarEstado();
}

function renderizarQuadra() {
  const layer = document.getElementById("titulares-layer");
  layer.innerHTML = "";

  const titulares = jogadores.filter(j => j.status === "titular");

  titulares.forEach(jogador => {
    const pin = document.createElement("div");
    pin.className = `player-pin ${jogador.posicao === "Goleiro" ? "gk" : ""}`;
    pin.style.left = `${jogador.x}%`;
    pin.style.top = `${jogador.y}%`;
    pin.title = "Arraste para mover ou clique para ver a carta";

    pin.innerHTML = `
      <div class="pin-circle">${iniciais(jogador.nome)}</div>
      <div class="pin-name">${jogador.nome}</div>
      <div class="pin-role">${jogador.posicao}</div>
    `;

    habilitarArraste(pin, jogador);
    layer.appendChild(pin);
  });
}

function habilitarArraste(elemento, jogador) {
  const court = document.getElementById("futsal-court");
  let arrastando = false;
  let moveu = false;

  const iniciar = (e) => {
    arrastando = true;
    moveu = false;
  };

  const mover = (e) => {
    if (!arrastando) return;
    moveu = true;
    const rect = court.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    let x = ((clientX - rect.left) / rect.width) * 100;
    let y = ((clientY - rect.top) / rect.height) * 100;

    x = Math.max(6, Math.min(94, x));
    y = Math.max(10, Math.min(90, y));

    jogador.x = Math.round(x);
    jogador.y = Math.round(y);
    elemento.style.left = `${jogador.x}%`;
    elemento.style.top = `${jogador.y}%`;
  };

  const finalizar = () => {
    if (!arrastando) return;
    arrastando = false;
    if (moveu) {
      salvarEstado();
    } else {
      abrirModalCarta(jogador.id);
    }
  };

  elemento.addEventListener("mousedown", iniciar);
  window.addEventListener("mousemove", mover);
  window.addEventListener("mouseup", finalizar);

  elemento.addEventListener("touchstart", iniciar, { passive: true });
  window.addEventListener("touchmove", mover, { passive: true });
  window.addEventListener("touchend", finalizar);
}

function renderizarReservas() {
  const container = document.getElementById("reservas-list");
  container.innerHTML = "";

  const reservas = jogadores.filter(j => j.status === "reserva");

  if (reservas.length === 0) {
    container.innerHTML = `<p class="helper-text">Nenhum reserva disponível no banco.</p>`;
    return;
  }

  reservas.forEach(reserva => {
    const card = document.createElement("div");
    card.className = "reserva-card";
    card.innerHTML = `
      <div class="reserva-info">
        <strong class="clicavel" onclick="abrirModalCarta(${reserva.id})">${reserva.nome}</strong>
        <span>${reserva.posicao}</span>
      </div>
      <button class="btn btn-sm btn-primary" onclick="entrarAutomatico(${reserva.id})">Entrar</button>
    `;
    container.appendChild(card);
  });
}

function renderizarElenco() {
  const lista = document.getElementById("elenco-list");
  lista.innerHTML = "";

  const posicoes = ["Goleiro", "Fixo", "Ala Direito", "Ala Esquerdo", "Pivô"];

  jogadores.forEach(jogador => {
    const item = document.createElement("div");
    item.className = `roster-item ${jogador.status === "ausente" ? "ausente" : ""}`;

    const badgeClass =
      jogador.status === "titular" ? "badge-titular" :
      jogador.status === "reserva" ? "badge-reserva" : "badge-ausente";

    const badgeTexto =
      jogador.status === "titular" ? "Titular" :
      jogador.status === "reserva" ? "Reserva" : "Ausente";

    const optionsHtml = posicoes
      .map(pos => `<option value="${pos}" ${jogador.posicao === pos ? "selected" : ""}>${pos}</option>`)
      .join("");

    item.innerHTML = `
      <div class="player-main">
        <strong class="clicavel" onclick="abrirModalCarta(${jogador.id})">${jogador.nome}</strong>
        <span class="badge ${badgeClass}">${badgeTexto}</span>
      </div>
      <div class="player-controls">
        <select onchange="alterarPosicao(${jogador.id}, this.value)" title="Alterar Posição">
          ${optionsHtml}
        </select>
        <button class="btn btn-sm btn-outline" onclick="alternarPresenca(${jogador.id})">
          ${jogador.status === "ausente" ? "Confirmar" : "Ausente"}
        </button>
        <button class="btn-danger" onclick="removerJogador(${jogador.id})" title="Remover">&times;</button>
      </div>
    `;
    lista.appendChild(item);
  });
}

function alterarPosicao(id, novaPosicao) {
  const jogador = jogadores.find(j => j.id === id);
  if (!jogador) return;
  jogador.posicao = novaPosicao;

  const esquema = document.getElementById("esquema-select").value;
  const coords = COORDENADAS_ESQUEMAS[esquema][novaPosicao];
  if (coords) {
    jogador.x = coords.x;
    jogador.y = coords.y;
  }
  renderizarTudo();
}

function alternarPresenca(id) {
  const jogador = jogadores.find(j => j.id === id);
  if (!jogador) return;

  if (jogador.status === "ausente") {
    const titularesCount = jogadores.filter(j => j.status === "titular").length;
    jogador.status = titularesCount < 5 ? "titular" : "reserva";
  } else {
    jogador.status = "ausente";
  }
  renderizarTudo();
}

function entrarAutomatico(reservaId) {
  const reserva = jogadores.find(j => j.id === reservaId);
  if (!reserva) return;

  const titulares = jogadores.filter(j => j.status === "titular");
  if (titulares.length < 5) {
    reserva.status = "titular";
    renderizarTudo();
    return;
  }

  // Procura titular da mesma posição ou pega o último titular de linha
  const titularAlvo =
    titulares.find(t => t.posicao === reserva.posicao) ||
    titulares.find(t => t.posicao !== "Goleiro") ||
    titulares[0];

  if (titularAlvo) {
    reserva.x = titularAlvo.x;
    reserva.y = titularAlvo.y;
    titularAlvo.status = "reserva";
    reserva.status = "titular";
  }
  renderizarTudo();
}

// ===== Modal da carta =====
function abrirModalCarta(id) {
  const jogador = jogadores.find(j => j.id === id);
  if (!jogador) return;

  const img = document.getElementById("carta-img");
  const vazio = document.getElementById("carta-vazia");
  const btnSub = document.getElementById("carta-btn-sub");

  const candidatos = candidatosCarta(jogador.nome);
  let tentativa = 0;

  img.classList.add("hidden");
  vazio.classList.add("hidden");

  img.onload = () => {
    img.classList.remove("hidden");
    vazio.classList.add("hidden");
  };

  img.onerror = () => {
    tentativa++;
    if (tentativa < candidatos.length) {
      img.src = candidatos[tentativa];
    } else {
      img.classList.add("hidden");
      vazio.textContent = `${jogador.nome} ainda não tem carta.`;
      vazio.classList.remove("hidden");
    }
  };

  img.alt = `Carta de ${jogador.nome}`;
  img.src = candidatos[0];

  // "Substituir" só aparece para titulares
  btnSub.classList.toggle("hidden", jogador.status !== "titular");
  btnSub.onclick = () => {
    fecharModalCarta();
    abrirModalSubstituicao(jogador.id);
  };

  document.getElementById("modal-carta").classList.remove("hidden");
}

function fecharModalCarta() {
  document.getElementById("modal-carta").classList.add("hidden");
}

function abrirModalSubstituicao(titularId) {
  const titular = jogadores.find(j => j.id === titularId);
  const reservas = jogadores.filter(j => j.status === "reserva");
  if (!titular) return;

  jogadorEmTrocaId = titularId;
  document.getElementById("sub-titular-nome").textContent = `${titular.nome} (${titular.posicao})`;

  const opcoesDiv = document.getElementById("modal-reservas-opcoes");
  opcoesDiv.innerHTML = "";

  if (reservas.length === 0) {
    opcoesDiv.innerHTML = `<p class="helper-text">Não há reservas disponíveis para entrar.</p>`;
  } else {
    reservas.forEach(res => {
      const btn = document.createElement("button");
      btn.className = "btn btn-secondary";
      btn.textContent = `${res.nome} — ${res.posicao}`;
      btn.onclick = () => confirmarSubstituicao(res.id);
      opcoesDiv.appendChild(btn);
    });
  }

  document.getElementById("modal-sub").classList.remove("hidden");
}

function confirmarSubstituicao(reservaId) {
  const titular = jogadores.find(j => j.id === jogadorEmTrocaId);
  const reserva = jogadores.find(j => j.id === reservaId);

  if (titular && reserva) {
    reserva.x = titular.x;
    reserva.y = titular.y;
    titular.status = "reserva";
    reserva.status = "titular";
  }

  fecharModal();
  renderizarTudo();
}

function fecharModal() {
  document.getElementById("modal-sub").classList.add("hidden");
  jogadorEmTrocaId = null;
}

function mudarEsquema(esquema) {
  const mapa = COORDENADAS_ESQUEMAS[esquema];
  if (!mapa) return;

  jogadores.forEach(jogador => {
    if (mapa[jogador.posicao]) {
      jogador.x = mapa[jogador.posicao].x;
      jogador.y = mapa[jogador.posicao].y;
    }
  });
  renderizarTudo();
}

function aplicarQuarteto(numero) {
  const q1 = ["Roger", "Gustavo Silveira", "Samuel", "Gustavo Alex", "João"];
  const q2 = ["Roger", "Rafael", "Vitor", "Pedro", "Michel"];
  const escolhidos = numero === 1 ? q1 : q2;

  jogadores.forEach(j => {
    if (j.status !== "ausente") {
      j.status = escolhidos.includes(j.nome) ? "titular" : "reserva";
    }
  });

  mudarEsquema(document.getElementById("esquema-select").value);
}

function adicionarJogador(event) {
  event.preventDefault();
  const nomeInput = document.getElementById("novo-nome");
  const posSelect = document.getElementById("nova-posicao");

  const nome = nomeInput.value.trim();
  const posicao = posSelect.value;
  if (!nome) return;

  const esquema = document.getElementById("esquema-select").value;
  const coords = COORDENADAS_ESQUEMAS[esquema][posicao] || { x: 50, y: 50 };
  const titularesCount = jogadores.filter(j => j.status === "titular").length;

  jogadores.push({
    id: Date.now(),
    nome,
    posicao,
    status: titularesCount < 5 ? "titular" : "reserva",
    x: coords.x,
    y: coords.y
  });

  nomeInput.value = "";
  renderizarTudo();
}

function removerJogador(id) {
  jogadores = jogadores.filter(j => j.id !== id);
  renderizarTudo();
}

function salvarFormacaoPersonalizada() {
  localStorage.setItem("futsal_formacao_salva", JSON.stringify(jogadores));
  alert("Formação e posições salvas com sucesso!");
}

function carregarFormacaoPersonalizada() {
  const salva = localStorage.getItem("futsal_formacao_salva");
  if (!salva) {
    alert("Nenhuma formação personalizada salva ainda.");
    return;
  }
  jogadores = JSON.parse(salva);
  renderizarTudo();
}

function resetarDados() {
  localStorage.removeItem("futsal_elenco");
  jogadores = JSON.parse(JSON.stringify(ELENCO_INICIAL));
  renderizarTudo();
}

// Fechar modais com ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    fecharModalCarta();
    fecharModal();
  }
});

// Inicialização
renderizarTudo();