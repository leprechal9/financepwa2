// BANCO DE DADOS (LOCALSTORAGE)
let dados = JSON.parse(localStorage.getItem('fin_master_v3')) || [];
let categorias = JSON.parse(localStorage.getItem('fin_cats_v3')) || [
    { emoji: "💰", nome: "Salário" }, 
    { emoji: "🛒", nome: "Mercado" }, 
    { emoji: "🍟", nome: "Alimentação" },
    { emoji: "🏠", nome: "Moradia" },
    { emoji: "🚗", nome: "Transporte" }
];
let metas = JSON.parse(localStorage.getItem('fin_metas_v3')) || [];
let chart;

// FORMATADOR DE MOEDA
const formatarR$ = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// --- NAVEGAÇÃO ---
function mostrarTela(t) {
    document.querySelectorAll('.tela').forEach(el => el.classList.add('hidden'));
    const telaAlvo = document.getElementById('tela-' + t);
    if(telaAlvo) telaAlvo.classList.remove('hidden');
    
    document.querySelectorAll('.nav-link').forEach(btn => {
        btn.classList.remove('active');
        if(btn.id === 'nav-' + t) btn.classList.add('active');
    });

    if(t === 'dashboard') render();
    if(t === 'metas') {
        // Atualiza o formulário de metas para incluir o campo "Já tenho"
        atualizarFormMeta();
        renderMetas();
    }
    if(t === 'config') renderCategorias();
    
    atualizarSelects();
    window.scrollTo(0,0);
}

// --- LANÇAMENTOS ---
function salvar(tipo) {
    const p = tipo === 'entrada' ? 'ent' : 'sai';
    const v = document.getElementById(`v-${p}`);
    const d = document.getElementById(`d-${p}`);
    const c = document.getElementById(`cat-${p}`);

    if(!v.value || !d.value) return alert("Preencha o valor e a descrição!");

    dados.push({
        id: Date.now(),
        tipo: tipo,
        desc: d.value,
        val: parseFloat(v.value),
        cat: c.value,
        mes: new Date().getMonth()
    });

    localStorage.setItem('fin_master_v3', JSON.stringify(dados));
    v.value = ""; d.value = "";
    mostrarTela('dashboard');
}

// --- SISTEMA DE METAS (ATUALIZADO) ---

// Injeta o novo campo no formulário quando abrir a tela de metas
function atualizarFormMeta() {
    const container = document.querySelector('#tela-metas .card-form');
    if (container) {
        container.innerHTML = `
            <input type="text" id="meta-nome" placeholder="Nome da Meta (Ex: Viagem)">
            <input type="number" id="meta-valor" placeholder="Quanto precisa juntar (R$)">
            <input type="number" id="meta-ja-tenho" placeholder="Quanto já tem guardado (R$)" value="0">
            <button onclick="salvarMeta()" class="btn-confirm" style="background: var(--primary);">CRIAR NOVA META</button>
        `;
    }
}

function salvarMeta() {
    const nome = document.getElementById('meta-nome');
    const valorAlvo = document.getElementById('meta-valor');
    const valorAtual = document.getElementById('meta-ja-tenho');

    if(!nome.value || !valorAlvo.value) return alert("Preencha os campos obrigatórios!");

    metas.push({
        id: Date.now(),
        nome: nome.value,
        valor: parseFloat(valorAlvo.value),
        atual: parseFloat(valorAtual.value) || 0 
    });

    localStorage.setItem('fin_metas_v3', JSON.stringify(metas));
    renderMetas();
    alert("Meta registrada! 🎯");
}

function renderMetas() {
    const lista = document.getElementById('lista-metas');
    if(!lista) return;
    lista.innerHTML = "";

    if(metas.length === 0) {
        lista.innerHTML = "<p style='text-align:center; opacity:0.5; padding:20px;'>Nenhuma meta ativa.</p>";
        return;
    }

    metas.forEach(m => {
        const progresso = Math.min((m.atual / m.valor) * 100, 100).toFixed(1);
        const falta = m.valor - m.atual;
        
        lista.innerHTML += `
            <div class="card-form" style="margin-bottom: 12px; border-left: 4px solid var(--primary);">
                <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                    <strong>${m.nome}</strong>
                    <span>${progresso}%</span>
                </div>
                <div style="font-size: 0.8rem; margin-bottom: 8px; opacity: 0.8;">
                    ${formatarR$(m.atual)} de ${formatarR$(m.valor)}
                </div>
                <div class="progress-bar-bg" style="background: var(--border); height:8px;">
                    <div class="progress-bar-fill" style="width: ${progresso}%; background: var(--primary);"></div>
                </div>
                <div style="display:flex; justify-content:space-between; margin-top:8px; align-items: center;">
                    <small>${falta <= 0 ? '✅ Meta Atingida!' : 'Falta ' + formatarR$(falta)}</small>
                    <button onclick="excluirMeta(${m.id})" style="background:none; border:none; color:var(--danger); cursor:pointer; font-size:0.7rem; font-weight:bold;">REMOVER</button>
                </div>
            </div>`;
    });
}

