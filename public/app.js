let paginaAtual = 1;

async function carregarDados(pagina = 1) {
    const dataInicial = document.getElementById('dataInicial').value;
    const dataFinal = document.getElementById('dataFinal').value;
    const uf = document.getElementById('uf').value;
    const cidade = document.getElementById('cidade').value;
    const modalidade = document.getElementById('modalidade').value;
    const tbody = document.getElementById('resultadoTabela');
    const paginacaoDiv = document.getElementById('paginacaoContainer');

    if (!cidade) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty" style="color: #d97706;">Aviso: está faltando informar a cidade.</td></tr>`;
        if (paginacaoDiv) paginacaoDiv.innerHTML = '';
        return;
    }

    tbody.innerHTML = `<tr><td colspan="5" class="loading">Consultando o Portal Nacional de Contratações Públicas...</td></tr>`;

    try {
        let url = `/api/contratacoes?`;
        const params = new URLSearchParams();
        if (dataInicial) params.append('dataInicial', dataInicial);
        if (dataFinal) params.append('dataFinal', dataFinal);
        if (uf) params.append('uf', uf);
        if (cidade) params.append('cidade', cidade);
        if (modalidade) params.append('codigoModalidadeContratacao', modalidade);
        params.append('pagina', pagina);

        const response = await fetch(url + params.toString());

        if (!response.ok) {
            let errorMsg = 'Falha ao comunicar com o servidor.';
            try {
                const errData = await response.json();
                errorMsg = errData.error || errorMsg;
            } catch (_) {
                errorMsg = 'Erro interno no servidor.';
            }
            throw new Error(errorMsg);
        }

        const data = await response.json();

        const itens = data.data || [];

        if (!itens || itens.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="empty">Nenhum registro encontrado para os filtros informados.</td></tr>`;
            if (paginacaoDiv) paginacaoDiv.innerHTML = '';
            return;
        }

        tbody.innerHTML = '';
        function formatarData(dataStr) {
            if (!dataStr) return '-';
            const parteData = dataStr.split('T')[0];
            const partes = parteData.split('-');
            if (partes.length === 3) {
                return `${partes[2]}/${partes[1]}/${partes[0]}`;
            }
            return parteData;
        }

        itens.forEach(item => {
            const orgao = item.orgaoEntidade?.razaoSocial || 'Órgão não informado';
            const cnpj = item.orgaoEntidade?.cnpj || '-';
            const objeto = item.objetoCompra || 'Objeto não informado';
            const dataPub = formatarData(item.dataPublicacaoPncp);
            const valor = item.valorTotalEstimado !== undefined ? Number(item.valorTotalEstimado).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Não informado';

            const tr = document.createElement('tr');

            const tdOrgao = document.createElement('td');
            const strong = document.createElement('strong');
            strong.textContent = orgao;
            tdOrgao.appendChild(strong);
            tr.appendChild(tdOrgao);

            const tdCnpj = document.createElement('td');
            tdCnpj.textContent = cnpj;
            tr.appendChild(tdCnpj);

            const tdObjeto = document.createElement('td');
            tdObjeto.textContent = objeto;
            tr.appendChild(tdObjeto);

            const tdData = document.createElement('td');
            tdData.textContent = dataPub;
            tr.appendChild(tdData);

            const tdValor = document.createElement('td');
            const span = document.createElement('span');
            span.className = 'badge';
            span.textContent = valor;
            tdValor.appendChild(span);
            tr.appendChild(tdValor);

            const tdAcao = document.createElement('td');
            const btnDetalhe = document.createElement('button');
            btnDetalhe.textContent = 'Detalhe';
            btnDetalhe.className = 'btn-detalhe';
            btnDetalhe.addEventListener('click', () => {
                const dialog = document.getElementById('modalDetalhes');
                const conteudo = document.getElementById('conteudoDetalhes');
                const dataInicioProposta = formatarData(item.dataAberturaProposta || item.dataInicioVigencia);
                const dataFimProposta = formatarData(item.dataEncerramentoProposta || item.dataFimVigencia);
                conteudo.innerHTML = `
                    <p><strong>Órgão:</strong> ${orgao}</p>
                    <p><strong>CNPJ:</strong> ${cnpj}</p>
                    <p><strong>Objeto:</strong> ${objeto}</p>
                    <p><strong>Data de Publicação:</strong> ${dataPub}</p>
                    <p><strong>Valor Estimado:</strong> ${valor}</p>
                    <p><strong>Data de início de recebimento de propostas:</strong> ${dataInicioProposta}</p>
                    <p><strong>Data fim de recebimento de propostas:</strong> ${dataFimProposta}</p>
                `;
                dialog.showModal();
            });
            tdAcao.appendChild(btnDetalhe);
            tr.appendChild(tdAcao);

            tbody.appendChild(tr);
        });

        paginaAtual = data.numeroPagina || pagina;
        renderizarPaginacao(data.paginasRestantes, data.totalPaginas);

    } catch (error) {
        console.error('Erro na requisição:', error);
        tbody.innerHTML = `<tr><td colspan="5" class="empty" style="color: #dc2626;">${error.message || 'Erro ao carregar os dados da API. Tente novamente mais tarde.'}</td></tr>`;
        if (paginacaoDiv) paginacaoDiv.innerHTML = '';
    }
}

function renderizarPaginacao(paginasRestantes, totalPaginas) {
    let paginacaoDiv = document.getElementById('paginacaoContainer');
    if (!paginacaoDiv) {
        paginacaoDiv = document.createElement('div');
        paginacaoDiv.id = 'paginacaoContainer';
        paginacaoDiv.style.display = 'flex';
        paginacaoDiv.style.justifyContent = 'space-between';
        paginacaoDiv.style.alignItems = 'center';
        paginacaoDiv.style.marginTop = '1rem';
        document.querySelector('.results-header').parentNode.appendChild(paginacaoDiv);
    }

    paginacaoDiv.innerHTML = `
        <button id="btnAnterior" ${paginaAtual <= 1 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>Anterior</button>
        <span>Página ${paginaAtual} de ${totalPaginas || 'muitas'}</span>
        <button id="btnProxima" ${paginasRestantes === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>Próxima</button>
    `;

    document.getElementById('btnAnterior')?.addEventListener('click', () => {
        if (paginaAtual > 1) {
            paginaAtual--;
            carregarDados(paginaAtual);
        }
    });

    document.getElementById('btnProxima')?.addEventListener('click', () => {
        paginaAtual++;
        carregarDados(paginaAtual);
    });
}

document.getElementById('btnBuscar').addEventListener('click', () => {
    paginaAtual = 1;
    carregarDados(paginaAtual);
});

document.getElementById('fecharDetalhes')?.addEventListener('click', () => {
    document.getElementById('modalDetalhes')?.close();
});

