/* =====================================================================
 *  Notificações sociais (prova social)
 *  - Mostra toasts no canto da tela com depósitos/saques "ao vivo"
 *  - NÃO aparece quando o usuário está jogando (page-jogo ativa)
 * ===================================================================*/
(function () {
  'use strict';

  const NOMES = [
    'João S.', 'Maria L.', 'Carlos R.', 'Ana P.', 'Lucas M.', 'Beatriz A.',
    'Rafael O.', 'Juliana T.', 'Pedro H.', 'Camila F.', 'Bruno C.', 'Larissa N.',
    'Gustavo D.', 'Fernanda V.', 'Thiago B.', 'Patricia G.', 'Eduardo K.',
    'Mariana Q.', 'Felipe Z.', 'Amanda I.', 'Ricardo W.', 'Tatiane J.',
    'Vinicius E.', 'Paula Y.', 'Rodrigo X.', 'Sabrina U.', 'André M.',
    'Renata P.', 'Diego F.', 'Carolina S.', 'Marcos L.', 'Vanessa R.'
  ];

  const CIDADES = [
    'SP', 'RJ', 'MG', 'BA', 'RS', 'PR', 'SC', 'PE', 'CE', 'GO',
    'DF', 'PA', 'AM', 'ES', 'MT', 'MS', 'PB', 'RN', 'AL', 'PI'
  ];

  const VALORES_DEP = [15, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750, 1000];
  const VALORES_SAQ = [40, 80, 120, 180, 250, 320, 480, 600, 850, 1200, 1850, 2400, 3500];

  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function fmt(v)   { return 'R$ ' + v.toFixed(2).replace('.', ','); }

  function gerarNotificacao() {
    const isSaque = Math.random() < 0.45; // 55% depósitos, 45% saques
    const nome    = rand(NOMES);
    const cidade  = rand(CIDADES);
    const valor   = isSaque ? rand(VALORES_SAQ) : rand(VALORES_DEP);
    return {
      tipo:   isSaque ? 'saque' : 'deposito',
      nome, cidade, valor: fmt(valor)
    };
  }

  // ---------- estilos injetados ----------
  const style = document.createElement('style');
  style.textContent = `
    #ns-stack {
      position: fixed; left: 14px; bottom: 18px; z-index: 9998;
      display: flex; flex-direction: column; gap: 10px;
      pointer-events: none; max-width: 320px;
    }
    .ns-toast {
      pointer-events: auto;
      display: flex; align-items: center; gap: 10px;
      background: rgba(18, 24, 38, .96);
      border: 1px solid rgba(255,255,255,.08);
      backdrop-filter: blur(8px);
      border-radius: 12px; padding: 10px 12px;
      box-shadow: 0 12px 30px rgba(0,0,0,.45);
      color: #fff; font-family: -apple-system,Segoe UI,Roboto,Inter,sans-serif;
      transform: translateX(-110%); opacity: 0;
      transition: transform .45s cubic-bezier(.22,1,.36,1), opacity .35s ease;
      will-change: transform, opacity;
    }
    .ns-toast.show { transform: translateX(0); opacity: 1; }
    .ns-toast.hide { transform: translateX(-110%); opacity: 0; }
    .ns-icon {
      width: 36px; height: 36px; border-radius: 50%;
      display:flex; align-items:center; justify-content:center;
      font-weight: 800; font-size: 15px; flex-shrink:0;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.18);
    }
    .ns-icon.dep { background: linear-gradient(135deg,#16a34a,#22c55e); color:#fff; }
    .ns-icon.saq { background: linear-gradient(135deg,#2563eb,#1d4ed8); color:#fff; }
    .ns-body { flex:1; min-width:0; }
    .ns-line1 { font-size:12px; color:#9aa7c2; margin-bottom:2px; display:flex; align-items:center; gap:6px;}
    .ns-line1 .dot { width:6px; height:6px; border-radius:50%; background:#22c55e;
                     box-shadow:0 0 0 0 rgba(34,197,94,.7); animation:nsPulse 1.6s infinite;}
    @keyframes nsPulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,.55)}70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
    .ns-line2 { font-size:13px; font-weight:700; line-height:1.25; }
    .ns-line2 .val { color:#22c55e; }
    .ns-line2 .val.saq { color:#60a5fa; }
    .ns-line3 { font-size:11px; color:#8a98b3; margin-top:2px; }
    @media (max-width: 480px) {
      #ns-stack { left: 10px; right: 10px; bottom: 12px; max-width: none; }
    }
  `;
  document.head.appendChild(style);

  // ---------- container ----------
  const stack = document.createElement('div');
  stack.id = 'ns-stack';
  document.body.appendChild(stack);

  // ---------- detecta se está jogando ----------
  function estaJogando() {
    const pg = document.getElementById('page-jogo');
    if (!pg) return false;
    // visível = página ativa
    return pg.classList.contains('active') ||
           pg.style.display === 'block' ||
           getComputedStyle(pg).display !== 'none';
  }

  // ---------- mostra um toast ----------
  function mostrarToast() {
    if (estaJogando()) return;
    if (document.hidden) return;
    if (stack.children.length >= 3) return; // não empilhar muito

    const n = gerarNotificacao();
    const isSaq = n.tipo === 'saque';

    const el = document.createElement('div');
    el.className = 'ns-toast';
    el.innerHTML = `
      <div class="ns-icon ${isSaq ? 'saq' : 'dep'}">${isSaq ? '↑' : '↓'}</div>
      <div class="ns-body">
        <div class="ns-line1"><span class="dot"></span>${isSaq ? 'Saque aprovado' : 'Depósito confirmado'}</div>
        <div class="ns-line2">${n.nome} ${isSaq ? 'sacou' : 'depositou'}
          <span class="val ${isSaq ? 'saq' : ''}">${n.valor}</span>
        </div>
        <div class="ns-line3">${n.cidade} • há ${Math.floor(Math.random()*55)+5}s</div>
      </div>
    `;
    stack.appendChild(el);

    requestAnimationFrame(() => el.classList.add('show'));

    // remove após 5–6s
    const dur = 5000 + Math.random() * 1500;
    setTimeout(() => {
      el.classList.remove('show');
      el.classList.add('hide');
      setTimeout(() => el.remove(), 500);
    }, dur);
  }

  // ---------- agendamento ----------
  function agendar() {
    const delay = 4500 + Math.random() * 5500; // 4.5s – 10s entre notificações
    setTimeout(() => { mostrarToast(); agendar(); }, delay);
  }

  // primeira após 3s para dar tempo de carregar
  setTimeout(() => { mostrarToast(); agendar(); }, 3000);
})();
