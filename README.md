# Fatture in Cloud MCP HTTP Server

Server MCP (Model Context Protocol) per l'integrazione con Fatture in Cloud API.

## Configurazione

Variabili d'ambiente richieste:

- `FIC_CLIENT_ID` - Client ID dell'applicazione Fatture in Cloud
- `FIC_CLIENT_SECRET` - Client Secret (o Token personale)
- `FIC_COMPANY_ID` - ID dell'azienda su Fatture in Cloud
- `PORT` - Porta del server (default: 3000)

## Endpoint Disponibili

### MCP Protocol
- `POST /mcp` - Endpoint principale MCP

### REST API
- `GET /invoices` - Lista fatture emesse
- `GET /clients` - Lista clienti
- `GET /products` - Lista prodotti

## Deploy su Render

1. Crea un nuovo Web Service su Render
2. Collega il repository GitHub
3. Configura le variabili d'ambiente
4. Deploy automatico

## Utilizzo Locale

```bash
npm install
npm start
```

## Autore

Creato da Manus AI per l'integrazione con Fatture in Cloud.

