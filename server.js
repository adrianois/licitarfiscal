const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/contratacoes', async (req, res) => {
    try {
        const { dataInicial, dataFinal, uf, cidade } = req.query;
        
        // Exemplo de integração ou mock caso a API externa não responda
        const dadosExemplo = [
            {
                orgao: "Prefeitura Municipal de Exemplo",
                cnpj: "00.000.000/0001-00",
                objeto: "Aquisição de material de escritório para atendimento das secretarias municipais.",
                data: "2026-12-28",
                valor: "R$ 45.000,00"
            }
        ];

        res.json(dadosExemplo);
    } catch (error) {
        console.error('Erro ao buscar dados do PNCP:', error);
        res.status(500).json({ error: 'Erro interno ao consultar o PNCP.' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