function excluirMeta(id) {
    if(confirm("Deseja apagar esta meta?")) {
        metas = metas.filter(m => m.id !== id);
        localStorage.setItem('fin_metas_v3', JSON.stringify(metas));
        renderMetas();
    }
}

// --- CATEGORIAS ---
function atualizarSelects() {
    const html = categorias.map(c => `<option value="${c.emoji}">${c.emoji} ${c.nome}</option>`).join('');
    ['cat-ent', 'cat-sai'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.innerHTML = html;
    });
}

function addCategoria() {
    const e = document.getElementById('nova-cat-emoji');
    const n = document.getElementById('nova-cat-nome');
    if(!e.value || !n.value) return;

    categorias.push({ emoji: e.value, nome: n.value });
    localStorage.setItem('fin_cats_v3', JSON.stringify(categorias));
    e.value = ""; n.value = "";
    renderCategorias();
    atualizarSelects();
}

function renderCategorias() {
    const lista = document.getElementById('lista-categorias');
    if(!lista) return;
    lista.innerHTML = categorias.map((c, i) => `
        <div class="item-transacao" style="margin-top:5px">
            <span>${c.emoji} ${c.nome}</span>
            <i class="fas fa-times" onclick="removerCat(${i})" style="color:var(--danger); cursor:pointer"></i>
        </div>`).join('');
}

function removerCat(i) {
    categorias.splice(i, 1);
    localStorage.setItem('fin_cats_v3', JSON.stringify(categorias));
    renderCategorias();
    atualizarSelects();
}

// --- DASHBOARD ---
function render() {
    const lista = document.getElementById('lista');
    const filtro = document.getElementById('filtro-mes').value;
    let e = 0, s = 0;
    lista.innerHTML = "";

    const filtrados = dados.filter(d => filtro === "todos" || d.mes == filtro);
    
    filtrados.sort((a,b) => b.id - a.id).forEach(d => {
        if(d.tipo === 'entrada') e += d.val; else s += d.val;
        lista.innerHTML += `
            <div class="item-transacao">
                <div style="display:flex; align-items:center; gap:10px">
                    <span style="font-size:1.2rem">${d.cat}</span>
                    <div><b>${d.desc}</b><br><small style="opacity:0.6">${new Date(d.id).toLocaleDateString()}</small></div>
                </div>
                <div style="text-align:right">
                    <strong style="color:${d.tipo==='entrada'?'var(--success)':'var(--danger)'}">
                        ${d.tipo==='entrada'?'+':'-'} ${formatarR$(d.val)}
                    </strong>
                    <br><i class="fas fa-trash" onclick="deletarItem(${d.id})" style="font-size:0.7rem; color:gray; cursor:pointer"></i>
                </div>
            </div>`;
    });

    document.getElementById('tot-ent').innerText = formatarR$(e);
    document.getElementById('tot-sai').innerText = formatarR$(s);
    document.getElementById('tot-saldo').innerText = formatarR$(e - s);
    
    const perc = e > 0 ? Math.min((s / e) * 100, 100) : 0;
    const barra = document.getElementById('barra-progresso');
    if(barra) barra.style.width = perc + "%";
    
    atualizarGrafico(e, s);
}

function deletarItem(id) {
    if(confirm("Remover este lançamento?")) {
        dados = dados.filter(d => d.id !== id);
        localStorage.setItem('fin_master_v3', JSON.stringify(dados));
        render();
    }
}

function atualizarGrafico(e, s) {
    const ctx = document.getElementById('meuGrafico').getContext('2d');
    if(chart) chart.destroy();
    
    chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Ganhos', 'Gastos'],
            datasets: [{ data: [e, s], backgroundColor: ['#10b981', '#f43f5e'], borderWidth: 0 }]
        },
        options: { 
            maintainAspectRatio: false, 
            cutout: '75%',
            plugins: { legend: { position: 'bottom', labels: { color: document.body.classList.contains('dark-mode') ? '#fff' : '#000' } } } 
        }
    });
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    render();
}

function limparTudo() {
    if(confirm("Apagar todos os dados?")) {
        localStorage.clear();
        location.reload();
    }
}

window.onload = () => {
    const meses = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
    const f = document.getElementById('filtro-mes');
    if(f) f.innerHTML = `<option value="todos">Mês Atual</option>` + meses.map((m,i) => `<option value="${i}">${m}</option>`).join('');
    render();
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}