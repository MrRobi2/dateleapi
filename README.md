# DataLe API - Data Visualization Web Application

A full-stack web application featuring a JSON database (local or external API), REST API, and interactive data visualization with multiple chart types.

## Features

- **Dual Database Support**: Connect to your own external API or use local JSON storage
- **REST API**: Express.js backend with comprehensive endpoints
- **React Frontend**: Modern UI with interactive components
- **Multiple Chart Types**: Bar, Line, Pie, Area, and Scatter charts
- **Real-time Data**: Hot-reload development environment
- **Connection Status**: Visual indicator showing which data source is active

## Quick Start

### 1. Install All Dependencies

```bash
npm run install-all
```

### 2. Configure External API (Optional)

If you have an external JSON database with API credentials:

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your API credentials:
```env
EXTERNAL_API_URL=https://your-api-url.com
EXTERNAL_API_ENDPOINT=/your-endpoint
EXTERNAL_API_USERNAME=your-username
EXTERNAL_API_TOKEN=your-api-token
```

3. The backend will automatically detect and use your external API. If the external API is unavailable, it falls back to the local JSON database.

### 3. Start Development Server

```bash
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## Project Structure

```
dateleapi/
├── server/              # Backend Express API
│   ├── server.js        # Main server file
│   ├── database.js      # Database abstraction layer
│   ├── externalApi.js   # External API client
│   ├── routes/          # API route handlers
│   │   ├── sales.js     # Sales CRUD operations
│   │   └── analytics.js # Analytics endpoints
│   └── utils/           # Utility functions
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   │   ├── charts/  # Chart visualization components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SalesTable.jsx
│   │   │   ├── AddSaleForm.jsx
│   │   │   ├── ConnectionStatus.jsx
│   │   │   └── SalesSummary.jsx
│   │   ├── hooks/       # Custom React hooks
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # React entry point
│   └── package.json
├── data/                # JSON database files
│   └── sales.json       # Local database (fallback)
├── .env                 # Environment variables (DO NOT COMMIT)
├── .env.example         # Environment template
└── package.json
```

## API Endpoints

### Sales Data
- `GET /api/sales` - Get all sales records
- `GET /api/sales/:id` - Get a specific sale by ID
- `POST /api/sales` - Create a new sale
- `PUT /api/sales/:id` - Update a sale
- `DELETE /api/sales/:id` - Delete a sale

### Analytics
- `GET /api/analytics` - Get all analytics
- `GET /api/analytics/summary` - Get sales summary (total, revenue, quantity, average)
- `GET /api/analytics/totals` - Get sales by category
- `GET /api/analytics/growth` - Get monthly growth data

### System
- `GET /api/connection` - Get current database connection info
- `GET /api/health` - Health check endpoint

## Database Configuration

### Option 1: External API (Your Provider)

When `.env` contains valid `EXTERNAL_API_URL` and `EXTERNAL_API_TOKEN`:

1. Backend calls your external API
2. Data is transformed to the application format
3. If API fails, automatically falls back to local JSON
4. Data fields are mapped from your API to the application schema:

```
Your API Field          → Application Field
-------------------------------------------
id                      → id
time (date part)        → date
curier/category info    → category
curier                  → product
value_total            → amount
products (quantity)    → quantity
status                 → status
contact_*              → customer info
```

### Option 2: Local JSON Database

When external API is not configured or unavailable:

- Uses `/data/sales.json` as the database
- All CRUD operations are local to the JSON file
- No external dependencies required
- Perfect for development and testing

## Technologies Used

### Backend
- **Express.js** - Web framework
- **Node.js** - Runtime environment
- **Axios** - HTTP client for external APIs
- **CORS** - Cross-origin resource sharing
- **Body-parser** - Request body parsing
- **Dotenv** - Environment variable management

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **Recharts** - React charting library
- **Axios** - HTTP client
- **CSS3** - Modern styling with CSS Grid & Flexbox

### Database
- **JSON** - File-based local storage
- **External API** - REST API from your provider

## Available Charts

1. **Category Bar Chart** - Compare revenue and count by category
2. **Monthly Growth Line Chart** - Track sales trends over time
3. **Revenue Distribution Pie Chart** - Visualize proportional sales
4. **Cumulative Revenue Area Chart** - Show cumulative growth

## Development

### Backend Only
```bash
npm run server
```

### Frontend Only
```bash
npm run client
```

### Build for Production
```bash
npm run build
```

## Environment Variables

Create a `.env` file in the project root. See `.env.example` for the template.

**Required for external API:**
- `EXTERNAL_API_URL` - Base URL of your API
- `EXTERNAL_API_ENDPOINT` - API endpoint path
- `EXTERNAL_API_USERNAME` - Authentication username
- `EXTERNAL_API_TOKEN` - Authentication token/API key
- `PORT` (optional) - Server port (default: 5000)

**Important:** Never commit `.env` to version control. Use `.env.example` as a template for team members.

## Troubleshooting

### External API Connection Failed
1. Check your API URL and endpoint in `.env`
2. Verify credentials (username and token)
3. Ensure your API endpoint accepts POST requests
4. Check network/firewall restrictions
5. Application will automatically fall back to local JSON database

### Port Already in Use
Change the port in `.env`:
```env
PORT=3000
```

###CORS Errors
The backend is configured with CORS enabled by default. If you're getting CORS errors:
1. Check that the API is running on `http://localhost:5000`
2. Verify the frontend is accessing the correct API URL
3. Check server logs for error messages

## License

MIT

## Support

For issues or questions about integrating your external API, check:
1. Your API documentation for endpoint format
2. Network connectivity to your API server
3. Credentials validity and permissions
4. Browser console for error messages

