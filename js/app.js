/* ============================================================
   FACORA — lógica da aplicação
   ============================================================ */
(function () {
  'use strict';

  const LS_EMPRESA = 'orcabem:empresa:v1';
  const LS_SEQ = 'orcabem:sequencia:v1';
  const LS_DRAFT = 'facora:rascunho:v1';
  const UNIDADES = ['m²', 'm³', 'm', 'un', 'diária', 'vb', 'h', 'sv'];
  const MAX_ORCAMENTO = 99999999999.99;

  const TEMAS = {
    institucional: { primary: [16, 42, 67], secondary: [27, 73, 101], accent: [35, 139, 101], light: [234, 242, 245], line: [217, 229, 234] },
    executivo: { primary: [37, 43, 51], secondary: [65, 75, 86], accent: [197, 138, 69], light: [242, 238, 232], line: [226, 220, 211] },
    moderno: { primary: [24, 59, 86], secondary: [40, 120, 165], accent: [67, 166, 160], light: [237, 244, 247], line: [213, 228, 235] }
  };

  const PRAZO_UNIDADES = [
    { valor: 'dias_corridos', plural: 'dias corridos', singular: 'dia corrido' },
    { valor: 'dias_uteis', plural: 'dias úteis', singular: 'dia útil' },
    { valor: 'meses', plural: 'meses', singular: 'mês' },
    { valor: 'anos', plural: 'anos', singular: 'ano' }
  ];

  /* Modelos de mensagem para o envio pelo WhatsApp. {nome} = nome do cliente. */
  const MSG_MODELOS = {
    profissional: 'Olá, {nome}! Tudo bem? Segue em anexo o orçamento solicitado. Fico à disposição para esclarecer qualquer dúvida.',
    simples: 'Olá, {nome}! Segue o orçamento para sua avaliação. Qualquer dúvida, estou à disposição.',
    comercial: 'Olá, {nome}! Conforme conversamos, encaminho nossa proposta comercial com os serviços e valores detalhados. Será um prazer atender você!',
    formal: 'Prezado(a), encaminho em anexo nossa proposta comercial para sua análise. Permaneço à disposição para eventuais esclarecimentos.'
  };

  /* Biblioteca de símbolos. __P__ = cor primária do tema; __A__ = cor de destaque. */
  const SIMBOLOS = [
    { id: 'pedreiro', nome: 'Pedreiro', categoria: 'Alvenaria e construção',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><g fill="__P__"><rect x="16" y="26" width="40" height="22" rx="3"/><rect x="60" y="26" width="44" height="22" rx="3"/><rect x="16" y="52" width="26" height="22" rx="3"/><rect x="84" y="52" width="20" height="22" rx="3"/><rect x="16" y="78" width="40" height="22" rx="3"/><rect x="60" y="78" width="44" height="22" rx="3"/></g><rect x="46" y="52" width="34" height="22" rx="3" fill="__A__"/><path d="M16 100h88" stroke="__A__" stroke-width="7" stroke-linecap="round"/></svg>' },
    { id: 'pintor', nome: 'Pintor', categoria: 'Pintura e acabamento',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><rect x="18" y="24" width="58" height="24" rx="8" fill="__P__"/><path d="M76 36h14v22" fill="none" stroke="__P__" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><rect x="82" y="58" width="16" height="24" rx="4" fill="__A__"/><path d="M44 54c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12Z" fill="__A__"/><path d="M14 92c14-12 26-12 40 0s24 12 38 2" fill="none" stroke="__A__" stroke-width="9" stroke-linecap="round"/></svg>' },
    { id: 'eletricista', nome: 'Eletricista', categoria: 'Instalações elétricas',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><circle cx="58" cy="48" r="30" fill="__P__"/><rect x="46" y="74" width="24" height="10" rx="3" fill="__A__"/><rect x="50" y="88" width="16" height="8" rx="3" fill="__A__"/><path d="M64 26 46 52h13l-5 22 19-28H60Z" fill="__A__"/></svg>' },
    { id: 'encanador', nome: 'Encanador', categoria: 'Instalações hidráulicas',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><rect x="34" y="34" width="26" height="60" rx="8" fill="__P__"/><path d="M60 50h18a18 18 0 0 1 18 18v16" fill="none" stroke="__P__" stroke-width="14" stroke-linecap="round"/><rect x="42" y="20" width="10" height="18" rx="4" fill="__A__"/><rect x="30" y="10" width="34" height="12" rx="6" fill="__A__"/><rect x="26" y="92" width="42" height="14" rx="5" fill="__A__"/></svg>' },
    { id: 'arquiteto', nome: 'Arquiteto', categoria: 'Arquitetura e projetos',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><circle cx="60" cy="18" r="7" fill="__A__"/><path d="M60 24 32 82" fill="none" stroke="__P__" stroke-width="12" stroke-linecap="round"/><path d="M60 24 82 76" fill="none" stroke="__P__" stroke-width="12" stroke-linecap="round"/><path d="M82 76l6 12-12-4Z" fill="__A__"/><path d="M20 90q40 24 80 2" fill="none" stroke="__A__" stroke-width="8" stroke-linecap="round"/></svg>' },
    { id: 'engenheiro', nome: 'Engenheiro', categoria: 'Engenharia e projetos',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><path d="M24 70a36 36 0 0 1 72 0Z" fill="__P__"/><rect x="16" y="68" width="88" height="14" rx="6" fill="__P__"/><rect x="54" y="34" width="12" height="34" rx="6" fill="__A__"/></svg>' },
    { id: 'carpinteiro', nome: 'Carpinteiro', categoria: 'Carpintaria e estrutura',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><path d="M18 24h44v22H18Z" fill="__P__"/><path d="M60 24h14l14 13-13 9H60Z" fill="__P__"/><rect x="29" y="42" width="27" height="10" rx="4" fill="__A__"/><rect x="34" y="48" width="17" height="58" rx="7" fill="__A__"/></svg>' },
    { id: 'telhadista', nome: 'Telhadista', categoria: 'Coberturas',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><path d="M60 12 108 84H12Z" fill="__P__"/><rect x="34" y="50" width="52" height="6" rx="3" fill="__A__"/><rect x="24" y="66" width="72" height="6" rx="3" fill="__A__"/><rect x="18" y="90" width="84" height="7" rx="3.5" fill="__A__"/><rect x="62" y="12" width="10" height="24" rx="2" fill="__A__"/></svg>' },
    { id: 'azulejista', nome: 'Azulejista', categoria: 'Revestimentos',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><path d="M16 48h62v16H16Z" fill="__P__"/><g fill="__A__"><rect x="18" y="32" width="8" height="16"/><rect x="32" y="32" width="8" height="16"/><rect x="46" y="32" width="8" height="16"/><rect x="60" y="32" width="8" height="16"/><rect x="74" y="32" width="8" height="16"/></g><path d="M80 56 100 45" fill="none" stroke="__A__" stroke-width="13" stroke-linecap="round"/><rect x="18" y="84" width="28" height="22" rx="3" fill="__P__"/><rect x="52" y="84" width="28" height="22" rx="3" fill="__P__"/></svg>' },
    { id: 'ar-condicionado', nome: 'Ar-condicionado', categoria: 'Climatização',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><rect x="12" y="16" width="96" height="36" rx="10" fill="__P__"/><rect x="22" y="38" width="76" height="7" rx="3.5" fill="__A__"/><g stroke="__A__" stroke-width="7" stroke-linecap="round"><path d="M42 78h36"/><path d="M51 62 69 94"/><path d="M69 62 51 94"/></g></svg>' },
    { id: 'soldador', nome: 'Soldador', categoria: 'Metalurgia e solda',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><path d="M44 10h32l18 26v16c0 22-15 38-34 38S26 74 26 52V36Z" fill="__P__"/><rect x="38" y="38" width="44" height="20" rx="6" fill="__A__"/><rect x="48" y="68" width="24" height="7" rx="3.5" fill="__A__"/><circle cx="98" cy="24" r="4" fill="__A__"/><circle cx="106" cy="38" r="3" fill="__A__"/><circle cx="90" cy="12" r="2.5" fill="__A__"/></svg>' },
    { id: 'servicos-gerais', nome: 'Serviços gerais', categoria: 'Serviços gerais',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 120 120"><path d="M42 48V32a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v16" fill="none" stroke="__P__" stroke-width="9"/><rect x="12" y="46" width="96" height="18" rx="6" fill="__A__"/><rect x="12" y="62" width="96" height="42" rx="7" fill="__P__"/><rect x="50" y="62" width="20" height="12" rx="4" fill="__A__"/></svg>' }
  ];
  const SIMBOLO_IDS = SIMBOLOS.map((s) => s.id);

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const state = {
    empresa: { nome: '', fantasia: '', doc: '', telefone: '', email: '', endereco: '', cidade: '', logo: '', logoModo: '', simbolo: '' },
    cliente: { nome: '', doc: '', telefone: '', email: '', endereco: '', anonimo: false },
    orcamento: { numero: '', emissao: '', validade: '', titulo: '', prazoQtd: '', prazoUnidade: 'dias_corridos', pagamento: '' },
    config: { logoSize: 'padrao', tema: 'institucional' },
    itens: [],
    desconto: { tipo: 'percent', valor: 0 },
    acrescimo: 0,
    observacoes: '',
    seqAtual: 1,
    registrado: false,
    envio: { modelo: 'profissional', texto: '', nome: '' }
  };

  let step = 1;
  let lastFocus = null;
  let rascunhoTimer = 0;
  let rascunhoDescartado = false;
  let sequenciaDisponivel = true;
  let fallbackPdfUrl = '';

  /* ---------- utilidades ---------- */
  const brl = (n) => (Number(n) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/^/, 'R$ ');

  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v == null) return 0;
    v = String(v).trim();
    if (!v) return 0;
    v = v.replace(/\s/g, '');
    if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(?:\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
    if (!/^-?\d+(?:\.\d+)?$/.test(v)) return 0;
    const n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  // Valores monetários seguem o padrão brasileiro: 1234,56 ou 1.234,56.
  function parseDinheiro(v) {
    if (typeof v === 'number') return isFinite(v) && v >= 0 && v <= MAX_ORCAMENTO ? v : null;
    if (v == null) return null;
    let s = String(v).trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
    if (!s) return 0;
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{0,2})?$/.test(s)) return null;
    s = s.replace(/\./g, '').replace(',', '.');
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 && n <= MAX_ORCAMENTO ? n : null;
  }

  function parsePercentual(v) {
    const s = String(v == null ? '' : v).trim();
    if (!/^\d+(?:,\d{1,2})?$/.test(s)) return null;
    const n = Number(s.replace(',', '.'));
    return Number.isFinite(n) && n <= 100 ? n : null;
  }

  function centavos(valor) {
    const n = Number(valor);
    return Number.isFinite(n) && n >= 0 ? Math.round((n + Number.EPSILON) * 100) : 0;
  }

  function fmtQtd(n) {
    const v = Number(n) || 0;
    return v.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }

  function fmtMoedaInput(n) {
    return (Number(n) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function hojeISO() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function addDiasISO(iso, dias) {
    const d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + dias);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function dataBR(iso) {
    if (!iso) return '—';
    const p = String(iso).split('-');
    if (p.length !== 3) return iso;
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function seqAtual() {
    try { return Math.max(0, parseInt(localStorage.getItem(LS_SEQ) || '0', 10) || 0); }
    catch (e) { sequenciaDisponivel = false; return 0; }
  }

  function reservarSequencia() {
    const atual = seqAtual();
    state.seqAtual = atual + 1;
    state.orcamento.numero = formatarNumero(state.seqAtual);
    state.registrado = false;
    try {
      localStorage.setItem(LS_SEQ, String(state.seqAtual));
      state.registrado = true;
      sequenciaDisponivel = true;
    } catch (e) { sequenciaDisponivel = false; }
  }

  function formatarNumero(seq) {
    return new Date().getFullYear() + '-' + String(seq).padStart(4, '0');
  }

  /* Número editável: dígitos em grupos, com hífen ou barra. Preserva zeros à esquerda. */
  function numeroValido(valor) {
    const s = String(valor == null ? '' : valor).trim();
    return s.length > 0 && s.length <= 16 && /^[0-9]+(?:[-/][0-9]+)*$/.test(s);
  }

  /* Último grupo de dígitos do número, usado como posição na sequência. */
  function sequenciaDoNumero(numero) {
    const grupos = String(numero || '').match(/[0-9]+/g);
    if (!grupos || !grupos.length) return 0;
    const n = parseInt(grupos[grupos.length - 1], 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  /* Número manual acima da sequência: a próxima sugestão continua depois dele. Nunca retrocede. */
  function sincronizarSequenciaManual() {
    // O rascunho pode ter um contador antigo; vale sempre o maior entre o rascunho e o armazenado.
    const armazenado = seqAtual();
    const atual = Math.max(Number(state.seqAtual) || 0, armazenado);
    if (atual > state.seqAtual) state.seqAtual = atual;
    const usado = sequenciaDoNumero(state.orcamento.numero);
    if (!usado || usado <= atual) return;
    state.seqAtual = usado;
    try {
      localStorage.setItem(LS_SEQ, String(usado));
      state.registrado = true;
      sequenciaDisponivel = true;
    } catch (e) { sequenciaDisponivel = false; }
  }

  function nomeEmpresa() {
    return state.empresa.fantasia || state.empresa.nome || 'Sua empresa';
  }

  /* Cliente não identificado: usa o mesmo espaço do cliente no documento. */
  function clienteAnonimo() {
    return state.cliente.anonimo === true;
  }

  /* Texto do prazo para prévia e PDF. Vazio = prazo não informado. */
  function textoPrazo() {
    const unidade = state.orcamento.prazoUnidade;
    if (unidade === 'indefinido') return 'A definir';
    const qtd = parseNum(state.orcamento.prazoQtd);
    if (!qtd) return '';
    const def = PRAZO_UNIDADES.filter((u) => u.valor === unidade)[0] || PRAZO_UNIDADES[0];
    return fmtQtd(qtd) + ' ' + (qtd === 1 ? def.singular : def.plural);
  }

  function toast(msg, isError) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 3800);
  }

  /* ---------- cálculos ---------- */
  function calcular() {
    const subtotalCentavos = state.itens.reduce((s, it) => s + Math.round(parseNum(it.qtd) * centavos(it.valor)), 0);
    const rawDesconto = parseDinheiro(state.desconto.valor);
    const descontoCentavos = state.desconto.tipo === 'percent'
      ? Math.round(subtotalCentavos * (Math.max(0, rawDesconto || 0) / 100))
      : centavos(rawDesconto);
    const descontoFinal = Math.min(descontoCentavos, subtotalCentavos);
    const acrescimoCentavos = centavos(parseDinheiro(state.acrescimo));
    return {
      subtotal: subtotalCentavos / 100,
      desconto: descontoFinal / 100,
      acrescimo: acrescimoCentavos / 100,
      total: Math.max(0, subtotalCentavos - descontoFinal + acrescimoCentavos) / 100
    };
  }

  function rotuloDesconto() {
    if (state.desconto.tipo === 'percent') {
      const p = parseNum(state.desconto.valor);
      return p > 0 ? 'Desconto (' + fmtQtd(p) + '%)' : 'Desconto';
    }
    return 'Desconto';
  }

  /* ---------- empresa: salvar / carregar ---------- */
  function salvarEmpresa() {
    try {
      localStorage.setItem(LS_EMPRESA, JSON.stringify(state.empresa));
      const hint = $('#saveHint');
      hint.classList.add('show');
      clearTimeout(salvarEmpresa._t);
      salvarEmpresa._t = setTimeout(() => hint.classList.remove('show'), 2200);
    } catch (e) {
      /* armazenamento cheio ou bloqueado: segue sem salvar */
    }
  }

  function carregarEmpresa() {
    try {
      const raw = localStorage.getItem(LS_EMPRESA);
      if (raw) {
        const dados = JSON.parse(raw);
        ['nome', 'fantasia', 'doc', 'telefone', 'email', 'endereco', 'cidade'].forEach((k) => {
          if (typeof dados[k] === 'string') state.empresa[k] = dados[k];
        });
        if (dados.logoModo === 'proprio' || dados.logoModo === 'simbolo' || dados.logoModo === 'nenhum') {
          state.empresa.logoModo = dados.logoModo;
        }
        if (typeof dados.simbolo === 'string' && SIMBOLO_IDS.indexOf(dados.simbolo) >= 0) {
          state.empresa.simbolo = dados.simbolo;
        }
        const logo = typeof dados.logo === 'string' ? dados.logo : '';
        const match = /^data:image\/(png|jpeg|webp|svg\+xml);base64,([A-Za-z0-9+/]+={0,2})$/.exec(logo);
        if (match && logo.length <= 3400000) {
          try {
            const decoded = atob(match[2]);
            const b = Uint8Array.from(decoded.slice(0, 48), (c) => c.charCodeAt(0));
            const png = match[1] === 'png' && b.length >= 24 && b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71 && new DataView(b.buffer).getUint32(16) <= 4096 && new DataView(b.buffer).getUint32(20) <= 4096 && new DataView(b.buffer).getUint32(16) * new DataView(b.buffer).getUint32(20) <= 16000000;
            const jpeg = match[1] === 'jpeg' && b[0] === 255 && b[1] === 216 && b[2] === 255;
            const webp = match[1] === 'webp' && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP';
            const svg = match[1] === 'svg+xml' && /<svg\b/i.test(new TextDecoder().decode(Uint8Array.from(decoded, (c) => c.charCodeAt(0))));
            if (png || jpeg || webp) state.empresa.logo = logo;
            else if (svg) {
              const texto = limparSVG(new TextDecoder().decode(b));
              state.empresa.logo = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto);
            }
          } catch (e) { /* descarta dados de imagem armazenados inválidos */ }
        }
      }
    } catch (e) { /* ignora */ }
  }

  /* ---------- passos ---------- */
  const CAMPO_EMPRESA = {
    empNome: 'nome', empFantasia: 'fantasia', empDoc: 'doc', empTelefone: 'telefone',
    empEmail: 'email', empEndereco: 'endereco', empCidade: 'cidade'
  };
  const CAMPO_CLIENTE = {
    cliNome: 'nome', cliDoc: 'doc', cliTelefone: 'telefone', cliEmail: 'email', cliEndereco: 'endereco'
  };
  const CAMPO_ORC = {
    orcNumero: 'numero', orcEmissao: 'emissao', orcValidade: 'validade',
    orcTitulo: 'titulo', orcPrazoQtd: 'prazoQtd', orcPrazoUnidade: 'prazoUnidade', orcPagamento: 'pagamento'
  };

  function preencherFormulario() {
    Object.keys(CAMPO_EMPRESA).forEach((id) => { $('#' + id).value = state.empresa[CAMPO_EMPRESA[id]] || ''; });
    Object.keys(CAMPO_CLIENTE).forEach((id) => { $('#' + id).value = state.cliente[CAMPO_CLIENTE[id]] || ''; });
    Object.keys(CAMPO_ORC).forEach((id) => { $('#' + id).value = state.orcamento[CAMPO_ORC[id]] || ''; });
    $('#descTipo').value = state.desconto.tipo;
    $('#descValor').value = state.desconto.tipo === 'percent'
      ? String(state.desconto.valor || 0).replace('.', ',')
      : fmtMoedaInput(state.desconto.valor);
    $('#acrescimo').value = fmtMoedaInput(state.acrescimo);
    $('#observacoes').value = state.observacoes;
    $('#numeroBadge').textContent = state.orcamento.numero;
    sincronizarClienteTipo();
    sincronizarConfigUI();
    sincronizarPrazo();
    renderLogo();
  }

  function sincronizarPrazo() {
    const indefinido = state.orcamento.prazoUnidade === 'indefinido';
    const qtd = $('#orcPrazoQtd');
    if (qtd) {
      qtd.disabled = indefinido;
      if (indefinido) qtd.classList.remove('invalid');
    }
    const hint = $('#prazoHint');
    if (hint) {
      hint.textContent = indefinido
        ? 'O documento vai mostrar “Prazo de execução: A definir”.'
        : 'Ex.: 45 dias corridos.';
    }
  }

  function sincronizarConfigUI() {
    $$('input[name="logoSize"]').forEach((r) => {
      r.checked = r.value === state.config.logoSize;
      const card = r.closest('.opt-card');
      if (card) card.classList.toggle('selected', r.checked);
    });
    $$('input[name="tema"]').forEach((r) => {
      r.checked = r.value === state.config.tema;
      const card = r.closest('.opt-card');
      if (card) card.classList.toggle('selected', r.checked);
    });
  }

  function sincronizarClienteTipo() {
    const anonimo = clienteAnonimo();
    $$('input[name="cliTipo"]').forEach((r) => {
      r.checked = r.value === (anonimo ? 'anonimo' : 'pessoa');
      const card = r.closest('.opt-card');
      if (card) card.classList.toggle('selected', r.checked);
    });
    const campos = $('#clienteCampos');
    const aviso = $('#clienteAnonimoAviso');
    if (campos) campos.style.display = anonimo ? 'none' : '';
    if (aviso) aviso.hidden = !anonimo;
  }

  function ligarCampos() {
    Object.keys(CAMPO_EMPRESA).forEach((id) => {
      $('#' + id).addEventListener('input', (e) => {
        state.empresa[CAMPO_EMPRESA[id]] = e.target.value;
        salvarEmpresa();
        if (step === 5) renderPreview();
      });
    });
    Object.keys(CAMPO_CLIENTE).forEach((id) => {
      $('#' + id).addEventListener('input', (e) => {
        state.cliente[CAMPO_CLIENTE[id]] = e.target.value;
        if (step === 5) renderPreview();
      });
    });

    $$('input[name="cliTipo"]').forEach((r) => r.addEventListener('change', () => {
      if (!r.checked) return;
      state.cliente.anonimo = r.value === 'anonimo';
      sincronizarClienteTipo();
      sincronizarNomeEnvio();
      agendarRascunho();
      if (step === 5) renderPreview();
    }));
    Object.keys(CAMPO_ORC).forEach((id) => {
      $('#' + id).addEventListener('input', (e) => {
        state.orcamento[CAMPO_ORC[id]] = e.target.value;
        if (step === 5) renderPreview();
      });
    });

    $('#orcPrazoUnidade').addEventListener('change', () => {
      sincronizarPrazo();
      updateTotals();
      if (step === 5) renderPreview();
      agendarRascunho();
    });

    $('#orcNumero').addEventListener('input', (e) => {
      state.orcamento.numero = e.target.value;
      $('#numeroBadge').textContent = e.target.value || '—';
      agendarRascunho();
      if (step === 5) renderPreview();
    });
    $('#orcNumero').addEventListener('blur', (e) => {
      const limpo = e.target.value.trim();
      e.target.value = limpo;
      state.orcamento.numero = limpo;
      $('#numeroBadge').textContent = limpo || '—';
      agendarRascunho();
    });

    $$('input[name="logoSize"]').forEach((r) => r.addEventListener('change', () => {
      state.config.logoSize = r.value;
      sincronizarConfigUI();
      agendarRascunho();
      if (step === 5) renderPreview();
    }));

    $$('input[name="tema"]').forEach((r) => r.addEventListener('change', () => {
      state.config.tema = r.value;
      sincronizarConfigUI();
      renderSimbolos();
      agendarRascunho();
      if (step === 5) renderPreview();
    }));

    $('#descTipo').addEventListener('change', (e) => {
      state.desconto.tipo = e.target.value;
      const v = state.desconto.tipo === 'percent' ? parsePercentual($('#descValor').value) : parseDinheiro($('#descValor').value);
      if (v !== null) state.desconto.valor = v;
      $('#descValor').value = state.desconto.tipo === 'percent' ? String(state.desconto.valor).replace('.', ',') : fmtMoedaInput(state.desconto.valor);
      updateTotals();
      if (step === 5) renderPreview();
      agendarRascunho();
    });

    $('#descValor').addEventListener('input', (e) => {
      state.desconto.valor = state.desconto.tipo === 'percent' ? parsePercentual(e.target.value) : parseDinheiro(e.target.value);
      updateTotals();
      if (step === 5) renderPreview();
    });
    $('#descValor').addEventListener('focusout', (e) => {
      e.target.value = state.desconto.tipo === 'percent'
        ? String(state.desconto.valor || 0).replace('.', ',')
        : fmtMoedaInput(state.desconto.valor);
    });

    $('#acrescimo').addEventListener('input', (e) => {
      state.acrescimo = parseDinheiro(e.target.value);
      updateTotals();
      if (step === 5) renderPreview();
    });
    $('#acrescimo').addEventListener('focusout', (e) => {
      e.target.value = fmtMoedaInput(state.acrescimo || 0);
    });

    $('#observacoes').addEventListener('input', (e) => {
      state.observacoes = e.target.value;
      if (step === 5) renderPreview();
    });

    $$('#wizard input, #wizard select, #wizard textarea').forEach((el) => {
      el.addEventListener('input', () => {
        el.classList.remove('invalid');
        const err = $('[data-error-for="' + el.id + '"]');
        if (err) err.classList.remove('show');
        agendarRascunho();
      });
    });
  }

  function renderStep(n) {
    step = n;
    $$('#wizard .step').forEach((sec) => { sec.hidden = Number(sec.dataset.step) !== n; });
    $$('#stepper li').forEach((li) => {
      const s = Number(li.dataset.step);
      li.classList.toggle('active', s === n);
      li.classList.toggle('done', s < n);
    });
    $('#stepInfo').textContent = 'Etapa ' + n + ' de 5';
    $('#btnAnterior').disabled = n === 1 || n === 5;
    $('#btnProximo').hidden = n === 5;
    $('#btnProximo').textContent = n === 4 ? 'Revisar orçamento' : 'Continuar';
    const mostraResumo = n >= 3;
    $('#summaryCard').hidden = !mostraResumo;
    $('.app-layout').classList.toggle('with-summary', mostraResumo);
    if (n === 5) renderPreview();
    updateTotals();
    agendarRascunho();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- validação ---------- */
  function marcar(id, msg) {
    const el = document.getElementById(id);
    if (el) el.classList.add('invalid');
    const err = document.querySelector('[data-error-for="' + id + '"]');
    if (err) { err.textContent = msg; err.classList.add('show'); }
  }

  function limparErros() {
    $$('#wizard .invalid').forEach((el) => el.classList.remove('invalid'));
    $$('#wizard .error').forEach((el) => el.classList.remove('show'));
  }

  function emailValido(valor) {
    return !valor || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim());
  }

  function dataValida(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return false;
    const d = new Date(iso + 'T00:00:00Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
  }

  // Uma única rotina valida o formulário inteiro antes de avançar, gerar ou compartilhar.
  function validarFormularioCompleto() {
    limparErros();
    const semCliente = clienteAnonimo();
    const checks = [
      ['empNome', !!state.empresa.nome.trim(), 'Informe o nome da empresa.'],
      ['empTelefone', !!state.empresa.telefone.trim(), 'Informe o telefone ou WhatsApp.'],
      ['empEmail', emailValido(state.empresa.email), 'Informe um e-mail válido para a empresa.'],
      ['cliNome', semCliente || !!state.cliente.nome.trim(), 'Informe o nome do cliente.'],
      ['cliEmail', semCliente || emailValido(state.cliente.email), 'Informe um e-mail válido para o cliente.'],
      ['orcEmissao', dataValida(state.orcamento.emissao), 'Informe uma data de emissão válida.'],
      ['orcValidade', dataValida(state.orcamento.validade), 'Informe uma data de validade válida.'],
      ['orcTitulo', !!state.orcamento.titulo.trim(), 'Informe um título para o orçamento.']
    ];
    if (state.empresa.nome.length > 160) checks[0][1] = false;
    if (!semCliente && state.cliente.nome.length > 160) checks[3][1] = false;
    if (state.orcamento.titulo.length > 240) { checks[7][1] = false; checks[7][2] = 'O título do orçamento deve ter no máximo 240 caracteres.'; }
    if (state.empresa.email.length > 254) checks[2][1] = false;
    if (!semCliente && state.cliente.email.length > 254) checks[4][1] = false;
    if (!numeroValido(state.orcamento.numero)) checks.push(['orcNumero', false, 'Informe um número válido, com até 16 caracteres.']);
    const limites = [
      ['empFantasia', state.empresa.fantasia, 160], ['empDoc', state.empresa.doc, 40], ['empTelefone', state.empresa.telefone, 40],
      ['empEndereco', state.empresa.endereco, 400], ['empCidade', state.empresa.cidade, 120], ['cliDoc', state.cliente.doc, 40],
      ['cliTelefone', state.cliente.telefone, 40], ['cliEndereco', state.cliente.endereco, 400], ['orcPagamento', state.orcamento.pagamento, 1000]
    ];
    limites.forEach(([id, value, max]) => {
      if (semCliente && id.indexOf('cli') === 0) return;
      if (String(value || '').length > max) { marcar(id, 'Este campo excede o limite de ' + max + ' caracteres.'); checks.push([id, false, '']); }
    });
    if (dataValida(state.orcamento.emissao) && dataValida(state.orcamento.validade) && state.orcamento.validade < state.orcamento.emissao) {
      checks[6][1] = false; checks[6][2] = 'A validade não pode ser anterior à emissão.';
    }
    if (state.orcamento.prazoUnidade !== 'indefinido' && state.orcamento.prazoQtd !== '' &&
      (!Number.isFinite(Number(state.orcamento.prazoQtd)) || Number(state.orcamento.prazoQtd) <= 0 || !Number.isInteger(Number(state.orcamento.prazoQtd)))) {
      checks.push(['orcPrazoQtd', false, 'Informe um prazo inteiro maior que zero.']);
    }
    checks.forEach(([id, ok, msg]) => { if (!ok) marcar(id, msg); });

    let itemInvalido = false;
    state.itens.forEach((it, i) => {
      const desc = String(it.descricao || '').trim();
      const qtd = Number(it.qtd);
      const unit = parseDinheiro(it.valor);
      const descricaoEl = $('#itensList [data-field="descricao"][data-idx="' + i + '"]');
      const qtdEl = $('#itensList [data-field="qtd"][data-idx="' + i + '"]');
      const valorEl = $('#itensList [data-field="valor"][data-idx="' + i + '"]');
      if (!desc) { if (descricaoEl) descricaoEl.classList.add('invalid'); itemInvalido = true; }
      if (!Number.isFinite(qtd) || qtd <= 0 || qtd > 100000 || String(qtd).split('.')[1]?.length > 3) { if (qtdEl) qtdEl.classList.add('invalid'); itemInvalido = true; }
      if (unit === null) { if (valorEl) valorEl.classList.add('invalid'); itemInvalido = true; }
      if (unit !== null && Number.isFinite(qtd) && !Number.isSafeInteger(Math.round(qtd * centavos(unit)))) { if (valorEl) valorEl.classList.add('invalid'); itemInvalido = true; }
      if (desc.length > 5000) { if (descricaoEl) descricaoEl.classList.add('invalid'); itemInvalido = true; }
    });
    if (!state.itens.length) itemInvalido = true;
    const descontoEl = $('#descValor');
    const acrescimoEl = $('#acrescimo');
    const desconto = state.desconto.tipo === 'percent' ? parsePercentual(descontoEl.value) : parseDinheiro(descontoEl.value);
    const acrescimo = parseDinheiro(acrescimoEl.value);
    const calculoAtual = calcular();
    const subtotal = calculoAtual.subtotal;
    if (!Number.isFinite(subtotal) || subtotal > MAX_ORCAMENTO || !Number.isSafeInteger(Math.round(subtotal * 100))) itemInvalido = true;
    if (desconto === null || desconto < 0 || (state.desconto.tipo === 'percent' && desconto > 100) ||
      (state.desconto.tipo === 'valor' && desconto > subtotal)) descontoEl.classList.add('invalid');
    if (acrescimo === null || !Number.isFinite(calculoAtual.total) || calculoAtual.total > MAX_ORCAMENTO || !Number.isSafeInteger(Math.round(calculoAtual.total * 100))) acrescimoEl.classList.add('invalid');
    const valido = checks.every((c) => c[1]) && !itemInvalido && !descontoEl.classList.contains('invalid') && !acrescimoEl.classList.contains('invalid');
    if (!valido) {
      const alvo = etapaDoPrimeiroInvalido();
      if (alvo && alvo !== step) renderStep(alvo);
      const first = $('#wizard .step:not([hidden]) .invalid') || $('#wizard .invalid');
      if (first) first.focus();
      toast('Revise os campos destacados antes de continuar.', true);
    }
    return valido;
  }

  /* Etapa da primeira mensagem de erro exibida, na ordem do formulário. */
  function etapaDoPrimeiroInvalido() {
    const secoes = $$('#wizard .step');
    for (let i = 0; i < secoes.length; i++) {
      if (secoes[i].querySelector('.invalid')) return Number(secoes[i].dataset.step);
    }
    return 0;
  }

  function validarEtapa(n) {
    if (n === 4) return validarFormularioCompleto();
    let ok = true;
    if (n === 1) {
      if (!state.empresa.nome.trim()) { marcar('empNome', 'Informe o nome da empresa.'); ok = false; }
      if (!state.empresa.telefone.trim()) { marcar('empTelefone', 'Informe o telefone ou WhatsApp.'); ok = false; }
      if (!emailValido(state.empresa.email)) { marcar('empEmail', 'Informe um e-mail válido para a empresa.'); ok = false; }
    }
    if (n === 2) {
      if (clienteAnonimo()) return true;
      if (!state.cliente.nome.trim()) { marcar('cliNome', 'Informe o nome do cliente.'); ok = false; }
      if (!emailValido(state.cliente.email)) { marcar('cliEmail', 'Informe um e-mail válido para o cliente.'); ok = false; }
    }
    if (n === 3) {
      if (!numeroValido(state.orcamento.numero)) { marcar('orcNumero', 'Informe um número válido, com até 16 caracteres.'); ok = false; }
      if (!dataValida(state.orcamento.emissao)) { marcar('orcEmissao', 'Informe uma data de emissão válida.'); ok = false; }
      if (!dataValida(state.orcamento.validade)) { marcar('orcValidade', 'Informe uma data de validade válida.'); ok = false; }
      if (state.orcamento.emissao && state.orcamento.validade && state.orcamento.validade < state.orcamento.emissao) {
        marcar('orcValidade', 'A validade deve ser depois da emissão.'); ok = false;
      }
      if (!state.orcamento.titulo.trim()) { marcar('orcTitulo', 'Informe um título para o orçamento.'); ok = false; }
      else if (state.orcamento.titulo.length > 240) { marcar('orcTitulo', 'O título do orçamento deve ter no máximo 240 caracteres.'); ok = false; }
      if (state.orcamento.prazoUnidade !== 'indefinido' && state.orcamento.prazoQtd !== '' &&
        (!Number.isInteger(Number(state.orcamento.prazoQtd)) || Number(state.orcamento.prazoQtd) <= 0)) { marcar('orcPrazoQtd', 'Informe um prazo inteiro maior que zero.'); ok = false; }
    }
    return ok;
  }

  function validarAte(n) {
    limparErros();
    for (let s = 1; s < n; s++) {
      if (!validarEtapa(s)) {
        // Mantém a etapa do primeiro campo inválido, mesmo quando o erro vem de outra etapa.
        const alvo = etapaDoPrimeiroInvalido() || s;
        if (alvo !== step) renderStep(alvo);
        const first = $('#wizard .step:not([hidden]) .invalid') || $('#wizard .invalid');
        if (first) first.focus();
        return false;
      }
    }
    return true;
  }

  /* ---------- logo e símbolos ---------- */
  function hexRGB(cor) {
    return '#' + cor.map((n) => Math.max(0, Math.min(255, Number(n) || 0)).toString(16).padStart(2, '0')).join('');
  }

  function simboloSVG(id) {
    const item = SIMBOLOS.filter((s) => s.id === id)[0];
    if (!item) return '';
    const tema = TEMAS[state.config.tema] || TEMAS.institucional;
    return item.svg.replace(/__P__/g, hexRGB(tema.primary)).replace(/__A__/g, hexRGB(tema.accent));
  }

  function simboloDataUrl(id) {
    const svg = simboloSVG(id);
    return svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) : '';
  }

  /* Modo efetivo. Sem escolha salva, o logotipo próprio continua valendo. */
  function modoLogo() {
    const salvo = state.empresa.logoModo;
    if (salvo === 'nenhum') return 'nenhum';
    if (salvo === 'simbolo') return SIMBOLO_IDS.indexOf(state.empresa.simbolo) >= 0 ? 'simbolo' : 'nenhum';
    return state.empresa.logo ? 'proprio' : 'nenhum';
  }

  /* Imagem que ocupa o espaço do logotipo no cabeçalho: própria ou símbolo. */
  function logoAtual() {
    const modo = modoLogo();
    if (modo === 'simbolo') return simboloDataUrl(state.empresa.simbolo);
    if (modo === 'proprio') return state.empresa.logo;
    return '';
  }

  function renderLogo() {
    const box = $('#logoPreview');
    const remover = $('#btnRemoverLogo');
    if (box) {
      if (state.empresa.logo) {
        box.innerHTML = '<img src="' + state.empresa.logo + '" alt="Logotipo da empresa">';
        if (remover) remover.hidden = false;
      } else {
        box.innerHTML = '<span>Sem logotipo</span>';
        if (remover) remover.hidden = true;
      }
    }
    const modo = state.empresa.logoModo || 'proprio';
    $$('input[name="logoModo"]').forEach((r) => {
      r.checked = r.value === modo;
      const card = r.closest('.opt-card');
      if (card) card.classList.toggle('selected', r.checked);
    });
    const painelProprio = $('#painelLogoProprio');
    const painelSimbolos = $('#painelSimbolos');
    if (painelProprio) painelProprio.hidden = modo === 'simbolo' || modo === 'nenhum';
    if (painelSimbolos) painelSimbolos.hidden = modo !== 'simbolo';
    renderSimbolos();
  }

  function renderSimbolos() {
    const grid = $('#simboloGrid');
    if (!grid) return;
    grid.innerHTML = SIMBOLOS.map((s) =>
      '<button type="button" class="simbolo-card" data-simbolo="' + s.id + '" aria-pressed="' +
        (modoLogo() === 'simbolo' && state.empresa.simbolo === s.id ? 'true' : 'false') + '">' +
        '<span class="simbolo-thumb"><img src="' + simboloDataUrl(s.id) + '" alt="Símbolo ' + esc(s.nome) + '"></span>' +
        '<span class="simbolo-nome">' + esc(s.nome) + '</span>' +
        '<span class="simbolo-cat">' + esc(s.categoria) + '</span>' +
      '</button>'
    ).join('');
  }

  function normalizarLogoPersistido() {
    const src = state.empresa.logo;
    if (!/^data:image\/(?:jpeg|webp);base64,/i.test(src) && !/^data:image\/svg\+xml;charset=utf-8,/i.test(src)) return;
    const preparado = /^data:image\/svg\+xml/i.test(src)
      ? URL.createObjectURL(new Blob([limparSVG(decodeURIComponent(src.split(',').slice(1).join(',')))], { type: 'image/svg+xml' }))
      : src;
    rasterLogo(preparado).then((resultado) => {
      if (preparado !== src) URL.revokeObjectURL(preparado);
      state.empresa.logo = resultado ? resultado.data : '';
      salvarEmpresa(); renderLogo();
    });
  }

  /* Propriedades gráficas que podem vir de estilos internos do SVG. */
  const SVG_ATRIBUTOS = [
    'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap',
    'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'color',
    'stop-color', 'stop-opacity', 'font-family', 'font-size', 'font-weight'
  ];

  function valorSVGSeguro(valor) {
    return !/url\s*\(|expression|javascript:|@import|behavior:|\\/i.test(valor);
  }

  function aplicarEstiloSVG(el, declaracoes) {
    String(declaracoes || '').split(';').forEach((par) => {
      const i = par.indexOf(':');
      if (i < 0) return;
      const prop = par.slice(0, i).trim().toLowerCase();
      const valor = par.slice(i + 1).trim();
      if (!valor || SVG_ATRIBUTOS.indexOf(prop) < 0 || !valorSVGSeguro(valor)) return;
      if (!el.hasAttribute(prop)) el.setAttribute(prop, valor);
    });
  }

  /* Converte folhas de estilo internas e atributos style em atributos gráficos permitidos. */
  function aplicarFolhasSVG(root, css) {
    String(css || '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/@[\w-]+[^;{]*(?:;|\{[^}]*\})/g, '')
      .replace(/([^{}]+)\{([^{}]*)\}/g, (bloco, seletor, declaracoes) => {
      const sel = String(seletor).trim();
      if (!sel || /[@:{]/.test(sel) || !valorSVGSeguro(declaracoes)) return '';
      try {
        if (root.matches(sel)) aplicarEstiloSVG(root, declaracoes);
        root.querySelectorAll(sel).forEach((el) => aplicarEstiloSVG(el, declaracoes));
      } catch (e) { /* seletor não suportado: ignora a regra */ }
      return '';
    });
  }

  function limparSVG(xml) {
    const parsed = new DOMParser().parseFromString(xml, 'image/svg+xml');
    const root = parsed.documentElement;
    if (root.nodeName.toLowerCase() !== 'svg' || parsed.querySelector('parsererror')) throw new Error('O SVG está malformado.');
    const folhas = [];
    parsed.querySelectorAll('style').forEach((el) => { folhas.push(el.textContent || ''); el.remove(); });
    parsed.querySelectorAll('script,foreignObject,iframe,object,embed,link,meta').forEach((el) => el.remove());
    folhas.forEach((css) => aplicarFolhasSVG(root, css));
    [root, ...root.querySelectorAll('*')].forEach((el) => {
      if (el.hasAttribute('style')) {
        const estilo = el.getAttribute('style');
        el.removeAttribute('style');
        aplicarEstiloSVG(el, estilo);
      }
      Array.from(el.attributes).forEach((attr) => {
        if (/^on/i.test(attr.name) || /^(?:href|xlink:href|src)$/i.test(attr.name) || /url\s*\(|https?:|data:/i.test(attr.value)) el.removeAttribute(attr.name);
      });
    });
    return new XMLSerializer().serializeToString(root);
  }

  async function lerLogo(file) {
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) { toast('A imagem deve ter no máximo 2,5 MB.', true); return; }
    let objectUrl = '';
    try {
      let blob = file;
      const bytes = new Uint8Array(await file.arrayBuffer());
      const png = bytes.length > 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
      const jpeg = bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      const webp = bytes.length > 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
      const head = new TextDecoder().decode(bytes.slice(0, 1024));
      const svgCandidate = /<svg\b/i.test(head);
      if (svgCandidate) {
        blob = new Blob([limparSVG(new TextDecoder().decode(bytes))], { type: 'image/svg+xml' });
      } else if (!png && !jpeg && !webp) throw new Error('Formato não reconhecido. Use PNG, JPG, WebP ou SVG válido.');
      objectUrl = URL.createObjectURL(blob);
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = () => reject(new Error('Não foi possível decodificar a imagem.')); img.src = objectUrl; });
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h || w > 4096 || h > 4096 || w * h > 16000000) throw new Error('A imagem deve ter até 4096 × 4096 px e 16 megapixels.');
      const scale = Math.min(1, 512 / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * scale)); canvas.height = Math.max(1, Math.round(h * scale));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl); objectUrl = '';
      state.empresa.logo = canvas.toDataURL('image/png');
      renderLogo();
      salvarEmpresa();
      if (step === 5) renderPreview();
      toast('Logotipo validado e convertido para PNG.');
    } catch (e) { if (objectUrl) URL.revokeObjectURL(objectUrl); toast(e.message || 'Não foi possível validar o logotipo.', true); }
  }

  /* ---------- itens ---------- */
  function novoItem() {
    return { descricao: '', qtd: 1, unidade: 'm²', valor: 0 };
  }

  function renderItens() {
    const list = $('#itensList');
    list.innerHTML = state.itens.map((it, i) => {
      const total = parseNum(it.qtd) * parseNum(it.valor);
      const unidades = UNIDADES.map((u) => '<option value="' + u + '"' + (u === it.unidade ? ' selected' : '') + '>' + u + '</option>').join('');
      return '' +
        '<div class="item" data-idx="' + i + '">' +
          '<div class="item-head">' +
            '<span class="item-index">Serviço ' + (i + 1) + '</span>' +
            '<div class="item-btns">' +
              '<button type="button" class="icon-btn" data-acao="subir" title="Mover para cima" aria-label="Mover serviço ' + (i + 1) + ' para cima"' + (i === 0 ? ' disabled' : '') + '>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>' +
              '</button>' +
              '<button type="button" class="icon-btn" data-acao="descer" title="Mover para baixo" aria-label="Mover serviço ' + (i + 1) + ' para baixo"' + (i === state.itens.length - 1 ? ' disabled' : '') + '>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>' +
              '</button>' +
              '<button type="button" class="icon-btn danger" data-acao="excluir" title="Excluir serviço" aria-label="Excluir serviço ' + (i + 1) + '">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="item-desc">' +
            '<label for="itemDescricao' + i + '">Descrição do serviço</label>' +
            '<textarea id="itemDescricao' + i + '" data-idx="' + i + '" data-field="descricao" rows="2" placeholder="Descreva o serviço. Ex.: Alvenaria de bloco cerâmico com argamassa, inclui material e mão de obra.">' + esc(it.descricao) + '</textarea>' +
          '</div>' +
          '<div class="item-fields">' +
            '<div class="item-field"><label for="itemQtd' + i + '">Quantidade</label><input id="itemQtd' + i + '" type="text" inputmode="decimal" data-idx="' + i + '" data-field="qtd" value="' + esc(fmtQtd(it.qtd)) + '"></div>' +
            '<div class="item-field"><label>Unidade</label><select data-idx="' + i + '" data-field="unidade">' + unidades + '</select></div>' +
            '<div class="item-field"><label for="itemValor' + i + '">Valor unitário (R$)</label><input id="itemValor' + i + '" type="text" inputmode="decimal" data-idx="' + i + '" data-field="valor" value="' + esc(fmtMoedaInput(it.valor)) + '"></div>' +
            '<div class="item-field total-field"><label>Valor total</label><div class="item-total"><strong data-total="' + i + '">' + brl(total) + '</strong></div></div>' +
          '</div>' +
        '</div>';
    }).join('');
    updateTotals();
  }

  function ligarItens() {
    const list = $('#itensList');

    list.addEventListener('input', (e) => {
      const el = e.target;
      const idx = Number(el.dataset.idx);
      const field = el.dataset.field;
      if (!field || Number.isNaN(idx) || !state.itens[idx]) return;
      if (field === 'descricao') state.itens[idx].descricao = el.value;
      if (field === 'qtd') state.itens[idx].qtd = parseNum(el.value);
      if (field === 'valor') state.itens[idx].valor = parseDinheiro(el.value);
      if (field === 'unidade') state.itens[idx].unidade = el.value;
      const totalEl = list.querySelector('[data-total="' + idx + '"]');
      if (totalEl) totalEl.textContent = brl(parseNum(state.itens[idx].qtd) * parseNum(state.itens[idx].valor));
      el.classList.remove('invalid');
      updateTotals();
      agendarRascunho();
    });

    list.addEventListener('focusout', (e) => {
      const el = e.target;
      if (el.dataset.field === 'qtd') el.value = fmtQtd(parseNum(el.value));
      if (el.dataset.field === 'valor' && parseDinheiro(el.value) !== null) el.value = fmtMoedaInput(parseDinheiro(el.value));
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-acao]');
      if (!btn) return;
      const itemEl = btn.closest('.item');
      const idx = Number(itemEl.dataset.idx);
      const acao = btn.dataset.acao;
      if (acao === 'excluir') {
        state.itens.splice(idx, 1);
        if (!state.itens.length) state.itens.push(novoItem());
        renderItens();
        agendarRascunho();
      }
      if (acao === 'subir' && idx > 0) {
        const tmp = state.itens[idx - 1];
        state.itens[idx - 1] = state.itens[idx];
        state.itens[idx] = tmp;
        renderItens();
        agendarRascunho();
      }
      if (acao === 'descer' && idx < state.itens.length - 1) {
        const tmp = state.itens[idx + 1];
        state.itens[idx + 1] = state.itens[idx];
        state.itens[idx] = tmp;
        renderItens();
        agendarRascunho();
      }
    });

    $('#btnAddItem').addEventListener('click', () => {
      state.itens.push(novoItem());
      renderItens();
      agendarRascunho();
      const items = $$('#itensList .item');
      const last = items[items.length - 1];
      if (last) {
        const ta = last.querySelector('textarea');
        if (ta) ta.focus();
        last.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- totais / resumo ---------- */
  function updateTotals() {
    const c = calcular();
    $('#sumItens').textContent = String(state.itens.length);
    $('#sumSubtotal').textContent = brl(c.subtotal);
    $('#sumDesconto').textContent = '− ' + brl(c.desconto);
    $('#sumAcrescimo').textContent = brl(c.acrescimo);
    $('#sumTotal').textContent = brl(c.total);
    const prazo = textoPrazo();
    $('#sumPrazo').textContent = prazo ? (prazo === 'A definir' ? 'Prazo de execução: A definir' : 'Prazo estimado: ' + prazo) : '';
  }

  /* ---------- prévia ---------- */
  function renderPreview() {
    const c = calcular();
    const emp = state.empresa;
    const cli = state.cliente;
    const orc = state.orcamento;
    const sheet = $('#previewSheet');
    const tema = TEMAS[state.config.tema] ? state.config.tema : 'institucional';
    sheet.classList.remove('theme-institucional', 'theme-executivo', 'theme-moderno');
    sheet.classList.add('theme-' + tema);
    const logoGrande = state.config.logoSize === 'grande';
    const logoUrl = logoAtual();
    const logoClasse = 'sh-logo' + (logoGrande ? ' large' : '') + (modoLogo() === 'simbolo' ? ' symbol' : '');
    const logoBloco = logoUrl
      ? '<div class="' + logoClasse + '"><img src="' + logoUrl + '" alt="' + (modoLogo() === 'simbolo' ? 'Símbolo FACORA' : 'Logotipo') + '"></div>'
      : (state.empresa.logoModo === 'nenhum'
        ? ''
        : '<div class="' + logoClasse + '"><span>' + esc((nomeEmpresa() || 'Sua empresa').slice(0, 2).toUpperCase()) + '</span></div>');

    const linhasEmp = [
      emp.doc ? 'CNPJ/CPF: ' + esc(emp.doc) : '',
      [emp.telefone ? esc(emp.telefone) : '', emp.email ? esc(emp.email) : ''].filter(Boolean).join(' · '),
      emp.endereco ? esc(emp.endereco) : '',
      emp.cidade ? esc(emp.cidade) : ''
    ].filter(Boolean);

    const itensHtml = state.itens.map((it, i) => (
      '<tr>' +
        '<td class="ctr">' + (i + 1) + '</td>' +
        '<td>' + (esc(it.descricao) || '<span class="sh-empty">Descrição do serviço</span>') + '</td>' +
        '<td class="num">' + fmtQtd(it.qtd) + '</td>' +
        '<td class="ctr">' + esc(it.unidade) + '</td>' +
        '<td class="num">' + brl(it.valor) + '</td>' +
        '<td class="num">' + brl(parseNum(it.qtd) * parseNum(it.valor)) + '</td>' +
      '</tr>'
    )).join('');

    const condicoes = [];
    const prazo = textoPrazo();
    if (prazo) {
      condicoes.push('<p><strong>' + (prazo === 'A definir' ? 'Prazo de execução:' : 'Prazo estimado de execução:') + '</strong> ' + esc(prazo) + '</p>');
    }
    if (orc.pagamento) condicoes.push('<p><strong>Condições de pagamento:</strong> ' + esc(orc.pagamento) + '</p>');
    condicoes.push('<p><strong>Validade da proposta:</strong> ' + dataBR(orc.validade) + '</p>');

    sheet.innerHTML = '' +
      '<div class="sh-topline"></div>' +
      '<div class="sh-head">' +
        logoBloco +
        '<div class="sh-company">' +
          '<strong>' + esc(nomeEmpresa()) + '</strong>' +
          linhasEmp.map((l) => '<span>' + l + '</span>').join('') +
        '</div>' +
        '<div class="sh-id"><span>ORÇAMENTO</span><strong>' + esc(orc.numero) + '</strong></div>' +
      '</div>' +
      '<div class="sh-titlebar">' +
        '<div><h3>ORÇAMENTO DE SERVIÇOS</h3><p>' + (esc(orc.titulo) || 'Descreva o serviço no título') + '</p></div>' +
        '<div class="sh-dates"><span>Emissão: ' + dataBR(orc.emissao) + '</span><br><span>Validade: ' + dataBR(orc.validade) + '</span></div>' +
      '</div>' +
      '<div class="sh-client">' +
        '<em>DADOS DO CLIENTE</em>' +
        (clienteAnonimo()
          ? '<strong>CLIENTE NÃO IDENTIFICADO</strong>'
          : '<strong>' + (esc(cli.nome) || 'Nome do cliente') + '</strong>' +
            '<p>' + [cli.doc ? 'CPF/CNPJ: ' + esc(cli.doc) : '', cli.telefone ? esc(cli.telefone) : '', cli.email ? esc(cli.email) : ''].filter(Boolean).join(' · ') + '</p>' +
            '<p>Local da execução: ' + (esc(cli.endereco) || '—') + '</p>') +
      '</div>' +
      '<div class="sh-section-title">Descrição dos serviços</div>' +
      '<table class="sh-table">' +
        '<thead><tr><th>Item</th><th>Descrição</th><th style="text-align:right">Qtd.</th><th style="text-align:center">Un.</th><th style="text-align:right">Valor unit.</th><th style="text-align:right">Valor total</th></tr></thead>' +
        '<tbody>' + (itensHtml || '<tr><td colspan="6" class="sh-empty">Nenhum serviço adicionado.</td></tr>') + '</tbody>' +
      '</table>' +
      '<div class="sh-summary"><div class="sh-summary-box">' +
        '<div class="sh-summary-row"><span>Subtotal</span><strong>' + brl(c.subtotal) + '</strong></div>' +
        '<div class="sh-summary-row"><span>' + rotuloDesconto() + '</span><strong>− ' + brl(c.desconto) + '</strong></div>' +
        '<div class="sh-summary-row"><span>Acréscimos</span><strong>' + brl(c.acrescimo) + '</strong></div>' +
        '<div class="sh-total"><span>VALOR TOTAL</span><strong>' + brl(c.total) + '</strong></div>' +
      '</div></div>' +
      '<div class="sh-section-title">Condições comerciais</div>' +
      '<div class="sh-text">' + condicoes.join('') + '</div>' +
      (state.observacoes.trim() ? '<div class="sh-section-title">Observações</div><div class="sh-text">' + esc(state.observacoes) + '</div>' : '') +
      '<div class="sh-sign">' +
        '<div><span>CONTRATANTE</span><strong>' + (clienteAnonimo() ? '—' : (esc(cli.nome) || 'Nome do cliente')) + '</strong></div>' +
        '<div><span>CONTRATADA</span><strong>' + esc(nomeEmpresa()) + '</strong></div>' +
      '</div>' +
      '<div class="sh-foot"><span>' + esc(nomeEmpresa()) + (emp.telefone ? ' · ' + esc(emp.telefone) : '') + (emp.email ? ' · ' + esc(emp.email) : '') + '</span><span>Prévia do documento</span></div>';
  }

  /* ============================================================
     PDF
     ============================================================ */
  function rasterLogo(src) {
    return new Promise((resolve) => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            if (!w || !h) { resolve(null); return; }
            const max = 512;
            const scale = Math.min(1, max / Math.max(w, h));
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(w * scale));
            c.height = Math.max(1, Math.round(h * scale));
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, c.width, c.height);
            resolve({ data: c.toDataURL('image/png'), w: c.width, h: c.height });
          } catch (err) { resolve(null); }
        };
        img.onerror = () => resolve(null);
        img.src = src;
      } catch (err) { resolve(null); }
    });
  }

  function limparTexto(s) {
    return String(s || '')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u00a0/g, ' ');
  }

  async function gerarDocumento() {
    if (typeof window.jspdf === 'undefined') {
      throw new Error('Biblioteca de PDF não carregada.');
    }
    sincronizarSequenciaManual();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    const W = 210, H = 297, M = 14, CW = W - M * 2;
    const T = TEMAS[state.config.tema] || TEMAS.institucional;
    const NAVY = T.primary, GREEN = T.accent, INK = [43, 53, 66], MUTED = [107, 122, 141];
    const LIGHT = T.light, LINE = T.line, SECONDARY = T.secondary;

    const emp = state.empresa;
    const cli = state.cliente;
    const orc = state.orcamento;
    const calc = calcular();
    const empresaNome = limparTexto(nomeEmpresa());
    const logoFonte = logoAtual();
    const logo = logoFonte ? await rasterLogo(logoFonte) : null;

    /* --- cabeçalho --- */
    doc.setFillColor.apply(doc, NAVY);
    doc.rect(0, 0, W, 4, 'F');
    doc.setFillColor.apply(doc, GREEN);
    doc.rect(W * 0.72, 0, W * 0.28, 4, 'F');

    let y = 13;
    const textX0 = M;
    let textX = textX0;
    let logoBottom = y;

    const logoGrande = state.config.logoSize === 'grande';
    if (logo) {
      const boxW = logoGrande ? 40.5 : 30;
      const boxH = logoGrande ? 24.3 : 18;
      const r = Math.min(boxW / logo.w, boxH / logo.h);
      const w = logo.w * r;
      const h = logo.h * r;
      doc.addImage(logo.data, 'PNG', M, y + (boxH - h) / 2, w, h, undefined, 'FAST');
      textX = M + boxW + 6;
      logoBottom = y + boxH;
    }

    doc.setTextColor.apply(doc, NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    const empresaNomeLinhas = doc.splitTextToSize(empresaNome, W - M - textX - 30);
    doc.text(empresaNomeLinhas, textX, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor.apply(doc, MUTED);
    let ly = y + 5 + empresaNomeLinhas.length * 5.2;
    const linhasEmp = [];
    if (emp.doc) linhasEmp.push('CNPJ/CPF: ' + limparTexto(emp.doc));
    if (emp.telefone || emp.email) linhasEmp.push([limparTexto(emp.telefone), limparTexto(emp.email)].filter(Boolean).join('  ·  '));
    if (emp.endereco) linhasEmp.push(limparTexto(emp.endereco));
    if (emp.cidade) linhasEmp.push(limparTexto(emp.cidade));
    linhasEmp.slice(0, 4).forEach((l) => {
      const wrapped = doc.splitTextToSize(l, W - M - textX - 30);
      doc.text(wrapped, textX, ly);
      ly += wrapped.length * 4.2;
    });

    doc.setTextColor.apply(doc, GREEN);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text('ORÇAMENTO', W - M, y + 4, { align: 'right' });
    doc.setTextColor.apply(doc, NAVY);
    doc.setFontSize(13);
    doc.text(limparTexto(orc.numero), W - M, y + 10.5, { align: 'right' });

    y = Math.max(logoBottom, ly) + 5;

    /* --- faixa de identificação --- */
    const titulo = doc.splitTextToSize(limparTexto(orc.titulo) || '-', CW - 63);
    const faixaH = Math.max(17, 10 + titulo.length * 4.2);
    doc.setFillColor.apply(doc, LIGHT);
    doc.setDrawColor.apply(doc, LINE);
    doc.setLineWidth(0.2);
    doc.roundedRect(M, y, CW, faixaH, 1.6, 1.6, 'FD');
    doc.setTextColor.apply(doc, NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('ORÇAMENTO DE SERVIÇOS', M + 4, y + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor.apply(doc, MUTED);
    doc.text(titulo, M + 4, y + 12);

    doc.setFontSize(8);
    doc.setTextColor.apply(doc, MUTED);
    doc.text('Emissão: ' + dataBR(orc.emissao), W - M - 4, y + 6, { align: 'right' });
    doc.text('Validade: ' + dataBR(orc.validade), W - M - 4, y + 10.6, { align: 'right' });
    doc.text('Nº ' + limparTexto(orc.numero), W - M - 4, y + 15.2, { align: 'right' });
    y += faixaH + 6;

    /* --- cliente --- */
    const semCliente = clienteAnonimo();
    const linhasCli = [];
    const docCli = semCliente ? '' : [cli.doc ? 'CPF/CNPJ: ' + limparTexto(cli.doc) : '', limparTexto(cli.telefone), limparTexto(cli.email)].filter(Boolean).join('  ·  ');
    if (docCli) linhasCli.push.apply(linhasCli, doc.splitTextToSize(docCli, CW - 10));
    const clienteNomeLinhas = doc.splitTextToSize(semCliente ? 'CLIENTE NÃO IDENTIFICADO' : (limparTexto(cli.nome) || '-'), CW - 10);
    const local = 'Local da execução: ' + (limparTexto(cli.endereco) || '-');
    const localLinhas = semCliente ? [] : doc.splitTextToSize(local, CW - 10);
    const boxH = 8 + clienteNomeLinhas.length * 4.2 + (linhasCli.length ? 4.4 + linhasCli.length * 4.2 : 0) + localLinhas.length * 4.2 + 2.4;

    doc.setFillColor(250, 252, 253);
    doc.setDrawColor.apply(doc, LINE);
    doc.roundedRect(M, y, CW, boxH, 1.4, 1.4, 'FD');
    doc.setFillColor.apply(doc, GREEN);
    doc.rect(M, y, 1.6, boxH, 'F');

    doc.setTextColor.apply(doc, GREEN);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.text('DADOS DO CLIENTE', M + 5, y + 4.6);
    doc.setTextColor.apply(doc, NAVY);
    doc.setFontSize(9.4);
    doc.text(clienteNomeLinhas, M + 5, y + 9.6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor.apply(doc, MUTED);
    let cy = y + 9.6 + clienteNomeLinhas.length * 4.2;
    if (linhasCli.length) { doc.text(linhasCli, M + 5, cy); cy += linhasCli.length * 4.2; }
    localLinhas.forEach((l) => { doc.text(l, M + 5, cy); cy += 4.2; });
    y += boxH + 9;

    const novaPagina = () => {
      doc.addPage();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor.apply(doc, NAVY);
      doc.text(empresaNome, M, 12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor.apply(doc, MUTED);
      doc.text('Orçamento nº ' + limparTexto(orc.numero), W - M, 12, { align: 'right' });
      doc.setDrawColor.apply(doc, LINE);
      doc.line(M, 15, W - M, 15);
      y = 26;
    };

    const garantir = (h) => { if (y + h > H - 24) novaPagina(); };

    /*
     * Cada serviço começa sempre com número, quantidade e valores.
     * Descrições maiores que uma página viram linhas de continuação identificadas,
     * em vez de fragmentos soltos no início da página seguinte.
     */
    const LARGURA_DESCRICAO = CW - (11 + 15 + 13 + 25 + 27) - 4.4;
    const LINHAS_POR_PAGINA = 55;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    const body = [];
    state.itens.forEach((it, i) => {
      const descricao = limparTexto(it.descricao) || '-';
      const linhas = doc.splitTextToSize(descricao, LARGURA_DESCRICAO).filter((l) => String(l).length);
      const partes = [];
      for (let p = 0; p < linhas.length; p += LINHAS_POR_PAGINA) {
        partes.push(linhas.slice(p, p + LINHAS_POR_PAGINA).join('\n'));
      }
      if (!partes.length) partes.push('-');
      partes.forEach((parte, idx) => {
        const inicio = idx === 0;
        body.push([
          String(i + 1),
          inicio ? parte : '(continuação) ' + parte,
          inicio ? fmtQtd(it.qtd) : '',
          inicio ? limparTexto(it.unidade) : '',
          inicio ? brl(it.valor) : '',
          inicio ? brl(parseNum(it.qtd) * parseNum(it.valor)) : ''
        ]);
      });
    });

    /* Se a primeira linha da tabela não cabe, começa a tabela na página seguinte. */
    const alturaPrimeiraLinha = body.slice(0, 3).reduce((maior, linha) =>
      Math.max(maior, String(linha[1]).split('\n').length * 3.45 + 6), 0);
    garantir(alturaPrimeiraLinha + 18);

    /* --- tabela de serviços --- */
    doc.setTextColor.apply(doc, NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.text('DESCRIÇÃO DOS SERVIÇOS', M, y);
    doc.setDrawColor.apply(doc, LINE);
    doc.setLineWidth(0.25);
    doc.line(M, y + 2, W - M, y + 2);
    y += 5;

    doc.autoTable({
      startY: y,
      margin: { left: M, right: M, top: 24, bottom: 22 },
      head: [['Item', 'Descrição', 'Qtd.', 'Un.', 'Valor unit.', 'Valor total']],
      body: body.length ? body : [['-', 'Nenhum serviço informado.', '-', '-', '-', '-']],
      theme: 'plain',
      rowPageBreak: 'avoid',
      styles: {
        font: 'helvetica', fontSize: 8.4, textColor: INK,
        cellPadding: { top: 2.4, right: 2.2, bottom: 2.4, left: 2.2 },
        lineColor: LINE, lineWidth: 0.1, valign: 'top', overflow: 'linebreak'
      },
      headStyles: {
        fillColor: SECONDARY, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.2,
        cellPadding: { top: 3, right: 2.2, bottom: 3, left: 2.2 }, lineWidth: 0
      },
      alternateRowStyles: { fillColor: LIGHT },
      columnStyles: {
        0: { cellWidth: 11, halign: 'center' },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 15, halign: 'right' },
        3: { cellWidth: 13, halign: 'center' },
        4: { cellWidth: 25, halign: 'right' },
        5: { cellWidth: 27, halign: 'right' }
      },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor.apply(doc, NAVY);
          doc.text(empresaNome, M, 12);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor.apply(doc, MUTED);
          doc.text('Orçamento nº ' + limparTexto(orc.numero), W - M, 12, { align: 'right' });
          doc.setDrawColor.apply(doc, LINE);
          doc.setLineWidth(0.25);
          doc.line(M, 15, W - M, 15);
        }
      }
    });

    y = doc.lastAutoTable.finalY + 8;

    /* --- resumo financeiro --- */
    garantir(44);
    const boxW = 84;
    const boxX = W - M - boxW;
    const startBoxY = y;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    let ry = y + 4;
    const linhaResumo = (label, valor) => {
      doc.setTextColor.apply(doc, MUTED);
      doc.text(label, boxX, ry);
      doc.setTextColor.apply(doc, INK);
      doc.setFont('helvetica', 'bold');
      doc.text(valor, W - M, ry, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      ry += 5.4;
    };
    linhaResumo('Subtotal', brl(calc.subtotal));
    linhaResumo(rotuloDesconto(), '- ' + brl(calc.desconto));
    linhaResumo('Acréscimos', brl(calc.acrescimo));

    const totalH = 10.5;
    doc.setFillColor.apply(doc, NAVY);
    doc.roundedRect(boxX, ry, boxW, totalH, 1.4, 1.4, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.text('VALOR TOTAL', boxX + 4, ry + 6.7);
    doc.setFontSize(10.6);
    doc.text(brl(calc.total), W - M - 4, ry + 6.9, { align: 'right' });

    y = startBoxY + (3 * 5.4) + totalH + 11;

    /* --- condições comerciais --- */
    garantir(30);
    doc.setTextColor.apply(doc, NAVY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.text('CONDIÇÕES COMERCIAIS', M, y);
    doc.setDrawColor.apply(doc, LINE);
    doc.line(M, y + 2, W - M, y + 2);
    y += 7;

    const condicoes = [];
    const prazo = textoPrazo();
    if (prazo) {
      condicoes.push([
        prazo === 'A definir' ? 'Prazo de execução:' : 'Prazo estimado de execução:',
        prazo
      ]);
    }
    if (orc.pagamento) condicoes.push(['Condições de pagamento:', limparTexto(orc.pagamento)]);
    condicoes.push(['Validade da proposta:', dataBR(orc.validade)]);

    /* Duas colunas: rótulos em negrito à esquerda, valores na mesma coluna à direita. */
    const FONTE_COND = 8.4;
    const ENTRELINHA = 4.3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(FONTE_COND);
    const larguraRotulo = condicoes.reduce((maior, par) => Math.max(maior, doc.getTextWidth(par[0])), 0);
    const colValor = M + larguraRotulo + 5;
    const larguraValor = W - M - colValor;

    condicoes.forEach((par) => {
      const linhas = doc.splitTextToSize(par[1], larguraValor).filter((l) => String(l).length);
      if (!linhas.length) linhas.push('');
      /* rótulo e primeira linha do valor nunca ficam separados */
      garantir(ENTRELINHA * 2);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(FONTE_COND);
      doc.setTextColor.apply(doc, NAVY);
      doc.text(par[0], M, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor.apply(doc, INK);
      linhas.forEach((linha, idx) => {
        if (idx > 0) garantir(ENTRELINHA * 2);
        doc.text(linha, colValor, y);
        y += ENTRELINHA;
      });
      y += 1.2;
    });

    /* --- observações --- */
    if (state.observacoes.trim()) {
      y += 4;
      garantir(24);
      doc.setTextColor.apply(doc, NAVY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.text('OBSERVAÇÕES', M, y);
      doc.setDrawColor.apply(doc, LINE);
      doc.line(M, y + 2, W - M, y + 2);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor.apply(doc, INK);
      const obs = doc.splitTextToSize(limparTexto(state.observacoes), CW - 2);
      obs.forEach((ln) => {
        garantir(6);
        doc.text(ln, M, y);
        y += 4.2;
      });
    }

    /* --- assinaturas: contratante e contratada, centralizadas em colunas iguais --- */
    const colW = (CW - 18) / 2;
    const assinaturas = [
      { x: M, rotulo: 'CONTRATANTE', nome: semCliente ? '-' : (limparTexto(cli.nome) || '-') },
      { x: M + CW - colW, rotulo: 'CONTRATADA', nome: empresaNome || '-' }
    ];
    const nomesAssinatura = assinaturas.map((a) => doc.splitTextToSize(a.nome, colW - 4));
    garantir(14 + Math.max.apply(null, nomesAssinatura.map((l) => l.length)) * 4.2);
    y += 12;
    assinaturas.forEach((a, idx) => {
      const centro = a.x + colW / 2;
      doc.setDrawColor(190, 202, 215);
      doc.setLineWidth(0.3);
      doc.line(a.x, y, a.x + colW, y);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor.apply(doc, GREEN);
      doc.text(a.rotulo, centro, y + 4.8, { align: 'center' });

      /* nome: reduz a fonte para caber na coluna e usa no máximo duas linhas */
      doc.setFont('helvetica', 'normal');
      doc.setTextColor.apply(doc, NAVY);
      let tamanho = 8.2;
      doc.setFontSize(tamanho);
      while (tamanho > 6 && doc.getTextWidth(a.nome) > colW - 4) {
        tamanho -= 0.4;
        doc.setFontSize(tamanho);
      }
      const linhas = nomesAssinatura[idx];
      doc.text(linhas, centro, y + 9.2, { align: 'center' });
    });

    /* --- rodapé em todas as páginas --- */
    const paginas = doc.internal.getNumberOfPages();
    for (let p = 1; p <= paginas; p++) {
      doc.setPage(p);
      doc.setDrawColor.apply(doc, LINE);
      doc.setLineWidth(0.25);
      doc.line(M, H - 15, W - M, H - 15);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor.apply(doc, MUTED);
      const foot = [empresaNome, limparTexto(emp.telefone), limparTexto(emp.email)].filter(Boolean).join('  ·  ');
      doc.text(doc.splitTextToSize(foot, CW - 42)[0], M, H - 10.5);
      doc.text('Página ' + p + ' de ' + paginas, W - M, H - 10.5, { align: 'right' });
    }

    const nomeArquivo = ('orcamento-' + limparTexto(orc.numero) + (!semCliente && cli.nome ? '-' + limparTexto(cli.nome) : ''))
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') + '.pdf';

    if (!state.registrado) {
      try {
        localStorage.setItem(LS_SEQ, String(state.seqAtual));
        state.registrado = true;
      } catch (e) { /* ignora */ }
    }

    return { doc, blob: doc.output('blob'), filename: nomeArquivo };
  }

  async function baixarPdf() {
    if (!validarFormularioCompleto()) return;
    const btns = [$('#btnGerarPdf')];
    btns.forEach((b) => { b.disabled = true; });
    try {
      const { doc, filename } = await gerarDocumento();
      doc.save(filename);
      toast('Orçamento gerado. O download começou.');
    } catch (e) {
      console.error(e);
      toast('Não foi possível gerar o PDF. ' + (e && e.message ? e.message : ''), true);
    } finally {
      btns.forEach((b) => { b.disabled = false; });
    }
  }

  /* ---------- mensagem e envio pelo WhatsApp ---------- */
  function nomeClienteAtual() {
    if (clienteAnonimo()) return '';
    return limparTexto(state.cliente.nome).trim();
  }

  function textoModelo(id) {
    const base = MSG_MODELOS[id];
    if (!base) return '';
    const nome = nomeClienteAtual();
    if (!nome) {
      return base.replace(', {nome}', '').replace('{nome}', '').replace(/\s{2,}/g, ' ').trim();
    }
    return base.split('{nome}').join(nome);
  }

  /* Mantém o nome da mensagem igual ao nome cadastrado na etapa do cliente. */
  function sincronizarNomeEnvio() {
    const atual = nomeClienteAtual();
    if (state.envio.nome === atual) return;
    const anterior = state.envio.nome;
    if (state.envio.texto && state.envio.modelo !== 'personalizada') {
      state.envio.texto = textoModelo(state.envio.modelo);
    } else if (state.envio.texto && anterior) {
      state.envio.texto = state.envio.texto.split(anterior).join(atual).replace(/\s{2,}/g, ' ').trim();
    }
    state.envio.nome = atual;
    const campo = $('#whatsTexto');
    const modal = $('#whatsModal');
    if (campo && modal && !modal.hidden) {
      campo.value = state.envio.texto;
      atualizarPreviewWhats();
    }
  }

  function marcarModelo(id) {
    $$('.msg-model').forEach((b) => {
      const ativo = b.dataset.modelo === id;
      b.classList.toggle('selected', ativo);
      b.setAttribute('aria-pressed', String(ativo));
    });
  }

  function atualizarPreviewWhats() {
    const campo = $('#whatsTexto');
    const previa = $('#whatsPreview');
    if (!campo || !previa) return;
    const texto = campo.value.trim();
    previa.textContent = texto || 'Escreva a mensagem para ver a prévia.';
  }

  function abrirWhats() {
    const campo = $('#whatsTexto');
    if (!campo) return;
    sincronizarNomeEnvio();
    if (!state.envio.texto) {
      state.envio.modelo = 'profissional';
      state.envio.nome = nomeClienteAtual();
      state.envio.texto = textoModelo('profissional');
    }
    campo.value = state.envio.texto;
    marcarModelo(state.envio.modelo);
    atualizarPreviewWhats();
    const nota = $('#whatsNote');
    if (nota) { nota.hidden = true; nota.textContent = ''; }
    $('#abrirWhatsManual').hidden = true;
    $('#baixarPdfManual').hidden = true;
    lastFocus = document.activeElement;
    $('#whatsModal').hidden = false;
    document.body.style.overflow = 'hidden';
    campo.focus();
  }

  function fecharWhats() {
    const modal = $('#whatsModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (fallbackPdfUrl) { URL.revokeObjectURL(fallbackPdfUrl); fallbackPdfUrl = ''; }
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  async function copiarTexto(texto) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch (e) { /* segue para o método antigo */ }
    try {
      const area = document.createElement('textarea');
      area.value = texto;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  function baixarArquivo(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function salvarRascunho() {
    if (rascunhoDescartado) return;
    const draft = {
      cliente: state.cliente, orcamento: state.orcamento, config: state.config,
      itens: state.itens, desconto: state.desconto, acrescimo: state.acrescimo,
      observacoes: state.observacoes, seqAtual: state.seqAtual, registrado: state.registrado,
      envio: state.envio, step: step, salvoEm: Date.now()
    };
    try { localStorage.setItem(LS_DRAFT, JSON.stringify(draft)); }
    catch (e) { /* o fluxo continua em memória; armazenar dados comerciais é opcional */ }
  }

  function agendarRascunho() {
    rascunhoDescartado = false;
    clearTimeout(rascunhoTimer);
    rascunhoTimer = setTimeout(salvarRascunho, 250);
  }

  function carregarRascunho() {
    try {
      const raw = localStorage.getItem(LS_DRAFT);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || !d.cliente || !d.orcamento || !Array.isArray(d.itens)) return false;
      if (d.salvoEm && Date.now() - Number(d.salvoEm) > 30 * 24 * 60 * 60 * 1000) { localStorage.removeItem(LS_DRAFT); return false; }
      Object.assign(state.cliente, d.cliente);
      state.cliente.anonimo = d.cliente.anonimo === true;
      Object.assign(state.orcamento, d.orcamento);
      if (d.config) Object.assign(state.config, d.config);
      state.itens = d.itens.map((it) => ({
        descricao: String(it.descricao || ''), qtd: parseNum(it.qtd),
        unidade: UNIDADES.includes(it.unidade) ? it.unidade : 'un', valor: parseDinheiro(it.valor)
      }));
      if (!state.itens.length) state.itens = [novoItem()];
      if (d.desconto) state.desconto = { tipo: d.desconto.tipo === 'valor' ? 'valor' : 'percent', valor: d.desconto.valor === null ? null : Number(d.desconto.valor) || 0 };
      state.acrescimo = d.acrescimo === null ? null : parseDinheiro(d.acrescimo);
      state.observacoes = String(d.observacoes || '');
      state.seqAtual = Number(d.seqAtual) > 0 ? Number(d.seqAtual) : 1;
      state.registrado = !!d.registrado;
      if (d.envio) Object.assign(state.envio, d.envio);
      step = Number(d.step) >= 1 && Number(d.step) <= 5 ? Number(d.step) : 1;
      return true;
    } catch (e) { return false; }
  }

  function descartarRascunho() {
    if (!window.confirm('Descartar o orçamento em andamento? Esta ação não pode ser desfeita.')) return;
    try { localStorage.removeItem(LS_DRAFT); } catch (e) { /* ignore */ }
    state.cliente = { nome: '', doc: '', telefone: '', email: '', endereco: '', anonimo: false };
    state.orcamento = { numero: '', emissao: hojeISO(), validade: addDiasISO(hojeISO(), 30), titulo: '', prazoQtd: '', prazoUnidade: 'dias_corridos', pagamento: '' };
    state.itens = [novoItem()]; state.desconto = { tipo: 'percent', valor: 0 };
    state.acrescimo = 0; state.observacoes = ''; state.envio = { modelo: 'profissional', texto: '', nome: '' };
    reservarSequencia(); preencherFormulario(); renderItens(); renderStep(1);
    clearTimeout(rascunhoTimer);
    try { localStorage.removeItem(LS_DRAFT); } catch (e) { /* ignore */ }
    rascunhoDescartado = true;
    toast('Rascunho descartado.');
  }

  /* Alternativa quando o aparelho não compartilha arquivo e texto juntos. */
  async function compartilharAlternativo(blob, filename, texto) {
    const copiou = await copiarTexto(texto);
    baixarArquivo(blob, filename);
    if (fallbackPdfUrl) URL.revokeObjectURL(fallbackPdfUrl);
    fallbackPdfUrl = URL.createObjectURL(blob);
    const nota = $('#whatsNote');
    if (nota) {
      nota.textContent = 'Este navegador não compartilha o PDF e a mensagem juntos. '
        + (copiou ? 'A mensagem foi copiada. ' : 'Use o botão “Copiar mensagem”. ')
        + 'O PDF ' + filename + ' foi baixado. Use “Abrir WhatsApp” abaixo, cole a mensagem e anexe esse PDF pelo ícone de clipe.';
      const link = $('#abrirWhatsManual');
      if (link) { link.href = 'https://wa.me/?text=' + encodeURIComponent(texto); link.hidden = false; }
      const downloadLink = $('#baixarPdfManual');
      if (downloadLink) { downloadLink.href = fallbackPdfUrl; downloadLink.download = filename; downloadLink.hidden = false; }
      nota.hidden = false;
    }
    toast('PDF baixado e mensagem pronta. Anexe o PDF no WhatsApp.');
  }

  async function compartilharWhats() {
    const campo = $('#whatsTexto');
    const botao = $('#btnCompartilhar');
    const texto = campo ? campo.value.trim() : '';
    if (!texto) {
      toast('Escreva a mensagem antes de compartilhar.', true);
      if (campo) campo.focus();
      return;
    }
    if (!validarFormularioCompleto()) { fecharWhats(); return; }
    state.envio.texto = texto;
    state.envio.nome = nomeClienteAtual();
    if (botao) { botao.disabled = true; }
    try {
      const { blob, filename } = await gerarDocumento();
      const file = new File([blob], filename, { type: 'application/pdf' });
      const podeCompartilhar = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      if (podeCompartilhar && typeof navigator.share === 'function') {
        try {
          await navigator.share({ files: [file], title: 'Orçamento ' + state.orcamento.numero, text: texto });
          fecharWhats();
          toast('PDF e mensagem enviados para o compartilhamento do aparelho.');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await compartilharAlternativo(blob, filename, texto);
    } catch (e) {
      console.error(e);
      toast('Não foi possível compartilhar. Baixe o PDF e envie manualmente.', true);
    } finally {
      if (botao) { botao.disabled = false; }
    }
  }

  /* ---------- navegação ---------- */
  function abrirApp() {
    $('#site').hidden = true;
    $('#app').hidden = false;
    document.body.style.background = 'var(--bg)';
    window.scrollTo({ top: 0, behavior: 'auto' });
    renderStep(step);
  }

  function abrirSite() {
    $('#app').hidden = true;
    $('#site').hidden = false;
    document.body.style.background = '';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function novoOrcamento() {
    const temDados = Object.values(state.cliente).some((v) => String(v || '').trim()) ||
      state.itens.some((it) => String(it.descricao || '').trim() || Number(it.qtd) !== 1 || Number(it.valor) !== 0) ||
      !!state.orcamento.titulo.trim() || !!state.orcamento.pagamento.trim() || !!state.observacoes.trim();
    if (temDados && !window.confirm('Começar um novo orçamento? Os dados do cliente e os serviços atuais serão apagados. Os dados da empresa ficam salvos.')) return;
    state.cliente = { nome: '', doc: '', telefone: '', email: '', endereco: '', anonimo: false };
    state.orcamento = {
      numero: '', emissao: hojeISO(), validade: addDiasISO(hojeISO(), 30),
      titulo: '', prazoQtd: '', prazoUnidade: 'dias_corridos', pagamento: ''
    };
    state.itens = [novoItem()];
    state.desconto = { tipo: 'percent', valor: 0 };
    state.acrescimo = 0;
    state.observacoes = '';
    state.envio = { modelo: 'profissional', texto: '', nome: '' };
    const campoWhats = $('#whatsTexto');
    if (campoWhats) campoWhats.value = '';
    reservarSequencia();
    preencherFormulario();
    renderItens();
    limparErros();
    renderStep(1);
    toast('Novo orçamento ' + state.orcamento.numero + ' criado.');
  }

  /* ---------- inicialização ---------- */
  function iniciar() {
    const ano = $('#anoAtual');
    if (ano) ano.textContent = String(new Date().getFullYear());

    const versao = $('#versaoFacora');
    if (versao && typeof window.FACORA_VERSAO === 'string' && window.FACORA_VERSAO) {
      versao.textContent = 'FACORA v' + window.FACORA_VERSAO;
    }

    carregarEmpresa();
    normalizarLogoPersistido();
    const restaurado = carregarRascunho();
    if (!restaurado) {
      state.orcamento.emissao = hojeISO();
      state.orcamento.validade = addDiasISO(hojeISO(), 30);
      state.itens = [novoItem()];
      reservarSequencia();
    }

    preencherFormulario();
    renderItens();
    ligarCampos();
    ligarItens();

    $$('[data-open-app]').forEach((b) => b.addEventListener('click', () => {
      $('#siteNav').classList.remove('open');
      $('#navToggle').setAttribute('aria-expanded', 'false');
      abrirApp();
    }));
    $('#btnVoltarSite').addEventListener('click', abrirSite);
    $('#btnSair').addEventListener('click', abrirSite);
    $('#btnNovoOrcamento').addEventListener('click', novoOrcamento);
    $('#btnDescartarRascunho').addEventListener('click', descartarRascunho);

    $('#btnProximo').addEventListener('click', () => {
      limparErros();
      if (!validarEtapa(step)) {
        const first = $('#wizard .step:not([hidden]) .invalid');
        if (first) first.focus();
        return;
      }
      if (step < 5) renderStep(step + 1);
    });

    $('#btnAnterior').addEventListener('click', () => { if (step > 1) renderStep(step - 1); });
    $('#btnEditar').addEventListener('click', () => renderStep(4));

    $$('#stepper button').forEach((b) => b.addEventListener('click', () => {
      const alvo = Number(b.closest('li').dataset.step);
      if (alvo === step) return;
      if (alvo > step && !validarAte(alvo)) return;
      renderStep(alvo);
    }));

    $('#btnGerarPdf').addEventListener('click', baixarPdf);
    $('#btnWhats').addEventListener('click', abrirWhats);
    $('#btnCompartilhar').addEventListener('click', compartilharWhats);
    $('#abrirWhatsManual').addEventListener('click', () => { $('#abrirWhatsManual').hidden = true; });
    $$('[data-fechar-whats]').forEach((el) => el.addEventListener('click', fecharWhats));
    $$('.msg-model').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.modelo;
      const campo = $('#whatsTexto');
      state.envio.modelo = id;
      state.envio.nome = nomeClienteAtual();
      if (id === 'personalizada') {
        state.envio.texto = '';
        if (campo) campo.value = '';
      } else {
        state.envio.texto = textoModelo(id);
        if (campo) campo.value = state.envio.texto;
      }
      marcarModelo(id);
      atualizarPreviewWhats();
      agendarRascunho();
      if (campo) campo.focus();
    }));
    const btnCopiar = $('#btnCopiarMsg');
    if (btnCopiar) btnCopiar.addEventListener('click', async () => {
      const campo = $('#whatsTexto');
      const texto = campo ? campo.value.trim() : '';
      if (!texto) {
        toast('Escreva a mensagem antes de copiar.', true);
        if (campo) campo.focus();
        return;
      }
      const ok = await copiarTexto(texto);
      toast(ok ? 'Mensagem copiada.' : 'Não foi possível copiar. Selecione o texto e copie manualmente.', !ok);
    });
    $('#cliNome').addEventListener('input', sincronizarNomeEnvio);
    $('#whatsTexto').addEventListener('input', (e) => {
      state.envio.texto = e.target.value;
      const atual = state.envio.modelo;
      if (atual !== 'personalizada' && e.target.value !== textoModelo(atual)) {
        state.envio.modelo = 'personalizada';
        marcarModelo('personalizada');
      }
      atualizarPreviewWhats();
      agendarRascunho();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharWhats();
    });
    window.addEventListener('pagehide', salvarRascunho);

    $$('input[name="logoModo"]').forEach((r) => r.addEventListener('change', () => {
      if (!r.checked) return;
      state.empresa.logoModo = r.value;
      if (r.value === 'simbolo' && SIMBOLO_IDS.indexOf(state.empresa.simbolo) < 0) {
        state.empresa.simbolo = SIMBOLOS[0].id;
      }
      renderLogo();
      salvarEmpresa();
      if (step === 5) renderPreview();
    }));

    const gradeSimbolos = $('#simboloGrid');
    if (gradeSimbolos) gradeSimbolos.addEventListener('click', (e) => {
      const alvo = e.target.closest('[data-simbolo]');
      if (!alvo) return;
      state.empresa.simbolo = alvo.dataset.simbolo;
      state.empresa.logoModo = 'simbolo';
      renderLogo();
      salvarEmpresa();
      if (step === 5) renderPreview();
      const escolhido = SIMBOLOS.filter((s) => s.id === state.empresa.simbolo)[0];
      if (escolhido) toast('Símbolo ' + escolhido.nome + ' selecionado.');
    });

    $('#btnLogo').addEventListener('click', () => $('#logoInput').click());
    $('#logoInput').addEventListener('change', (e) => {
      lerLogo(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    $('#btnRemoverLogo').addEventListener('click', () => {
      state.empresa.logo = '';
      renderLogo();
      salvarEmpresa();
      if (step === 5) renderPreview();
    });

    $('#navToggle').addEventListener('click', () => {
      const nav = $('#siteNav');
      const open = nav.classList.toggle('open');
      $('#navToggle').setAttribute('aria-expanded', String(open));
    });

    $$('#siteNav a').forEach((a) => a.addEventListener('click', () => {
      $('#siteNav').classList.remove('open');
      $('#navToggle').setAttribute('aria-expanded', 'false');
    }));

    // teclado: Enter não envia o formulário acidentalmente
    $('#wizard').addEventListener('submit', (e) => e.preventDefault());
    $('#wizard').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'file') {
        e.preventDefault();
        if (step < 5) $('#btnProximo').click();
      }
    });
    renderStep(step);
    if (!sequenciaDisponivel) setTimeout(() => toast('O armazenamento local está indisponível. O orçamento continuará nesta aba, mas número e rascunho não serão persistidos.', true), 0);
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
