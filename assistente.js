// Assistente do SESCI: ajuda de uso, justificativas e consultas à escala. Para remover: apague este arquivo e a linha que o carrega no index.html.
// Usa do app: tokenSessao, estado, podeEditarSistema, abrirSubpaginaCCI, obterRegrasEfetivasFuncao. Não grava nada.
(() => {
  'use strict';
  const URL_PUBLICADA = 'https://sesci-assistente.ccibaco.workers.dev';
  const URL_IA = location.hostname === 'localhost' && location.port === '8100' ? 'http://localhost:8787' : URL_PUBLICADA;
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const el = (tag, attrs = {}, texto = '') => { const e = document.createElement(tag); Object.assign(e, attrs); if (texto) e.textContent = texto; return e; };

  // Shadow DOM: isola os estilos e evita o spinner automático que o app aplica a todo botão da página.
  const hospedeiro = el('div', { id: 'ajudaSesci' }), raiz = hospedeiro.attachShadow({ mode: 'open' });
  document.body.append(hospedeiro);
  raiz.append(el('style', { textContent: `
*{box-sizing:border-box}
:host{font-family:system-ui,'Segoe UI',Roboto,Arial,sans-serif}
#ajudaPainel{position:fixed;right:12px;top:calc(var(--cci-top,48px) + 8px);z-index:1350;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100dvh - var(--cci-top,48px) - 24px));display:flex;flex-direction:column;background:#fff;color:#1f2937;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 16px 44px rgba(15,23,42,.35);overflow:hidden}
#ajudaPainel[hidden]{display:none}
#ajudaPainel header{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 16px;background:#1e3a8a;color:#fff}
#ajudaPainel header h2{margin:0;font-size:16px;font-weight:700}
#ajudaPainel header button{width:44px;height:44px;border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer}
#ajudaConversa{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px;display:flex;flex-direction:column;gap:10px;background:#f8fafc}
.ajuda-msg{max-width:90%;padding:10px 13px;border-radius:12px;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.ajuda-msg.assistant{align-self:flex-start;background:#fff;border:1px solid #dbe2ea}
.ajuda-msg.user{align-self:flex-end;background:#1d4ed8;color:#fff}
.ajuda-msg.erro{align-self:flex-start;background:#fef2f2;border:1px solid #fca5a5;color:#991b1b}
.ajuda-regra{margin-top:10px;padding:9px 11px;border-radius:8px;background:#eff6ff;color:#1e3a8a;font-size:14px}
.ajuda-ir,.ajuda-sug button{min-height:44px;padding:8px 14px;border-radius:9px;border:1px solid #1d4ed8;background:#fff;color:#1d4ed8;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-align:left}
.ajuda-ir{display:block;margin-top:10px}
.ajuda-print{margin-top:10px;font-size:13px;color:#475569}
.ajuda-print button{display:block;width:100%;padding:0;border:1px solid #cbd5e1;border-radius:8px;background:#fff;overflow:hidden;cursor:zoom-in}
.ajuda-print img{display:block;width:100%;height:auto}
#ajudaAmpliada{position:fixed;inset:0;z-index:1400;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;border:0;background:rgba(15,23,42,.92);color:#fff;font:inherit;font-size:14px;cursor:zoom-out}
#ajudaAmpliada img{max-width:100%;max-height:calc(100dvh - 72px);object-fit:contain}
.ajuda-secao{margin-top:10px;white-space:normal}
.ajuda-secao strong{display:block;font-size:14px;color:#1e3a8a}
.ajuda-secao ul{margin:4px 0 0;padding-left:18px;font-size:14px;line-height:1.45}
.ajuda-secao li{margin-bottom:3px}
.ajuda-mais{min-height:40px;padding:4px 0;border:0;background:none;color:#1d4ed8;font:inherit;font-size:14px;font-weight:600;text-decoration:underline;cursor:pointer}
.ajuda-texto{display:block;width:100%;margin-top:10px;padding:10px;border:1px solid #94a3b8;border-radius:8px;font:inherit;font-size:16px;line-height:1.4;color:#1f2937;background:#fff;resize:vertical}
.ajuda-sug{display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.ajuda-sug button{font-weight:500}
#ajudaForm{display:flex;gap:8px;padding:10px 10px 6px;border-top:1px solid #e2e8f0}
#ajudaForm input{flex:1;min-width:0;height:46px;padding:0 12px;border:1px solid #94a3b8;border-radius:9px;font:inherit;font-size:16px;color:#1f2937;background:#fff}
#ajudaForm button{height:46px;padding:0 16px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:inherit;font-weight:700;cursor:pointer}
#ajudaForm button:disabled{opacity:.55;cursor:default}
#ajudaPainel small{padding:0 12px 10px;font-size:12px;line-height:1.4;color:#475569}
#ajudaPainel button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
@media(max-width:600px){#ajudaPainel{right:8px;left:8px;top:56px;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:auto;height:auto}}
@media print{#ajudaPainel{display:none!important}}` }));

  // Botão na barra superior, antes do nome do usuário. O canto inferior direito é do aviso de escala não publicada.
  const lugar = el('div', { id: 'ajudaSesciBotao' }), raizBotao = lugar.attachShadow({ mode: 'open' });
  raizBotao.append(el('style', { textContent: `
:host{flex:none}
button{min-height:36px;padding:0 14px;border:1px solid #ffffff66;border-radius:6px;background:#fff;color:#1e3a5f;font:700 13px/1 system-ui,'Segoe UI',Roboto,Arial,sans-serif;white-space:nowrap;cursor:pointer}
button:hover{background:#e2ecf7}
button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.curto{display:none}
@media(max-width:767px){button{min-height:40px;padding:0 12px}.longo{display:none}.curto{display:inline}}
@media print{button{display:none}}` }));
  const abrir = el('button', { id: 'ajudaAbrir', type: 'button', title: 'Tire dúvidas e consulte a escala' });
  abrir.setAttribute('aria-expanded', 'false');
  abrir.append(el('span', { className: 'longo' }, 'Assistente'), el('span', { className: 'curto' }, 'Ajuda'));
  raizBotao.append(abrir);
  const areaUsuario = document.querySelector('.cci-user');
  areaUsuario.style.cssText += ';display:flex;align-items:center;gap:12px';
  areaUsuario.prepend(lugar);
  const painel = el('section', { id: 'ajudaPainel', hidden: true });
  painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Ajuda do SESCI');
  painel.innerHTML = `<header><h2>Assistente do SESCI</h2><button type="button" id="ajudaFechar" aria-label="Fechar a ajuda">×</button></header>
<div id="ajudaConversa" role="log" aria-live="polite"></div>
<form id="ajudaForm"><input id="ajudaPergunta" maxlength="400" autocomplete="off" placeholder="Digite sua pergunta" aria-label="Sua dúvida" required><button id="ajudaEnviar">Enviar</button></form>
<small>A IA pode errar: confira antes de decidir. Perguntas e justificativas explicadas são enviadas a ela, sem o SARAM.</small>`;
  raiz.append(painel);
  const $ = id => raiz.getElementById(id), conversa = $('ajudaConversa'), campo = $('ajudaPergunta'), enviar = $('ajudaEnviar');
  let mensagens = [], rodada = 0;

  // A lista de telas sai do próprio menu: tela nova no menu já aparece aqui.
  function lerTelas() {
    const rotulo = b => (b?.querySelector('.cci-nav-label')?.textContent || [...(b?.querySelectorAll('span') || [])].map(s => s.textContent.trim()).find(t => t.length > 2) || b?.textContent || '').trim();
    return [...document.querySelectorAll('.cci-submenu-btn[data-aba][data-subpagina]')].map(b => {
      const partes = [rotulo(b.closest('.cci-nav-group')?.querySelector('.cci-nav-parent'))];
      const n2 = b.closest('.cci-submenu-nivel2');
      if (n2) partes.push(rotulo(document.querySelector(`.cci-submenu-parent[data-submenu-pai="${n2.dataset.submenuNivel2}"]`)));
      partes.push(rotulo(b));
      const restrita = !!(b.closest('.somente-administrador') && obterPerfilAtual() !== 'administrador') || !!(b.closest('.somente-edicao') && !podeEditarSistema());
      // O destino real está no onclick; em "Tipos de Missão" o data-subpagina é diferente dele.
      const destino = /abrirSubpaginaCCI\('(\w+)','(\w+)'\)/.exec(b.getAttribute('onclick') || '');
      return { id: destino ? `${destino[1]}/${destino[2]}` : `${b.dataset.aba}/${b.dataset.subpagina}`, caminho: partes.filter(Boolean).join(' > '), descricao: b.dataset.cciDescricao || '', restrita };
    });
  }

  // O SARAM não ajuda na resposta: números de 6 ou mais dígitos não são enviados.
  const semSaram = texto => texto.replace(/\s*\((?:SARAM:\s*)?\d{6,}\)/gi, '').replace(/\d{6,}/g, '[número]');

  function funcaoCitada(texto) {
    const base = x => norm(x).split(/[^a-z0-9]+/).filter(Boolean).map(p => p.replace(/s$/, '')).join(' '), t = ` ${base(texto)} `;
    return [...estado.funcoes].sort((a, b) => b.length - a.length).find(f => t.includes(` ${base(f)} `)) || null;
  }
  // Lida no aparelho; não é enviada à IA.
  function regraAtual(funcao) {
    const r = obterRegrasEfetivasFuncao(funcao), d = r.descanso, q = d.reduzido, corrida = r.distribuicao === 'corrida';
    return `Regra atual de ${funcao}: escala ${corrida ? 'corrida' : 'por quadrinhos'}; ${d.folgasAntes} folga(s) antes e ${d.folgasDepois} depois; descanso reduzido ${q.permitido ? `permitido (mínimo ${q.folgasAntes} antes e ${q.folgasDepois} depois)` : 'não permitido'}${corrida ? '' : `; vermelhos consecutivos ${r.vermelho.permitirConsecutivos ? 'permitidos' : 'não permitidos'}`}.`;
  }
  function irPara(tela, funcao) {
    const [aba, sub] = tela.split('/');
    abrirSubpaginaCCI(aba, sub);
    fechar();
    const d = funcao && tela === 'vagas/regras' ? [...document.querySelectorAll('details[data-regra-detalhe]')].find(x => x.dataset.regraDetalhe === encodeURIComponent(funcao)) : null;
    if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } else window.scrollTo({ top: 0 });
  }

  // ---------- "Por que fulano está escalado no dia tal?" ----------
  // O app acha a vaga e a justificativa gravada; a IA só reescreve em linguagem simples.
  const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const POSTOS = new Set('sgt sargento cb cabo sd soldado ten tenente cap capitao maj major cel coronel sub so suboficial asp aspirante aluno'.split(' '));
  const dois = n => String(n).padStart(2, '0');
  const mesBR = m => `${m.slice(5)}/${m.slice(0, 4)}`;
  let ultimo = null; // último militar e dia perguntados, para "e no dia 20?" e "e o Silva?"

  function lerData(t) {
    const base = /^\d{4}-\d{2}$/.test(document.getElementById('mesAnoEscala')?.value || '') ? document.getElementById('mesAnoEscala').value : `${new Date().getFullYear()}-${dois(new Date().getMonth() + 1)}`;
    const rel = /\b(depois de amanha|amanha|anteontem|ontem|hoje)\b/.exec(t);
    if (rel) { const d = new Date(); d.setDate(d.getDate() + { hoje: 0, amanha: 1, 'depois de amanha': 2, ontem: -1, anteontem: -2 }[rel[1]]); return { mes: `${d.getFullYear()}-${dois(d.getMonth() + 1)}`, dia: d.getDate() }; }
    let dia = null, mes = null, ano = null, m;
    if ((m = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\b/.exec(t))) { dia = +m[1]; mes = +m[2]; ano = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : null; }
    else {
      if ((m = /\bdias?\s+(\d{1,2})\b/.exec(t)) || (m = /\b(\d{1,2})\s+de\s+[a-z]/.exec(t))) dia = +m[1];
      if ((m = new RegExp(`\\b(${MESES.join('|')})\\b(?:\\s+(?:de\\s+)?(\\d{4}))?`).exec(t))) { mes = MESES.indexOf(m[1]) + 1; ano = m[2] ? +m[2] : null; }
    }
    if (dia !== null && (dia < 1 || dia > 31)) dia = null;
    if (mes === null) return { mes: base, dia, mesDito: false };
    if (mes < 1 || mes > 12) return { mes: base, dia, mesDito: false };
    if (ano === null) { // sem ano: usa o mais próximo do mês aberto que tenha escala
      const [ab, mb] = base.split('-').map(Number), dist = a => Math.abs((a - ab) * 12 + mes - mb);
      const anos = [ab - 1, ab, ab + 1].sort((x, y) => dist(x) - dist(y));
      ano = anos.find(a => estado.escalas?.[`${a}-${dois(mes)}`]?.dados) ?? anos[0];
    }
    return { mes: `${ano}-${dois(mes)}`, dia, mesDito: true };
  }
  function acharMilitares(t) {
    const palavras = new Set(t.replace(/[^a-z0-9]+/g, ' ').split(' '));
    const fracas = new Set([...estado.funcoes.flatMap(f => norm(f).split(/[^a-z]+/)), ...MESES, 'dia', 'dias', 'escala', 'servico']);
    let melhor = 0, lista = [];
    for (const m of estado.militares || []) {
      const partes = norm(m.nome).split(/[^a-z0-9]+/).filter(p => p.length > 1 && !POSTOS.has(p) && !['de', 'da', 'do', 'dos', 'das'].includes(p));
      const fortes = partes.filter(p => palavras.has(p) && !fracas.has(p)).length;
      // "Dias", "Marco"... só contam junto de outra parte do nome ou depois de artigo/posto.
      const fraca = partes.filter(p => fracas.has(p) && new RegExp(`\\b(?:o|a|ao|do|da|sgt|cb|sd|ten|cap|[123]s|s[123])\\s+${p}\\b`).test(t)).length;
      const n = fortes + fraca;
      if (n > melhor) { melhor = n; lista = [m]; } else if (n && n === melhor) lista.push(m);
    }
    // "Silva" com SILVA e SILVA LIMA no cadastro: vale o nome de guerra completo, se o posto não disser outra coisa.
    if (lista.length > 1) {
      const pedacos = m => norm(m.nome).split(/[^a-z0-9]+/).filter(Boolean), posto = [...palavras].filter(p => POSTOS.has(p) && lista.some(m => pedacos(m).includes(p)));
      const completos = lista.filter(m => pedacos(m).filter(p => p.length > 1 && !POSTOS.has(p)).every(p => palavras.has(p)) && posto.every(p => pedacos(m).includes(p)));
      if (completos.length) return completos;
    }
    return lista;
  }
  const vagasDoDia = (mes, dia) => Object.entries(escalaDe(mes)?.dados?.[dia] || {}).filter(([, id]) => id);
  const diasDo = (mes, id) => Object.keys(escalaDe(mes)?.dados || {}).filter(d => vagasDoDia(mes, d).some(([, x]) => String(x) === String(id))).map(Number).sort((a, b) => a - b);

  // Devolve null quando a pergunta não é sobre a escala de alguém (segue para o "Como faço?").
  function entenderEscala(texto) {
    const t = norm(texto), motivo = /\b(por ?que|porque|pq|motivo|razao|justificativa|explica\w*)\b/.test(t), servico = /\b(escalad\w+|escalaram|servico|puxad\w+|puxaram|colocad\w+|colocaram|caiu|pegou)\b/.test(t);
    const continua = ultimo && /^e\b/.test(t) && !/\bcomo\b/.test(t);
    if (/\bcomo (faco|posso|eu|que|mudo|troco|vejo|cadastro)\b/.test(t)) return null;
    const achados = acharMilitares(t), data = lerData(t);
    if (!continua && !(motivo && (achados.length ? servico || data.dia !== null : /\b(escalad\w+|escalaram|puxad\w+)\b/.test(t)))) return null;
    if (continua && !achados.length && data.dia === null) return null;
    let militares = achados, { mes, dia } = data;
    if (continua) {
      if (!achados.length) militares = [ultimo.militar];
      if (!data.mesDito && !/hoje|amanha|ontem/.test(t)) mes = ultimo.mes;
      if (dia === null) dia = ultimo.dia;
    }
    return { militares, mes, dia };
  }
  function opcoes(texto, itens) {
    const b = balao('assistant', texto), s = el('div', { className: 'ajuda-sug' });
    s.style.marginTop = '10px';
    for (const [rotulo, acao] of itens) { const x = el('button', { type: 'button' }, rotulo); x.onclick = () => { if (!enviar.disabled) acao(); }; s.append(x); }
    if (itens.length) b.append(s);
    conversa.scrollTop = conversa.scrollHeight;
  }
  function abrirVaga(mes, dia, chave) {
    abrirSubpaginaCCI('gerador', 'visualizacao');
    definirMesAnoEscala(mes); atualizarMesAnoEscala();
    fechar(false);
    mostrarJustificativa(dia, encodeURIComponent(chave));
  }
  // Se houve troca manual, vale o último registro dela: o texto automático é do militar anterior.
  function fatosDaVaga(mes, dia, chave, militar) {
    const e = escalaDe(mes), tudo = String(e.justificativas?.[dia]?.[chave] || '').trim();
    const blocos = tudo.split(/\n\n(?=ALTERAÇÃO MANUAL:|OBSERVAÇÃO:)/), k = blocos.findLastIndex(b => b.startsWith('ALTERAÇÃO MANUAL:'));
    const texto = semSaram((k >= 0 ? blocos.slice(k) : blocos).join('\n\n')).split('\n').filter(l => !/^(Cor aplicada|Legenda da cor|Data e hora|---)/.test(l)).join('\n').trim();
    return { tem: !!texto, texto, envio: `Militar escalado: ${semSaram(militar.nome)}\nData: ${dois(dia)}/${mesBR(mes)}\nVaga: ${chave}\nRegistro do sistema:\n${texto}`.slice(0, 3500) };
  }
  async function responderEscala({ militares, mes, dia }) {
    const e = escalaDe(mes);
    if (!e?.dados) return opcoes(`Não há escala gerada para ${mesBR(mes)}.`, []);
    const quando = dia === null ? '' : `${dois(dia)}/${mesBR(mes)}`;
    if (!militares.length) {
      const v = dia === null ? [] : vagasDoDia(mes, dia);
      if (dia === null) return opcoes('De qual militar e dia? Exemplo: "Por que o Silva está escalado no dia 15?"', []);
      return opcoes(v.length ? `De quem você quer saber em ${quando}?` : `Ninguém está escalado em ${quando}.`,
        v.map(([chave, id]) => { const m = estado.militares.find(x => String(x.id) === String(id)); return m && [`${m.nome} (${chave})`, () => ocupar(() => explicar(m, mes, dia))]; }).filter(Boolean));
    }
    if (militares.length > 1) {
      const doDia = dia === null ? [] : militares.filter(m => vagasDoDia(mes, dia).some(([, id]) => String(id) === String(m.id)));
      if (doDia.length === 1) militares = doDia;
      else return opcoes('Encontrei mais de um militar com esse nome. Qual deles?', (doDia.length ? doDia : militares).slice(0, 8).map(m => [`${m.nome} (${m.funcao})`, () => ocupar(() => responderEscala({ militares: [m], mes, dia }))]));
    }
    const m = militares[0], dias = diasDo(mes, m.id);
    if (dia === null) return opcoes(dias.length ? `${m.nome} está escalado nestes dias de ${mesBR(mes)}. Qual deles?` : `${m.nome} não está escalado em ${mesBR(mes)}.`, dias.map(d => [`Dia ${d}`, () => ocupar(() => explicar(m, mes, d))]));
    if (!dias.includes(dia)) { ultimo = { militar: m, mes, dia }; return naoEscalado(m, `${mes}-${dois(dia)}`); }
    return explicar(m, mes, dia);
  }
  async function explicar(m, mes, dia) {
    ultimo = { militar: m, mes, dia };
    const minha = rodada;
    for (const [chave] of vagasDoDia(mes, dia).filter(([, id]) => String(id) === String(m.id))) {
      const f = fatosDaVaga(mes, dia, chave, m);
      let texto = `${m.nome} está em ${chave} no dia ${dois(dia)}/${mesBR(mes)}, mas essa vaga não tem justificativa gravada.`;
      if (f.tem) {
        const espera = balao('assistant', 'Lendo a justificativa...');
        try { texto = (await chamar({ modo: 'explicar', fatos: f.envio })).resposta; }
        catch (e) { console.error('Ajuda:', e.message); texto = `Não consegui resumir agora. Este é o registro do sistema:\n\n${f.texto}`; }
        if (minha !== rodada) return;
        espera.remove();
      }
      const b = balao('assistant', texto);
      if (f.tem) { const ir = el('button', { type: 'button', className: 'ajuda-ir' }, 'Ver justificativa completa'); ir.onclick = () => abrirVaga(mes, dia, chave); b.append(ir); }
      b.scrollIntoView({ block: 'nearest' });
    }
  }
  async function chamar(corpo) {
    const r = await fetch(URL_IA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tokenSessao, ...corpo }), signal: AbortSignal.timeout ? AbortSignal.timeout(60000) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !(d.resposta || d.acao)) throw Object.assign(new Error(d.erro || 'A ajuda não respondeu. Tente novamente.'), { conhecido: true });
    return d;
  }
  // Prints das respostas cadastradas: vêm do Worker com a sessão; tocar amplia.
  async function mostrarImagens(b, nomes, titulo) {
    for (const nome of (Array.isArray(nomes) ? nomes : []).slice(0, 3)) {
      const caixa = el('div', { className: 'ajuda-print' }, 'Carregando imagem...'), minha = rodada; b.append(caixa);
      try {
        const r = await fetch(URL_IA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tokenSessao, modo: 'imagem', nome }) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const url = URL.createObjectURL(await r.blob());
        if (minha !== rodada) return URL.revokeObjectURL(url);
        const abrirGrande = el('button', { type: 'button', title: 'Ampliar' }), img = el('img', { src: url, alt: 'Imagem de apoio: ' + (titulo || nome) });
        abrirGrande.append(img); caixa.textContent = ''; caixa.append(abrirGrande);
        abrirGrande.onclick = () => {
          const f = el('button', { type: 'button', id: 'ajudaAmpliada', title: 'Fechar' });
          f.append(el('img', { src: url, alt: img.alt }), el('span', {}, 'Toque para fechar'));
          f.onclick = () => { f.remove(); abrirGrande.focus(); };
          f.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); f.onclick(); } };
          raiz.append(f); f.focus();
        };
      } catch (e) { console.error('Ajuda:', e.message); caixa.textContent = 'Não foi possível carregar a imagem.'; }
    }
  }
  async function ocupar(acao) {
    const minha = rodada; enviar.disabled = true;
    try { await acao(); } catch (e) { console.error('Ajuda:', e); if (minha === rodada) balao('erro', 'Não consegui consultar a escala. Tente novamente.'); }
    finally { if (minha === rodada) enviar.disabled = false; }
  }

  function balao(classe, texto) {
    const d = el('div', { className: 'ajuda-msg ' + classe }, texto);
    conversa.append(d); conversa.scrollTop = conversa.scrollHeight; return d;
  }
  function iniciar() {
    mensagens = []; ultimo = null; rodada++; conversa.textContent = ''; campo.value = ''; enviar.disabled = false;
    const edita = podeEditarSistema();
    balao('assistant', `Pergunte com suas palavras. Exemplos:\n${(edita ? ['A escala do mês está correta?', 'Quem pode substituir o Silva no dia 20?', 'Por que o Silva não foi escalado dia 15?', 'Silva de férias de 10/01 a 25/01', 'Se o Silva sair de 10/01 a 25/01, quem cobre?', 'Quem tem menos vermelhos?', 'Como mudo a regra de descanso?'] : ['Por que o Silva está escalado dia 15?', 'Quando é meu próximo serviço?', 'Quem tem menos vermelhos?', 'Como exporto a escala em PDF?']).map(x => '• ' + x).join('\n')}\n\nEu consulto e explico. Quem altera é você.`);
    const s = el('div', { className: 'ajuda-sug', id: 'ajudaSugestoes' });
    const atalhos = [['Meu próximo serviço', () => executar({ acao: 'proximo' })], ['Quem está de serviço hoje', () => equipe(hojeISO())],
      ...(edita ? [['Conferir o mês antes de publicar', () => conferir(mesAberto())], ['Texto para o WhatsApp', () => whatsapp('', null)], ['O que mudou na escala do mês', () => mudancas(mesAberto())]] : [])];
    for (const [t, acao] of atalhos) { const b = el('button', { type: 'button' }, t); b.onclick = () => { if (enviar.disabled) return; s.remove(); balao('user', t); ocupar(acao); }; s.append(b); }
    conversa.append(s);
  }
  // ---------- Consultas: o app calcula com as regras do SESCI; a IA só entende a pergunta ----------
  const LINK_PUBLICO = 'https://s2rcunha.github.io/escala/visualizar.html';
  const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const mesmo = (a, b) => String(a) === String(b);
  const mesAberto = () => { const v = document.getElementById('mesAnoEscala')?.value || ''; return /^\d{4}-\d{2}$/.test(v) ? v : hojeISO().slice(0, 7); };
  const iso = d => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  const hojeISO = () => iso(new Date());
  const dataDe = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  const br = s => `${s.slice(8)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
  const brDia = s => `${br(s)} (${SEMANA[dataDe(s).getDay()]})`;
  const nomeDe = id => (estado.militares.find(m => mesmo(m.id, id)) || {}).nome || 'Militar não cadastrado';
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  // O mês aberto vive em estado.escala; os outros, em estado.escalas.
  const escalaDe = mes => estado.escala?.mesAno === mes && estado.escala.dados ? estado.escala : estado.escalas?.[mes];
  // As funções do SESCI analisam sempre estado.escala: troca a referência só durante o cálculo e devolve.
  function comEscala(mes, calculo) {
    const anterior = estado.escala;
    estado.escala = escalaDe(mes);
    try { return calculo(estado.escala); } finally { estado.escala = anterior; }
  }
  const mesesComEscala = () => Object.keys(estado.escalas || {}).filter(m => /^\d{4}-\d{2}$/.test(m) && escalaDe(m)?.dados).sort();
  const nomeCor = id => (obterCorServicoPorId(id) || {}).nome || id;
  const corDe = (id, n = 2) => { const c = nomeCor(id).toLowerCase(); return n !== 1 && /[aeo]$/.test(c) ? c + 's' : c; };
  const semFuturos = l => l.filter(v => !v.includes('serviço futuro mantido'));
  const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);

  // Lista de seções dentro do balão: [título, [linhas]]
  function cartao(titulo, secoes, botoes = []) {
    const b = balao('assistant', titulo);
    for (const [t, linhas] of secoes) {
      if (!linhas.length) continue;
      const s = el('div', { className: 'ajuda-secao' });
      if (t) s.append(el('strong', {}, t));
      const ul = el('ul');
      linhas.slice(0, 12).forEach(l => ul.append(el('li', {}, l)));
      s.append(ul);
      if (linhas.length > 12) {
        const mais = el('button', { type: 'button', className: 'ajuda-mais' }, `Mostrar mais ${linhas.length - 12}`);
        mais.onclick = () => { linhas.slice(12).forEach(l => ul.append(el('li', {}, l))); mais.remove(); };
        s.append(mais);
      }
      b.append(s);
    }
    for (const [rotulo, acao] of botoes) { const x = el('button', { type: 'button', className: 'ajuda-ir' }, rotulo); x.onclick = acao; b.append(x); }
    conversa.scrollTop = Math.max(0, b.offsetTop - conversa.offsetTop - 8);
    return b;
  }
  const verEscala = mes => ['Abrir a escala', () => { abrirSubpaginaCCI('gerador', 'visualizacao'); definirMesAnoEscala(mes); atualizarMesAnoEscala(); fechar(false); }];
  const soEditor = () => { if (podeEditarSistema()) return false; opcoes('Essa consulta é para Editor ou Administrador.', []); return true; };

  // Serviços (Q), lastros (L) e total por cor até o mês, com a mesma conta de "Quadrinhos e Totais".
  function acumulados(funcao, ateMes) {
    const c = Object.fromEntries(estado.militares.map(m => [m.id, criarContagemQuadrinhoLastro()]));
    obterEscalasHistoricas().filter(e => e.mesAno <= ateMes).forEach(e => obterContagemSeparadaEscala(e, c, funcao));
    aplicarLastrosManuaisResumo(c, funcao);
    return id => obterTotaisQuadrinhoLastro(c[id]);
  }
  // Candidatos a uma vaga, na MESMA ordem da lista de troca da tela "Visualizar Escala":
  // prioridade gravada pelo gerador (ordemTrocaManual), reagrupada pela gravidade da ressalva.
  function candidatos(mes, dia, chave) {
    return comEscala(mes, e => {
      const [a, b] = mes.split('-').map(Number), f = obterFuncaoDaChave(chave), atual = e.dados?.[dia]?.[chave];
      const vizinho = n => { const s = iso(new Date(a, b - 1, dia + n)); return new Set(Object.values((s.slice(0, 7) === mes ? e : obterEscalasHistoricas().find(x => x.mesAno === s.slice(0, 7)))?.dados?.[Number(s.slice(8))] || {}).filter(Boolean).map(String)); };
      const antes = vizinho(-1), depois = vizinho(1), livre = funcaoEmElaboracaoManual(f);
      const base = [...new Set([...(e.ordemTrocaManual?.[dia]?.[chave] || []), ...obterMilitaresParaEscala(f).map(m => m.id)].map(String))]
        .map(id => estado.militares.find(m => mesmo(m.id, id) && m.funcao === f && m.ativo !== false)).filter(m => m && !mesmo(m.id, atual));
      return base.map((m, ordem) => {
        const c = classificarCandidatoTrocaManual(dia, chave, m.id), tem = t => c.violacoes.some(v => v.toLowerCase().includes(t));
        const colado = !livre && (antes.has(String(m.id)) || depois.has(String(m.id))), verm = tem('vermelho seguido'), red = tem('descanso reduzido');
        const grupo = tem('ficaria na 24') || tem('dobraria servi') ? 4 : c.violacaoFolga && !red && !verm ? 3 : red ? 2 : verm ? 1 : 0;
        return { m, ordem, grupo, verm: verm ? 1 : 0, motivos: c.violacoes, nivel: c.impeditivoAbsoluto ? 'impedido' : colado ? 'colado' : c.violacaoFolga ? 'confirmar' : c.violacoes.length ? 'reduzido' : 'apto' };
      }).sort((x, y) => x.grupo - y.grupo || x.verm - y.verm || x.ordem - y.ordem);
    });
  }

  // 1. Quem pode substituir
  function substituir(m, funcao, data) {
    const mes = data.slice(0, 7), dia = Number(data.slice(8)), e = escalaDe(mes);
    if (!e?.dados) return opcoes(`Não há escala gerada para ${mesBR(mes)}.`, []);
    let vagas = Object.entries(e.dados[dia] || {});
    if (m) vagas = vagas.filter(([, id]) => mesmo(id, m.id));
    else if (funcao) vagas = vagas.filter(([k]) => obterFuncaoDaChave(k) === funcao);
    else return opcoes(`Quem vai sair em ${br(data)}?`, vagas.filter(([, id]) => id).map(([k, id]) => [`${nomeDe(id)} (${k})`, () => ocupar(() => substituir(estado.militares.find(x => mesmo(x.id, id)), '', data))]));
    if (!vagas.length) return naoEstaNoDia(m, data);
    const eu = m && ehUsuario(m);
    for (const [chave, id] of vagas) {
      const lista = candidatos(mes, dia, chave), sugeridos = lista.filter(c => !['impedido', 'colado'].includes(c.nivel)), fora = lista.filter(c => ['impedido', 'colado'].includes(c.nivel));
      const aviso = c => c.motivos.length ? c.motivos.join('; ') : 'sem impedimento', p = sugeridos[0], lugar = id ? (eu ? 'no seu lugar' : `no lugar de ${nomeDe(id)}`) : 'na vaga vazia';
      const situacao = !p ? '' : p.nivel === 'apto' ? ' Não há impedimento.' : p.nivel === 'reduzido' ? ` Atenção: ${aviso(p)}.` : ` Mas é uma exceção, que o escalante precisa confirmar: ${aviso(p)}.`;
      cartao(p ? `O próximo ${lugar} em ${brDia(data)}, em ${chave}, seria ${p.m.nome}.${situacao}` : `O SESCI não tem ninguém para sugerir ${lugar} em ${brDia(data)}, em ${chave}.`, [
        ['Depois dele, na ordem', sugeridos.slice(1).map(c => `${c.m.nome}: ${aviso(c)}`)],
        ['Não podem ou não são sugeridos', fora.map(c => `${c.m.nome}: ${semFuturos(c.motivos).join('; ') || aviso(c)}`)],
        ['', lista.length ? ['É a mesma ordem da lista de troca do SESCI, com a escala como está agora. Quem decide é o escalante.'] : ['Não há outro militar ativo nessa função.']]
      ], [verEscala(mes)]);
    }
  }
  function naoEstaNoDia(m, data) {
    const mes = data.slice(0, 7), dias = diasDo(mes, m.id);
    return opcoes(`${m.nome} não está escalado em ${br(data)}. ${dias.length ? `Em ${mesBR(mes)}, ele está nos dias ${dias.join(', ')}.` : `Ele não tem serviço em ${mesBR(mes)}.`}`, []);
  }

  // 2. Por que não foi escalado
  function naoEscalado(m, data) {
    const mes = data.slice(0, 7), dia = Number(data.slice(8)), e = escalaDe(mes);
    if (!e?.dados) return opcoes(`Não há escala gerada para ${mesBR(mes)}.`, []);
    const vagas = Object.entries(e.dados[dia] || {}).filter(([k]) => obterFuncaoDaChave(k) === m.funcao);
    if (!vagas.length) return opcoes(`A função ${m.funcao} não tem escala em ${br(data)}.`, []);
    const [ano, me] = mes.split('-').map(Number);
    for (const [chave, id] of vagas) {
      const reg = String(e.justificativas?.[dia]?.[chave] || ''), mudou = reg.includes('ALTERAÇÃO MANUAL:');
      const alvo = `${m.nome} (${m.saram})`, noRegistro = reg.split('\n').filter(l => l.includes(alvo)).map(l => l.startsWith(alvo + ':') ? l.slice(alvo.length + 1).trim() : semSaram(l));
      const c = m.ativo === false ? null : candidatos(mes, dia, chave).find(x => mesmo(x.m.id, m.id));
      const agora = !c ? [m.ativo === false ? 'Está inativo no cadastro.' : 'Sem dados para conferir.'] : semFuturos(c.motivos).length ? semFuturos(c.motivos).map(maiuscula) : ['Nenhum impedimento.'];
      const cor = comEscala(mes, x => obterCorDiaEscala(x, new Date(ano, me - 1, dia), dia));
      // Conta só serviços tirados antes do dia, na mesma cor e função.
      const antes = x => obterEscalasHistoricas().filter(s => s.mesAno <= mes).reduce((n, s0) => { const s = s0.mesAno === mes ? e : s0, [a, b] = s.mesAno.split('-').map(Number);
        return n + Object.entries(s.dados).filter(([d]) => s.mesAno < mes || Number(d) < dia).reduce((k, [d, v]) => k + (Object.entries(v || {}).some(([ch, i]) => mesmo(i, x) && obterFuncaoContagem(s, d, ch) === m.funcao) && obterCorDiaEscala(s, new Date(a, b - 1, Number(d)), Number(d)) === cor ? 1 : 0), 0); }, 0);
      cartao(`${m.nome} não está escalado em ${brDia(data)}. ${id ? `Em ${chave} está ${nomeDe(id)}.` : `${chave} está vazia.`}`, [
        ['No registro da geração', noRegistro.length ? noRegistro : ['O nome dele não aparece entre os que estavam na vez.']],
        ['Com a escala como está hoje, ele teria', agora],
        [`Serviços ${corDe(cor)} tirados antes desse dia`, id ? [`${m.nome}: ${antes(m.id)}`, `${nomeDe(id)}: ${antes(id)}`] : [`${m.nome}: ${antes(m.id)}`]],
        ['', [`${mudou ? 'Essa vaga teve alteração manual. ' : ''}Lastro e ordem da fila também entram na escolha.`]]
      ], reg ? [['Ver justificativa completa', () => abrirVaga(mes, dia, chave)]] : []);
    }
  }

  // 3. Conferência antes de publicar: "a escala do mês está correta?"
  function conferir(mes) {
    if (soEditor()) return;
    const e = escalaDe(mes), outros = obterEscalasGeradasNaoPublicadas().filter(m => m !== mes && m >= hojeISO().slice(0, 7)).map(m => [`Conferir ${mesBR(m)}`, () => { if (!enviar.disabled) ocupar(() => conferir(m)); }]);
    if (!e?.dados || !Object.keys(e.dados).length) return opcoes(`Não há escala gerada para ${mesBR(mes)}.`, outros);
    const est = obterEstruturaDaEscala(e), [ano, me] = mes.split('-').map(Number), ultimoDia = new Date(ano, me, 0).getDate();
    const qtd = f => est.funcoes.includes(f) ? Number(est.vagas[f] ?? 1) : 0, dias = l => `${l.length === 1 ? 'dia' : 'dias'} ${l.join(', ')}`;
    const vazias = {}, sobras = {}, graves = [], excecoes = [], reduzidos = [], carga = {};
    const semEscala = est.funcoes.filter(f => qtd(f) && !Object.values(e.dados).some(v => Object.entries(v || {}).some(([k, id]) => id && obterFuncaoDaChave(k) === f)));
    comEscala(mes, () => {
      for (let d = 1; d <= ultimoDia; d++) {
        const esperadas = est.funcoes.filter(f => !semEscala.includes(f)).flatMap(f => Array.from({ length: qtd(f) }, (_, n) => `${f} #${n + 1}`));
        for (const [k, id] of Object.entries(e.dados[d] || {})) if (id && !esperadas.includes(k)) (sobras[k] ||= []).push(d);
        for (const k of esperadas) {
          const f = obterFuncaoDaChave(k), id = e.dados[d]?.[k], m = id && estado.militares.find(x => mesmo(x.id, id));
          if (!id) { (vazias[k] ||= []).push(d); continue; }
          (carga[f] ||= {})[id] = (carga[f][id] || 0) + 1;
          // Descanso entre dois serviços do mesmo mês aparece só no segundo dia, para não repetir.
          const v = semFuturos(classificarCandidatoTrocaManual(d, k, id).violacoes).filter(x => !(/(depois|já reservado|antes do próximo bloco)/.test(x) && x.includes(`/${mesBR(mes)}`)));
          if (m && m.ativo === false) v.unshift('militar está inativo no cadastro');
          if (!v.length) continue;
          const destino = !m || v.some(x => /inativo|indispon|duas vezes|outra função|não encontrado|inexistente/.test(x)) ? graves : v.every(x => x.includes('descanso reduzido')) ? reduzidos : excecoes;
          destino.push(`Dia ${d}, ${k}, ${nomeDe(id)}: ${[...new Set(v)].join('; ')}${e.alteracoesManuais?.[d]?.[k] ? ' (colocado manualmente)' : ''}`);
        }
      }
    });
    // O que mudou no cadastro depois que a escala foi gerada.
    const cores = [], estrutura = [], semServico = [];
    for (let d = 1; d <= ultimoDia; d++) {
      const gravada = e.coresDias?.[`${mes}-${dois(d)}`], hoje = obterClassificacaoDia(new Date(ano, me - 1, d));
      if (gravada && gravada !== hoje.cor) cores.push(`Dia ${d}: gerado como ${nomeCor(gravada).toLowerCase()}, mas hoje está classificado como ${nomeCor(hoje.cor).toLowerCase()}${hoje.motivo ? ` (${hoje.motivo})` : ''}`);
    }
    for (const f of [...new Set([...est.funcoes, ...estado.funcoes])]) {
      const agora = estado.funcoes.includes(f) ? Number(estado.vagas[f] ?? 0) : 0;
      if (agora !== qtd(f)) estrutura.push(`${f}: a escala tem ${plural(qtd(f), 'vaga', 'vagas')} por dia, e o cadastro hoje pede ${agora}`);
    }
    for (const f of Object.keys(carga)) for (const m of obterMilitaresParaEscala(f)) if (!carga[f][m.id]) {
      const livres = Array.from({ length: ultimoDia }, (_, i) => `${mes}-${dois(i + 1)}`).filter(s => !labIndisponivel(m.id, s)).length;
      if (livres) semServico.push(`${m.nome} (${f})${livres < ultimoDia ? `: disponível em ${plural(livres, 'dia', 'dias')}` : ''}`);
    }
    const manuais = trocasDoMes(mes).map(x => x.linha), nVazias = Object.values(vazias).reduce((n, l) => n + l.length, 0);
    const distribuicao = Object.entries(carga).map(([f, c]) => {
      const n = obterMilitaresParaEscala(f).map(m => [m.nome, c[m.id] || 0]), max = Math.max(...n.map(x => x[1])), min = Math.min(...n.map(x => x[1]));
      const quem = v => { const q = n.filter(x => x[1] === v).map(x => x[0]); return q.length > 3 ? `${q.length} militares` : q.join(', '); };
      return !n.length ? `${f}: sem militar ativo` : max === min ? `${f}: todos com ${max}` : `${f}: de ${min} (${quem(min)}) a ${max} (${quem(max)})`;
    });
    const junta = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0];
    const conta = (l, um, varios) => l.length ? [plural(l.length, um, varios)] : [];
    const corrigir = [...conta(semEscala, 'função sem escala', 'funções sem escala'), ...(nVazias ? [plural(nVazias, 'vaga vazia', 'vagas vazias')] : []), ...conta(graves, 'serviço com impedimento', 'serviços com impedimento')];
    const revisar = [...conta(excecoes, 'exceção às regras', 'exceções às regras'), ...conta(reduzidos, 'descanso reduzido', 'descansos reduzidos'), ...conta(cores, 'dia com cor diferente', 'dias com cor diferente'), ...conta(estrutura, 'diferença no número de vagas', 'diferenças no número de vagas'), ...conta(Object.keys(sobras), 'vaga fora da estrutura', 'vagas fora da estrutura'), ...conta(semServico, 'militar sem serviço no mês', 'militares sem serviço no mês')];
    const situacao = !e.publicadaEm ? 'Ela ainda não foi publicada.' : e.alteradaAposPublicacaoEm ? 'Ela mudou depois de publicada e precisa ser publicada de novo.' : 'Ela já está publicada.';
    const veredito = corrigir.length ? `A escala de ${mesBR(mes)} ainda precisa de correção: ${junta(corrigir)}.${revisar.length ? ` Também há pontos para revisar: ${junta(revisar)}.` : ''}`
      : revisar.length ? `A escala de ${mesBR(mes)} não tem vaga vazia nem impedimento, mas vale revisar: ${junta(revisar)}.`
      : `Não encontrei vaga vazia, impedimento nem exceção na escala de ${mesBR(mes)}.`;
    cartao(`${veredito} ${situacao}`, [
      ['Corrigir: funções sem escala no mês', semEscala], ['Corrigir: vagas vazias', Object.entries(vazias).map(([k, l]) => `${k}: ${dias(l)}`)], ['Corrigir: serviços com impedimento', graves],
      ['Revisar: exceções às regras', excecoes], ['Revisar: descanso reduzido', reduzidos], ['Revisar: cor do dia mudou depois da geração', cores], ['Revisar: número de vagas mudou depois da geração', estrutura],
      ['Revisar: militar em vaga que não aparece na escala', Object.entries(sobras).map(([k, l]) => `${k}: ${dias(l)}`)], ['Revisar: militares ativos sem serviço no mês', semServico],
      ['Para saber: alterações manuais', manuais], ['Para saber: serviços no mês por função', distribuicao],
      ['', ['Conferi com as regras, as indisponibilidades e o cadastro de hoje. A decisão de publicar é do escalante.']]
    ], [verEscala(mes), ...outros]);
  }
  // "A escala do mês está correta?", "tem vaga vazia?", "posso publicar?": reconhecidas aqui, sem depender da IA.
  function entenderConferir(texto) {
    const t = norm(texto).replace(/[?!.,]/g, ' ');
    if (/\b(como|por ?que|porque|pq|onde|justa|quem)\b/.test(t) || acharMilitares(t).length) return null;
    const escala = /\bescalas?\b/.test(t), verbo = /\b(confer\w+|confir\w+|revis\w+|verifi\w+|valid\w+|chec\w+|analis\w+)\b/.test(t);
    const estado_ = /\b(cert[ao]s?|corret[ao]s?|ok|pronta|completa|em ordem|fechada)\b/.test(t), erro = /\b(erros?|errad\w+|problemas?|furos?|buracos?|discrepanci\w+|pendenci\w+|inconsistenci\w+|falhas?|falta\w*)\b/.test(t);
    const vaga = /\b(vagas?|dias?)\b.*\b(vazi\w+|abert\w+|sem (ninguem|militar|gente)|falta\w*|em branco|preench\w+|descobert\w+)\b/.test(t) || /\b(vazi\w+|falta\w*|sobr\w+)\b.*\bvagas?\b/.test(t), publicar = /\b(posso|pode|podemos|da para|da pra|pronta para|pronta pra|antes de)\b.*\bpublic\w+/.test(t);
    if (!(vaga || publicar || (escala && (verbo || estado_ || erro))) || /\b(regras?|ferias|csv|eventual|eventuais|missao)\b/.test(t)) return null;
    const d = lerData(t); let mes = d.mes;
    if (!d.mesDito && /\b(proximo mes|mes que vem|mes seguinte)\b/.test(t)) { const h = new Date(); mes = iso(new Date(h.getFullYear(), h.getMonth() + 1, 1)).slice(0, 7); }
    return { acao: 'conferir', mes };
  }

  // 4. Consultas rápidas
  function proximos(m) {
    const hoje = hojeISO(), l = [];
    for (const mes of mesesComEscala().filter(x => x >= hoje.slice(0, 7))) for (const d of diasDo(mes, m.id)) {
      const s = `${mes}-${dois(d)}`; if (s >= hoje) l.push(`${s === hoje ? 'Hoje, ' : ''}${brDia(s)}: ${vagasDoDia(mes, d).filter(([, id]) => mesmo(id, m.id)).map(([k]) => k).join(', ')}`);
    }
    const fim = mesesComEscala().at(-1);
cartao(l.length ? `Próximo serviço de ${m.nome}: ${l[0]}.` : `${m.nome} não tem serviço marcado de hoje em diante${fim ? `, na escala gerada até ${mesBR(fim)}` : ''}.`, [['Depois desse', l.slice(1, 6)]]);
  }
  function equipe(data) {
    const v = vagasDoDia(data.slice(0, 7), Number(data.slice(8)));
    if (!escalaDe(data.slice(0, 7))?.dados) return opcoes(`Não há escala gerada para ${mesBR(data.slice(0, 7))}.`, []);
    cartao(v.length ? `De serviço em ${brDia(data)}:` : `Ninguém está escalado em ${br(data)}.`, [['', v.map(([k, id]) => `${k}: ${nomeDe(id)}`)]], v.length && podeEditarSistema() ? [['Texto para o WhatsApp', () => textoEquipe(data)]] : []);
  }
  // Quadrinhos = serviços tirados. Só soma o lastro quando a pergunta fala em total ou lastro.
  const lerBase = t => /\btota(l|is)\b|\bsoma\w*|acumulad/.test(t) || (/lastro/.test(t) && /quadrinho/.test(t)) ? 'total' : /lastro/.test(t) ? 'lastros' : 'quadrinhos';
  // "Quem tem mais quadrinhos vermelhos na função X?": reconhecida aqui, sem depender da IA.
  function entenderRanking(texto) {
    const t = norm(texto), cor = obterCoresServico().find(c => new RegExp(`\\b${norm(c.nome).replace(/[^a-z0-9 ]/g, '')}s?\\b`).test(t));
    if (/\bcomo (faco|posso|vejo|mudo|que)\b/.test(t) || !/\b(quem|qual|quais)\b/.test(t) || !/\b(quadrinhos?|lastros?|servicos?)\b/.test(t) && !cor) return null;
    const m = /\b(?:tem|tirou|esta com|teve|possui)\s+(?:o |a |os |as )?(mais|menos|maior|menor)\b/.exec(t);
    if (!m || /\bdia \d|\d{1,2}\/\d|\b(neste|nesse|deste|desse|no) mes\b/.test(t) || new RegExp(`\\b(${MESES.join('|')})\\b`).test(t)) return null;
    return { acao: 'ranking', funcao: funcaoCitada(texto) || undefined, cor: cor?.nome, ordem: /mais|maior/.test(m[1]) ? 'mais' : 'menos', base: lerBase(t) };
  }
  function ranking(funcao, cor, ordem, base = 'quadrinhos') {
    if (!funcao) return opcoes('De qual função?', estado.funcoes.map(f => [f, () => ocupar(() => ranking(f, cor, ordem, base))]));
    const mes = mesAberto(), q = acumulados(funcao, mes), mais = ordem === 'mais';
    const conta = id => { const t = q(id), x = cor ? t.porCor[cor] || {} : Object.values(t.porCor).reduce((a, y) => ({ quadrinhos: a.quadrinhos + y.quadrinhos, lastros: a.lastros + y.lastros }), { quadrinhos: 0, lastros: 0 }), Q = x.quadrinhos || 0, L = x.lastros || 0; return { Q, L, v: base === 'total' ? Q + L : base === 'lastros' ? L : Q }; };
    const l = obterMilitaresParaEscala(funcao).map(m => ({ m, ...conta(m.id) })).sort((a, b) => (a.v - b.v) * (mais ? -1 : 1));
    if (!l.length) return opcoes(`Não há militar ativo em ${funcao}.`, []);
    const nome = n => (base === 'total' ? 'no total (quadrinhos + lastros)' : (n === 1 ? base.slice(0, -1) : base)) + (cor ? ` ${base === 'total' ? 'de cor ' + nomeCor(cor).toLowerCase() : corDe(cor, n)}` : ''), topo = l.filter(x => x.v === l[0].v);
    const junta = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a.at(-1) : a[0];
    cartao(topo.length === l.length && l.length > 1 ? `Em ${funcao}, todos estão iguais: ${l[0].v} ${nome(l[0].v)}.` : `Em ${funcao}, quem tem ${mais ? 'mais' : 'menos'} ${topo.length > 1 ? 'são' : 'é'} ${junta(topo.map(x => x.m.nome))}: ${l[0].v} ${nome(l[0].v)}${topo.length > 1 ? ' cada' : ''}.`, [
      ['Todos, na ordem', l.map(x => `${x.m.nome}: ${base === 'total' ? `${x.v} (${x.Q} + ${plural(x.L, 'lastro', 'lastros')})` : x.v}${base === 'quadrinhos' && x.L ? ` (+ ${plural(x.L, 'lastro', 'lastros')})` : ''}`)],
      ['', [`Contado até ${mesBR(mes)}, o mês aberto na tela${cor ? '' : ', somando todas as cores'}. Só militares ativos.`]]
    ], [['Abrir Quadrinhos e Totais', () => irPara('gerador/quadrinhos')]]);
  }

  // 5. Indisponibilidade por frase: só preenche o formulário; quem registra é o escalante.
  function indisponibilidade(m, inicio, fim, motivo) {
    if (soEditor()) return;
    if (!inicio) return opcoes(`Qual é o período de ${m.nome}? Exemplo: "${m.nome} de férias de 10/01 a 25/01".`, []);
    fim = fim || inicio;
    if (fim < inicio) return opcoes('A data final ficou antes da inicial. Escreva o período de novo, com o ano.', []);
    const alvo = labNormalizarNomeTipo(motivo), tipo = alvo ? labUnificarTiposPadrao(labConfig().tipos).find(t => labNormalizarNomeTipo(t.nome) === alvo) : null;
    const dias = servicosNoPeriodo(m, inicio, fim).map(x => `${brDia(x.data)}: ${x.chave}`), passado = inicio < hojeISO();
    cartao(`${m.nome}, de ${br(inicio)} a ${br(fim)}${motivo ? `, motivo: ${motivo}` : ''}.`, [
      ['Já está escalado nesse período', dias],
      ['', [passado ? 'O SESCI não aceita indisponibilidade com data que já passou.' : `Vou só preencher o formulário. Confira${tipo ? '' : ', escolha o tipo'} e toque em Registrar.`]]
    ], passado ? [] : [['Preencher o formulário', () => {
      abrirSubpaginaCCI('indisponibilidades', 'periodo');
      const g = id => document.getElementById(id);
      renderizarFuncoesIndisponibilidade(); g('indispFuncao').value = m.funcao; renderizarMilitaresIndisponibilidade(); g('indispMilitar').value = m.id;
      labAtualizarCamposIndisp(); if (tipo) { g('labTipoIndisp').value = tipo.id; labAtualizarCamposIndisp(); }
      g('indispInicio').value = inicio; atualizarLimitesDatasIndisponibilidade(); g('indispFim').value = fim; g('indispMotivo').value = motivo || '';
      fechar(false); g('formIndisponibilidade').scrollIntoView({ block: 'center' });
    }]]);
  }
  function servicosNoPeriodo(m, inicio, fim) {
    const l = [];
    for (const mes of mesesComEscala()) for (const d of diasDo(mes, m.id)) { const data = `${mes}-${dois(d)}`; if (data >= inicio && data <= fim) for (const [chave, id] of vagasDoDia(mes, d)) if (mesmo(id, m.id)) l.push({ data, mes, dia: d, chave }); }
    return l;
  }

  // 6. Texto para o WhatsApp: o escalante revisa e envia.
  function texto(titulo, conteudo) {
    const b = balao('assistant', titulo), t = el('textarea', { className: 'ajuda-texto', value: conteudo, rows: Math.min(10, conteudo.split('\n').length + 2) });
    t.setAttribute('aria-label', 'Texto para revisar');
    const copiar = el('button', { type: 'button', className: 'ajuda-ir' }, 'Copiar texto');
    copiar.onclick = async () => { try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); } copiar.textContent = 'Copiado'; setTimeout(() => { copiar.textContent = 'Copiar texto'; }, 2000); };
    const zap = el('button', { type: 'button', className: 'ajuda-ir' }, 'Abrir no WhatsApp');
    zap.onclick = () => { const n = window.open('https://wa.me/?text=' + encodeURIComponent(t.value), '_blank'); if (n) n.opener = null; };
    b.append(t, copiar, zap); conversa.scrollTop = conversa.scrollHeight;
  }
  const textoEquipe = data => texto('Revise antes de enviar:', `*Equipe de serviço, ${brDia(data)}*\n${vagasDoDia(data.slice(0, 7), Number(data.slice(8))).map(([k, id]) => `${k.replace(/ #1$/, '')}: ${nomeDe(id)}`).join('\n')}`);
  function textoPublicada(mes) {
    const e = escalaDe(mes);
    if (!e?.publicadaEm) return opcoes(`A escala de ${mesBR(mes)} ainda não foi publicada. Publique antes de avisar.`, []);
    if (e.alteradaAposPublicacaoEm) return opcoes(`A escala de ${mesBR(mes)} mudou depois de publicada. Publique de novo antes de avisar.`, []);
    texto('Revise antes de enviar:', `*Escala de serviço de ${mesBR(mes)} publicada*\nConsulte em: ${LINK_PUBLICO}`);
  }
  const textoTroca = x => texto('Revise antes de enviar:', `*Alteração na escala de serviço*\nData: ${brDia(x.data)}\nFunção: ${x.chave.replace(/ #1$/, '')}\nSai: ${x.sai}\nEntra: ${x.entra}`);
  function whatsapp(data, m) {
    if (soEditor()) return;
    const mes = data ? data.slice(0, 7) : mesAberto();
    const trocas = trocasDoMes(mes).filter(x => (!data || x.data === data) && (!m || mesmo(x.idAtual, m.id) || x.sai === m.nome)).reverse().slice(0, 6);
    opcoes('Qual aviso você quer?', [[`Escala de ${mesBR(mes)} publicada`, () => textoPublicada(mes)], ...[data || hojeISO()].filter(d => vagasDoDia(d.slice(0, 7), Number(d.slice(8))).length).map(d => [`Equipe de ${br(d)}`, () => textoEquipe(d)]),
      ...trocas.map(x => [`Troca de ${br(x.data)}: entra ${x.entra}`, () => textoTroca(x)])]);
  }

  // 7. O que mudou no mês e por quem
  function trocasDoMes(mes) {
    const e = escalaDe(mes), l = [], tipos = { troca: 'troca', puxado: 'puxado', outros: 'outra alteração', elaboracao_manual: 'preenchimento manual' };
    for (const [d, v] of Object.entries(e?.alteracoesManuais || {})) for (const [chave, a] of Object.entries(v || {})) {
      const bloco = String(e.justificativas?.[d]?.[chave] || '').split('ALTERAÇÃO MANUAL:').at(-1), campo = r => semSaram((r.exec(bloco) || [])[1] || '').replace(/\.$/, '').trim();
      if (a?.tipo === 'elaboracao_manual' && /Elaboração manual inicial/.test(bloco)) continue; // montagem normal da escala manual
      const idAtual = e.dados?.[d]?.[chave], sai = campo(/Militar original\/substituído: (.*)/) || 'não registrado', por = campo(/Responsável pela alteração: (.*)/), entra = idAtual ? nomeDe(idAtual) : 'vaga vazia';
      l.push({ data: `${mes}-${dois(d)}`, chave, idAtual, sai, entra, quando: a?.dataHora || '', linha: `Dia ${d}, ${chave}: sai ${sai}, entra ${entra} (${tipos[a?.tipo] || a?.tipo || 'alteração'}${por ? `, por ${por}` : ''})` });
    }
    return l.sort((a, b) => a.quando.localeCompare(b.quando));
  }
  async function mudancas(mes) {
    if (soEditor()) return;
    const t = trocasDoMes(mes); let sistema = [], nota = [];
    if (obterPerfilAtual() === 'administrador') {
      const espera = balao('assistant', 'Consultando a auditoria...'), minha = rodada;
      try {
        const r = (await executarAppsScript('listarAuditoria', tokenSessao, 100))?.registros || [], c = {};
        r.filter(x => x.acao !== 'login_sucesso' && iso(new Date(x.dataHora)).startsWith(mes)).forEach(x => { const k = `${x.usuario?.nome || 'Usuário'}: ${formatarAcaoAuditoria(x.acao)}`; c[k] = (c[k] || 0) + 1; });
        sistema = Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} (${plural(n, 'vez', 'vezes')})`);
        nota = ['A auditoria traz os 100 registros mais recentes, pela data em que a ação foi feita.'];
      } catch (e) { console.error('Ajuda:', e); nota = ['Não consegui ler a auditoria do sistema agora.']; }
      if (minha !== rodada) return; espera.remove();
    }
    cartao(t.length ? `Alterações manuais na escala de ${mesBR(mes)}:` : `Não há alteração manual registrada na escala de ${mesBR(mes)}.`, [['', t.map(x => x.linha)], [`Ações no sistema em ${mesBR(mes)}`, sistema], ['', nota]]);
  }

  // 8. Simulação de saída
  function simular(m, inicio, fim) {
    if (soEditor()) return;
    if (!inicio) return opcoes(`Em qual período ${m.nome} sairia? Exemplo: "se ${m.nome} sair de 10/01 a 25/01".`, []);
    fim = fim || inicio;
    if (fim < inicio) return opcoes('A data final ficou antes da inicial. Escreva o período de novo, com o ano.', []);
    const semNinguem = [], ressalva = [], ok = [], faltam = [];
    for (const x of servicosNoPeriodo(m, inicio, fim)) {
      const c = candidatos(x.mes, x.dia, x.chave), n = k => c.filter(y => k.includes(y.nivel)).map(y => y.m.nome), aptos = n(['apto']), com = n(['reduzido', 'confirmar']), l = `${brDia(x.data)}, ${x.chave}`;
      if (aptos.length) ok.push(`${l}: ${plural(aptos.length, 'apto', 'aptos')} (${aptos.slice(0, 4).join(', ')}${aptos.length > 4 ? '...' : ''})`);
      else if (com.length) ressalva.push(`${l}: ${com.slice(0, 4).join(', ')}${com.length > 4 ? '...' : ''}`); else semNinguem.push(l);
    }
    for (let d = dataDe(inicio.slice(0, 7) + '-01'); iso(d) <= fim && faltam.length < 12; d.setMonth(d.getMonth() + 1)) { const k = iso(d).slice(0, 7); if (!escalaDe(k)?.dados) faltam.push(mesBR(k)); }
    const total = semNinguem.length + ressalva.length + ok.length;
    cartao(`Se ${m.nome} sair de ${br(inicio)} a ${br(fim)}, ${total ? `${total === 1 ? 'fica 1 serviço' : `ficam ${total} serviços`} para cobrir:` : 'nenhum serviço já gerado fica descoberto.'}`, [
      ['Sem ninguém sugerido pelo SESCI', semNinguem], ['Só com descanso reduzido ou exceção', ressalva], ['Com substituto apto', ok],
      ['', [...(total > 1 ? ['Cada dia foi analisado sozinho: cobrir um pode tirar o mesmo militar de outro.'] : []), ...(faltam.length ? [`Ainda sem escala gerada: ${faltam.join(', ')}.`] : []), 'É só uma simulação, nada foi alterado.']]
    ]);
  }

  // Recebe o que a IA entendeu e executa. Nada aqui grava.
  const soNumero = v => String(v ?? '').replace(/\D/g, '').replace(/^0+/, '');
  const ehUsuario = m => !!soNumero(usuarioLogado?.saram) && soNumero(m.saram) === soNumero(usuarioLogado.saram);
  // Sem o dia: oferece os próximos serviços do militar.
  function escolherDia(m, seguir) {
    const l = mesesComEscala().flatMap(mes => diasDo(mes, m.id).map(d => `${mes}-${dois(d)}`)).filter(d => d >= hojeISO()).slice(0, 8);
    return opcoes(l.length ? `De qual serviço de ${m.nome}?` : `${m.nome} não tem serviço marcado de hoje em diante.`, l.map(d => [brDia(d), () => ocupar(() => seguir(d))]));
  }
  // "Quem seria puxado no meu lugar dia 20?": reconhecida aqui, sem depender da IA.
  function entenderTroca(texto) {
    const t = norm(texto);
    if (/\bcomo (faco|posso|que|mudo|troco|vejo)\b/.test(t) || !/\b(quem|qual)\b/.test(t)) return null;
    if ((t.match(/\b\d{1,2}\/\d{1,2}\b/g) || []).length > 1 || /\bdias? \d{1,2} (a|ate) /.test(t)) return null; // período: é simulação
    const lugar = /\b(no|em|pro|para o|ao) (meu |seu |nosso )?lugar\b|\bsubstitu\w*|\b(me|o|a) cobr\w+|\bcobr\w+ (o|a|eu|me|meu)\b|\bse (eu|o|a)\b.*\b(sai\w*|falt\w+|nao (for|puder|tir\w+)|troc\w+)\b/.test(t);
    if (!lugar || /\b(foi|foram) (puxad|trocad|substituid|escalad)/.test(t)) return null;
    const achados = acharMilitares(t), d = lerData(t), eu = !achados.length && /\b(eu|me|meu|mim|minha)\b/.test(t);
    if (!achados.length && !eu) return null;
    return { nome: eu ? 'eu' : achados.length === 1 ? achados[0].nome : '', achados, data: d.dia === null ? '' : `${d.mes}-${dois(d.dia)}` };
  }
  function escolherMilitar(nome, seguir) {
    if (/^(eu|mim|meu|me|minha|comigo)$/.test(norm(nome).trim())) {
      const porNome = usuarioLogado?.nome ? acharMilitares(`o ${norm(usuarioLogado.nome)}`) : [];
      const eu = estado.militares.find(ehUsuario) || (porNome.length === 1 ? porNome[0] : null);
      return eu ? seguir(eu) : opcoes('Não encontrei você no cadastro de militares pelo SARAM nem pelo nome do login. Repita a pergunta com o nome no lugar de "eu".', []);
    }
    const l = nome ? acharMilitares(`o ${norm(nome)}`) : [];
    if (l.length === 1) return seguir(l[0]);
    return opcoes(!nome ? 'De qual militar? Escreva o nome na pergunta.' : l.length ? 'Encontrei mais de um militar com esse nome. Qual deles?' : `Não encontrei "${nome}" no cadastro de militares.`, l.slice(0, 8).map(m => [`${m.nome} (${m.funcao})`, () => ocupar(() => seguir(m))]));
  }
  function executar(a) {
    const hoje = hojeISO(), ini = a.inicio || '', mes = a.mes || (ini ? ini.slice(0, 7) : mesAberto()), f = a.funcao ? estado.funcoes.find(x => norm(x) === norm(a.funcao)) || funcaoCitada(a.funcao) || '' : '';
    const cor = a.cor ? (obterCoresServico().find(c => norm(c.id) === norm(a.cor) || norm(c.nome) === norm(a.cor)) || {}).id || '' : '';
    const comDia = seguir => ini ? seguir(ini) : opcoes('De qual dia? Escreva a data na pergunta, como 20/01.', []);
    switch (a.acao) {
      case 'substituir': return a.militar ? escolherMilitar(a.militar, m => ini ? substituir(m, '', ini) : escolherDia(m, d => substituir(m, '', d))) : comDia(d => substituir(null, f, d));
      case 'explicar': return escolherMilitar(a.militar, m => responderEscala({ militares: [m], mes, dia: ini ? Number(ini.slice(8)) : null }));
      case 'conferir': return conferir(mes);
      case 'proximo': return escolherMilitar(a.militar || 'eu', proximos);
      case 'equipe': return equipe(ini || hoje);
      case 'ranking': return ranking(f, cor, a.ordem, a.base);
      case 'indisponibilidade': return escolherMilitar(a.militar, m => indisponibilidade(m, ini, a.fim, a.motivo));
      case 'whatsapp': return a.militar ? escolherMilitar(a.militar, m => whatsapp(ini, m)) : whatsapp(ini, null);
      case 'mudancas': return mudancas(mes);
      case 'simular': return escolherMilitar(a.militar, m => simular(m, ini, a.fim));
      default: return opcoes('Não consegui fazer essa consulta. Tente perguntar de outro jeito.', []);
    }
  }

  // O histórico guarda a consulta no MESMO formato que a IA deve responder: se ela repetir, o app executa.
  function anotar(pergunta, acao) { mensagens = [...mensagens, { role: 'user', content: semSaram(pergunta) }, { role: 'assistant', content: 'ACAO: ' + semSaram(JSON.stringify(acao)) }].slice(-6); }
  async function perguntar() {
    const texto = campo.value.trim();
    if (!texto || enviar.disabled) return;
    const minha = rodada;
    $('ajudaSugestoes')?.remove();
    balao('user', texto); campo.value = '';
    const troca = entenderTroca(texto);
    if (troca) {
      if (troca.achados.length > 1 && troca.data) {
        const doDia = troca.achados.filter(m => diasDo(troca.data.slice(0, 7), m.id).includes(Number(troca.data.slice(8))));
        if (doDia.length === 1) troca.achados = doDia;
      }
      const seguir = m => troca.data ? substituir(m, '', troca.data) : escolherDia(m, d => substituir(m, '', d));
      ultimo = null; anotar(texto, { acao: 'substituir', militar: troca.nome || undefined, inicio: troca.data || undefined });
      return ocupar(() => troca.achados.length > 1 ? opcoes('Encontrei mais de um militar com esse nome. Qual deles?', troca.achados.slice(0, 8).map(m => [`${m.nome} (${m.funcao})`, () => ocupar(() => seguir(m))])) : troca.achados.length ? seguir(troca.achados[0]) : escolherMilitar('eu', seguir));
    }
    const rank = entenderRanking(texto);
    if (rank) { ultimo = null; anotar(texto, rank); return ocupar(() => executar(rank)); }
    const conf = entenderConferir(texto);
    if (conf) { ultimo = null; anotar(texto, conf); return ocupar(() => executar(conf)); }
    const escala = entenderEscala(texto);
    if (escala) {
      const [m] = escala.militares;
anotar(texto, { acao: 'explicar', militar: m?.nome, inicio: escala.dia ? `${escala.mes}-${dois(escala.dia)}` : undefined });
      return ocupar(() => responderEscala(escala));
    }
    ultimo = null; enviar.disabled = true;
    const espera = balao('assistant', 'Um momento...');
    try {
      const envio = [...mensagens, { role: 'user', content: semSaram(texto) }].slice(-5);
      const d = await chamar({ mensagens: envio, telas: lerTelas(), contexto: { hoje: hojeISO(), mesAberto: mesAberto(), funcoes: estado.funcoes, cores: obterCoresServico().map(c => c.nome) } });
      if (minha !== rodada) return;
      if (d.acao) {
        espera.remove();
        const dito = norm([...mensagens.filter(m => m.role === 'user').map(m => m.content), texto].join(' '));
        if (d.acao.cor && !dito.includes(norm(d.acao.cor).slice(0, 4))) delete d.acao.cor; // cor que ninguém pediu
        if (d.acao.acao === 'ranking') d.acao.base = lerBase(norm(texto));
        anotar(texto, d.acao);
        try { await executar(d.acao); }
        catch (e) { console.error('Ajuda:', e); balao('erro', 'Não consegui consultar a escala. Tente novamente.'); }
        return;
      }
      mensagens = [...envio, { role: 'assistant', content: d.resposta }];
      espera.remove();
      const b = balao('assistant', d.resposta);
      if (d.tela) {
        const f = d.tela === 'vagas/regras' && podeEditarSistema() ? funcaoCitada(texto) : null;
        if (f) b.append(el('div', { className: 'ajuda-regra' }, regraAtual(f)));
        const ir = el('button', { type: 'button', className: 'ajuda-ir' }, 'Abrir esta tela');
        ir.onclick = () => irPara(d.tela, f); b.append(ir);
      }
      if (d.imagens?.length) mostrarImagens(b, d.imagens, d.titulo);
      b.scrollIntoView({ block: 'nearest' });
    } catch (e) {
      if (minha !== rodada) return;
      console.error('Ajuda:', e.message); espera.remove();
      balao('erro', e.conhecido ? e.message : 'Não foi possível falar com a ajuda. Verifique a internet e tente novamente.');
      campo.value = texto;
    } finally { if (minha === rodada) enviar.disabled = false; }
  }
  function fechar(focar = true) { painel.hidden = true; abrir.setAttribute('aria-expanded', 'false'); if (focar) abrir.focus({ preventScroll: true }); }
  abrir.onclick = () => {
    if (!painel.hidden) return fechar();
    if (!conversa.childElementCount) iniciar();
    painel.hidden = false; abrir.setAttribute('aria-expanded', 'true'); campo.focus();
  };
  // No celular, abrir o menu lateral fecha a ajuda para um não cobrir o outro.
  document.querySelector('.cci-mobile')?.addEventListener('click', () => { if (!painel.hidden) fechar(false); });
  $('ajudaFechar').onclick = () => fechar();
  painel.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  $('ajudaForm').addEventListener('submit', e => { e.preventDefault(); perguntar(); });

  // Só aparece para Editor e Administrador dentro do sistema; ao sair, a conversa é apagada.
  const sistema = document.getElementById('sistemaPrincipal');
  const acompanharLogin = () => {
    const dentro = !sistema.classList.contains('hidden');
    const liberado = dentro && ['editor', 'administrador'].includes(obterPerfilAtual());
    lugar.style.display = liberado ? '' : 'none';
    if (!liberado) { fechar(false); $('ajudaAmpliada')?.remove(); conversa.textContent = ''; mensagens = []; ultimo = null; rodada++; }
  };
  new MutationObserver(acompanharLogin).observe(sistema, { attributes: true, attributeFilter: ['class'] });
  acompanharLogin();
})();
