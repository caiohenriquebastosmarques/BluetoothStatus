const express = require('express');
// CORREÇÃO: Deve ser 'cors', o nome do pacote que você instalou
const cors = require('cors'); 

const app = express();

app.use(cors()); // Habilita o CORS para permitir a comunicação com o Front-end
app.use(express.json()); // Permite ler dados JSON no corpo das requisições

const port = 3000;

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
    console.log('*** SERVIDOR ATIVO. NÃO FECHE ESTA JANELA. ***');
});

app.get('/status', (req, res) => {
    // Rota de teste/saúde
    res.send('Olá, mundo! Servidor no ar.');
});

app.post('/status', (req, res) => {
    const { bluetooth } = req.body;
    console.log('Status do bluetooth recebido do cliente:', bluetooth);
    
    // Responde ao cliente
    res.json({ 
        recebido: bluetooth,
        mensagem: 'Status recebido com sucesso no Back-end.'
    });
});
