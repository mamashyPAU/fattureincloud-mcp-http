const express = require('express');
const cors = require('cors');
require('dotenv').config();

const FattureInCloudSDK = require('@fattureincloud/fattureincloud-ts-sdk');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configurazione SDK Fatture in Cloud
const clientId = process.env.FIC_CLIENT_ID;
const clientSecret = process.env.FIC_CLIENT_SECRET;
const companyId = process.env.FIC_COMPANY_ID;

if (!clientId || !clientSecret || !companyId) {
  console.error('❌ Errore: Mancano le variabili d\'ambiente FIC_CLIENT_ID, FIC_CLIENT_SECRET o FIC_COMPANY_ID');
  process.exit(1);
}

// Configurazione autenticazione
const defaultClient = FattureInCloudSDK.ApiClient.instance;
const OAuth2AuthenticationCodeFlow = defaultClient.authentications['OAuth2AuthenticationCodeFlow'];
OAuth2AuthenticationCodeFlow.accessToken = clientSecret; // Per token personale

console.log('✅ Server Fatture in Cloud MCP configurato');
console.log(`📊 Company ID: ${companyId}`);

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Fatture in Cloud MCP Server',
    version: '1.0.0',
    company_id: companyId
  });
});

// Endpoint MCP
app.post('/mcp', async (req, res) => {
  try {
    const { method, params } = req.body;
    
    switch (method) {
      case 'tools/list':
        res.json({
          tools: [
            {
              name: 'list_invoices',
              description: 'Recupera la lista delle fatture emesse',
              inputSchema: {
                type: 'object',
                properties: {
                  page: { type: 'number', description: 'Numero di pagina' },
                  per_page: { type: 'number', description: 'Risultati per pagina' }
                }
              }
            },
            {
              name: 'list_clients',
              description: 'Recupera la lista dei clienti',
              inputSchema: {
                type: 'object',
                properties: {
                  page: { type: 'number', description: 'Numero di pagina' },
                  per_page: { type: 'number', description: 'Risultati per pagina' }
                }
              }
            },
            {
              name: 'list_products',
              description: 'Recupera la lista dei prodotti',
              inputSchema: {
                type: 'object',
                properties: {
                  page: { type: 'number', description: 'Numero di pagina' },
                  per_page: { type: 'number', description: 'Risultati per pagina' }
                }
              }
            }
          ]
        });
        break;
        
      case 'tools/call':
        const toolName = params.name;
        const toolParams = params.arguments || {};
        
        let result;
        
        switch (toolName) {
          case 'list_invoices':
            result = await listInvoices(toolParams);
            break;
          case 'list_clients':
            result = await listClients(toolParams);
            break;
          case 'list_products':
            result = await listProducts(toolParams);
            break;
          default:
            throw new Error(`Tool sconosciuto: ${toolName}`);
        }
        
        res.json({
          content: [{
            type: 'text',
            text: JSON.stringify(result, null, 2)
          }]
        });
        break;
        
      default:
        res.status(400).json({ error: `Metodo non supportato: ${method}` });
    }
  } catch (error) {
    console.error('Errore:', error);
    res.status(500).json({ error: error.message });
  }
});

// Funzioni helper per chiamate API
async function listInvoices(params) {
  const apiInstance = new FattureInCloudSDK.IssuedDocumentsApi();
  const page = params.page || 1;
  const perPage = params.per_page || 10;
  
  try {
    const result = await apiInstance.listIssuedDocuments(companyId, {
      type: 'invoice',
      page: page,
      perPage: perPage
    });
    return result.data;
  } catch (error) {
    throw new Error(`Errore nel recupero fatture: ${error.message}`);
  }
}

async function listClients(params) {
  const apiInstance = new FattureInCloudSDK.ClientsApi();
  const page = params.page || 1;
  const perPage = params.per_page || 10;
  
  try {
    const result = await apiInstance.listClients(companyId, {
      page: page,
      perPage: perPage
    });
    return result.data;
  } catch (error) {
    throw new Error(`Errore nel recupero clienti: ${error.message}`);
  }
}

async function listProducts(params) {
  const apiInstance = new FattureInCloudSDK.ProductsApi();
  const page = params.page || 1;
  const perPage = params.per_page || 10;
  
  try {
    const result = await apiInstance.listProducts(companyId, {
      page: page,
      perPage: perPage
    });
    return result.data;
  } catch (error) {
    throw new Error(`Errore nel recupero prodotti: ${error.message}`);
  }
}

// Endpoint REST semplificati (per compatibilità)
app.get('/invoices', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 10;
    const result = await listInvoices({ page, per_page: perPage });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/clients', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 10;
    const result = await listClients({ page, per_page: perPage });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/products', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 10;
    const result = await listProducts({ page, per_page: perPage });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Avvio server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server Fatture in Cloud MCP in ascolto sulla porta ${PORT}`);
});

