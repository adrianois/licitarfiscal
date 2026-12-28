const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/contratacoes', async (req, res) => {
    try {
        let { dataInicial, dataFinal, uf, cidade, cnpjOrgao, cnpj, pagina = 1, codigoModalidadeContratacao = '6' } = req.query;
        const axios = require('axios');

        const formatarData = (dataStr) => {
            if (!dataStr) return '';
            return dataStr.replace(/\D/g, '');
        };

        const hoje = new Date();
        const formatar = d => d.toISOString().slice(0,10).replace(/-/g,'');
        const dIni = formatarData(dataInicial) || formatar(hoje);
        const dFim = formatarData(dataFinal) || formatar(hoje);

        let codigoMunicipioIbge = '';
        if (cidade) {
            if (!uf) {
                return res.status(400).json({ error: 'Estado (UF) é obrigatório ao informar a cidade.' });
            }
            try {
                const ufParam = uf.length > 2 && (uf.toLowerCase() === 'mato grosso do sul' || uf.toLowerCase() === 'mato grosso do sul'.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) ? 'MS' : uf;
                const ibgeRes = await axios.get(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${ufParam}/municipios`);
                const municipios = ibgeRes.data;
                const cidadeNorm = cidade.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
                const munEncontrado = municipios.find(m => m.nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim() === cidadeNorm);
                if (!munEncontrado) {
                    return res.status(400).json({ error: 'Cidade não encontrada neste estado' });
                }
                codigoMunicipioIbge = munEncontrado.id;
            } catch (err) {
                return res.status(400).json({ error: 'Cidade não encontrada neste estado' });
            }
        }

        let url = `https://pncp.gov.br/api/consulta/v1/contratacoes/publicacao?dataInicial=${dIni}&dataFinal=${dFim}&codigoModalidadeContratacao=${codigoModalidadeContratacao}&pagina=${pagina}`;
        if (uf) url += `&uf=${uf.toUpperCase()}`;
        if (codigoMunicipioIbge) url += `&codigoMunicipioIbge=${codigoMunicipioIbge}`;
        const cnpjFiltro = cnpjOrgao || cnpj;
        if (cnpjFiltro) url += `&cnpj=${cnpjFiltro}`;

        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0'
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Erro ao buscar dados do PNCP:', error.response?.data || error.message);
        const status = error.response?.status || 500;
        res.status(status).json({ error: error.response?.data?.error || 'Erro interno ao consultar o PNCP.' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
