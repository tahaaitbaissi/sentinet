# Sentinet Frontend

AI-Powered SDN Security Dashboard - Professional network operations center interface.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Backend API running on `http://localhost:8000`

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## 📁 Project Structure

```
frontend/
├── public/
│   └── assets/          # Images and icons
├── src/
│   ├── components/      # React components
│   │   ├── common/      # Reusable UI components
│   │   ├── dashboard/   # Dashboard-specific components
│   │   ├── layout/      # Layout components (Header, Sidebar)
│   │   └── controls/     # System control components
│   ├── hooks/           # Custom React hooks
│   ├── services/        # API service layer
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── App.tsx          # Main app component
```

## 🎨 Features

- ✅ Real-time topology visualization with Cytoscape.js
- ✅ Interactive node/edge details panels
- ✅ Live metrics dashboard
- ✅ Security alerts timeline
- ✅ System control panel
- ✅ Responsive design
- ✅ Light theme (professional NOC-style)

## 🔌 API Integration

The frontend connects to the backend API at `http://localhost:8000` by default.

Configure via environment variable:
```bash
VITE_API_URL=http://localhost:8000 npm run dev
```

## 📝 Notes

- Topology updates every 2 seconds
- Metrics update every 5 seconds
- Alerts update every 3 seconds
- All timestamps are formatted in local time
- Device labels are visible on all topology nodes

