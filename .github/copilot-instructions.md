<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

- [x] Verify that the copilot-instructions.md file in the .github directory is created.

- [x] Clarify Project Requirements
	Full-stack web application with Express API, React frontend, JSON database, and interactive data visualization charts.

- [x] Scaffold the Project
	Creating custom project structure for Node.js backend and React frontend with JSON database.

- [x] Customize the Project
	Configure API endpoints, database utilities, and React chart components.

- [x] Install Required Extensions
	No additional extensions required for this project.

- [x] Compile the Project
	Install dependencies and verify both frontend and backend build.

- [x] Create and Run Task
	Set up development servers for both frontend and backend.

- [x] Launch the Project
	Start development environment with backend and frontend.

- [x] Ensure Documentation is Complete
	Verify README.md and project documentation.

## Project Architecture

**Backend**: Node.js + Express API
- `/server` - Express server with routes
- `/data` - JSON database files
- `/routes` - API endpoints for CRUD operations

**Frontend**: React application
- `/client/src` - React components and pages
- `/client/src/components/charts` - Chart visualization components
- `/client/src/hooks` - Custom React hooks for data fetching

**Database**: JSON-based storage
- `/data/sales.json` - Sample database file

## Tech Stack

- **Backend**: Express.js, Node.js
- **Frontend**: React, Vite
- **Charts**: Recharts, Chart.js
- **HTTP Client**: Axios
- **Development**: Nodemon, Concurrently
