const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/contratacoes', async (req, res) => {
    try {
        const { dataInicial, dataFinal, uf, cidade, cnpjOrgao } = req.query;
        const axios = require('axios');

        const formatarData = (dataStr) => {
            if (!dataStr) return '';
            return dataStr.replace(/\D/g, '');
        };

        const dIni = formatarData(dataInicial) || '20260101';
        const dFim = formatarData(dataFinal) || '20261228';

        let url = `https://pncp.gov.br/api/consulta/v1/contratacoes/publicacao?dataInicial=${dIni}&dataFinal=${dFim}&codigoModalidadeContratacao=8&pagina=1`;
        if (uf) url += `&uf=${uf.toUpperCase()}`;
        if (cidade) url += `&codigoMunicipioIbge=${encodeURIComponent(cidade)}`;
        if (cnpjOrgao) url += `&cnpj=${cnpjOrgao}`;

        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error('Erro ao buscar dados do PNCP:', error.response?.data || error.message);
        res.status(500).json({ error: 'Erro interno ao consultar o PNCP.' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
