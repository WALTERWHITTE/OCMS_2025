# AnimeHub - Anime Character Management App

A modern React frontend for managing anime characters with a clean, bsky.app-inspired design.

## Features

- **Landing Page**: Modern, welcoming design with feature highlights
- **Authentication**: Login and registration with JWT token management
- **Character Viewing**: Grid layout with search and filter capabilities
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Protected Routes**: Authentication-based route protection

## Tech Stack

- React 18
- React Router DOM
- TailwindCSS
- Axios for API calls
- Context API for state management

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```
   The app will run on http://localhost:8081

3. **Backend Configuration**
   - Ensure your Spring Boot backend is running on http://localhost:8080
   - The app expects the following API endpoints:
     - `POST /api/users/register` - User registration
     - `POST /api/users/login` - User authentication
     - `GET /api/characters` - Fetch all characters
     - `GET /api/characters/{id}` - Fetch character by ID

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx      # Navigation component
│   ├── CharacterCard.jsx # Character display card
│   └── ProtectedRoute.jsx # Route protection
├── contexts/           # React contexts
│   └── AuthContext.js  # Authentication state management
├── pages/              # Page components
│   ├── Landing.jsx     # Landing page
│   ├── Login.jsx       # Login page
│   ├── Register.jsx    # Registration page
│   └── Characters.jsx  # Characters listing page
├── services/           # API services
│   └── api.js          # Axios configuration and API calls
├── App.jsx             # Main app component with routing
└── index.js            # App entry point
```

## API Integration

The frontend connects to your Spring Boot backend with the following features:

- **Authentication**: JWT token-based authentication
- **Character Management**: Full CRUD operations for anime characters
- **Error Handling**: Graceful error handling with user feedback
- **Loading States**: Loading indicators for better UX

## Design Features

- Clean, minimal design inspired by bsky.app
- Soft color palette with rounded corners
- Smooth transitions and hover effects
- Mobile-responsive layout
- Accessible form controls and navigation

## Future Extensions

The codebase is structured to easily add:
- Character editing functionality
- Favorites system
- User profiles
- Character creation forms
- Image upload capabilities
- Advanced filtering options