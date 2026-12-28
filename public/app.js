document.getElementById('btnBuscar').addEventListener('click', async function() {
    const dataInicial = document.getElementById('dataInicial').value;
    const dataFinal = document.getElementById('dataFinal').value;
    const uf = document.getElementById('uf').value;
    const cidade = document.getElementById('cidade').value;
    const tbody = document.getElementById('resultadoTabela');

    tbody.innerHTML = `<tr><td colspan="5" class="loading">Consultando o Portal Nacional de Contratações Públicas...</td></tr>`;

    try {
        let url = `/api/contratacoes?`;
        const params = new URLSearchParams();
        if (dataInicial) params.append('dataInicial', dataInicial);
        if (dataFinal) params.append('dataFinal', dataFinal);
        if (uf) params.append('uf', uf);
        if (cidade) params.append('cidade', cidade);

        const response = await fetch(url + params.toString());
        if (!response.ok) {
            throw new Error('Falha ao comunicar com o servidor.');
        }

        const data = await response.json();
        const itens = data.data || data.items || data.contratacoes || (Array.isArray(data) ? data : []);

        if (!itens || itens.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="empty">Nenhum registro encontrado para os filtros informados.</td></tr>`;
            return;
        }

        tbody.innerHTML = '';
        itens.forEach(item => {
            const orgao = item.orgaoNome || item.orgao?.razaoSocial || item.orgao?.nome || 'Órgão não informado';
            const cnpj = item.orgaoCNPJ || item.orgao?.cnpj || item.cnpjOrgao || '-';
            const objeto = item.objeto || item.descricao || 'Objeto não informado';
            const dataPub = item.dataPublicacaoPncp || item.dataPublicacao || item.dataAberturaProposta || '-';
            const valor = item.valorTotalEstimado !== undefined ? Number(item.valorTotalEstimado).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : (item.valorEstimado ? Number(item.valorEstimado).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Não informado');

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

            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Erro na requisição:', error);
        tbody.innerHTML = `<tr><td colspan="5" class="empty" style="color: #dc2626;">Erro ao carregar os dados da API. Tente novamente mais tarde.</td></tr>`;
    }
});
