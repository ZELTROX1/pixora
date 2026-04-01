# Pixora Frontend

A modern, modular React + Vite + Tailwind CSS frontend for the Pixora Image Retrieval System using CLIP embeddings and FAISS indexing.

## Project Structure

```
pixora/frontend/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
└── src/
    ├── main.jsx              # Entry point
    ├── App.jsx               # Main app component
    ├── index.css             # Tailwind + custom styles
    ├── data/
    │   └── mockData.js       # Mock images and data generators
    ├── context/
    │   └── AppContext.jsx    # Global app state (toasts, modals, history, settings)
    ├── hooks/
    │   ├── useSearch.js      # Search logic with mock embeddings
    │   └── useUpload.js      # Upload queue and progress simulation
    ├── utils/
    │   └── helpers.js        # Helper functions
    └── components/
        ├── layout/
        │   ├── Sidebar.jsx    # Navigation sidebar
        │   ├── Topbar.jsx     # Top navigation bar
        │   └── AppLayout.jsx  # Layout wrapper
        ├── pages/
        │   ├── SearchPage.jsx
        │   ├── UploadPage.jsx
        │   ├── GalleryPage.jsx
        │   ├── HistoryPage.jsx
        │   └── SettingsPage.jsx
        └── ui/
            ├── Toast.jsx      # Toast notifications
            ├── ImageCard.jsx  # Individual image card
            ├── ImageGrid.jsx  # Grid/list wrapper
            └── ImageModal.jsx # Full-screen image detail modal
```

## Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn

### Installation

```bash
cd pixora/frontend
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Build

Create a production build:

```bash
npm run build
```

The build output will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## Features

- **5 Pages**: Search, Upload, Gallery, History, Settings
- **Dark Theme**: Deep navy/charcoal backgrounds with purple and teal accents
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Global State Management**: React Context for modals, toasts, history, settings
- **Custom Hooks**: `useSearch` and `useUpload` for business logic
- **Mock Data**: 36 emoji placeholder images with realistic metadata
- **Smooth Animations**: Fade-in, slide-in, progress bars
- **Form Management**: Settings persistence with localStorage

## Component Architecture

### Pages
- **SearchPage**: Text/Image/Hybrid query modes, results grid/list, similarity sorting
- **UploadPage**: Drag-drop file upload, collection settings, 4-step progress animation
- **GalleryPage**: Category filters, search bar, stats cards
- **HistoryPage**: Recent searches with preview thumbnails
- **SettingsPage**: API configuration, search defaults, connection testing

### Layout
- **AppLayout**: Fixed sidebar (220px) + sticky topbar + scrollable content
- **Sidebar**: Navigation with active states
- **Topbar**: Page title + upload button + user avatar

### UI Components
- **ImageCard**: Grid and list view modes with similarity badges
- **ImageGrid**: Responsive grid with auto-fill columns
- **ImageModal**: Full-screen modal with image details, tags, similar images
- **Toast**: Auto-dismissing notifications (success/error/info)

## State Management

### Global Context (AppContext)
- `toasts`: Array of active notifications
- `selectedImage`: Currently viewed image in modal
- `searchHistory`: Past search queries
- `settings`: User preferences and API configuration

### Local State (Hooks)
- `useSearch`: Search results, query, mode, loading state
- `useUpload`: File queue, progress steps, upload status

## Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Custom Components**: Defined in `index.css` with `@layer components`
- **Color Variables**: Dark theme colors in `tailwind.config.js`
- **Responsive**: Mobile-first approach with breakpoints

## Backend Integration

Comments in hooks indicate integration points:

```javascript
// POST /search - Search with query and parameters
// POST /upload - Upload images with FormData
// GET /health - Test API connection
```

Replace mock implementations with actual API calls.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT
