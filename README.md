# TechWordle - Unlimited Wordle Game

A modern, technology-themed word puzzle game built with React, TypeScript, and Express. Features unlimited gameplay with 5, 6, and 7-letter words, comprehensive statistics tracking, and a sleek cyberpunk-inspired interface.

## 🚀 Features

- **Multiple Word Lengths**: Play with 5, 6, or 7-letter words
- **Unlimited Gameplay**: No daily limits - play as much as you want
- **Enhanced Visual Feedback**: 
  - Green tiles for correct letters in correct positions
  - Yellow tiles for correct letters in wrong positions
  - Grey tiles with row blinking animation for letters not in the word
- **Smart Hint System**: Get unique hints for different letter positions
- **Statistics Tracking**: Track your wins, streaks, and guess distribution
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Dark Theme**: Elegant cyberpunk-inspired design with smooth animations

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and builds
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **TanStack Query** for state management
- **Wouter** for routing

### Backend
- **Express.js** with TypeScript
- **Drizzle ORM** with PostgreSQL support
- **Zod** for validation
- **In-memory storage** for development

## 🎮 How to Play

1. **Choose Word Length**: Select 5, 6, or 7-letter words
2. **Make Your Guess**: Type a valid word and press Enter
3. **Get Feedback**:
   - **Green**: Correct letter in correct position
   - **Yellow**: Correct letter in wrong position  
   - **Grey**: Letter not in the word (row blinks once)
4. **Use Hints**: Get up to 3 unique hints per game
5. **Win the Game**: Guess the word within the allowed attempts!

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/preet-2009/wordle.git
   cd wordle
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5000`

## 📁 Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/          # Utilities and game logic
│   │   └── hooks/        # Custom React hooks
├── server/                # Express backend
│   ├── routes.ts         # API routes
│   └── storage.ts        # Data storage interface
├── shared/               # Shared types and schemas
│   └── schema.ts         # Database and type definitions
└── public/              # Static assets
```

## 🎨 Design Features

- **Elegant Animations**: Smooth transitions and hover effects
- **Visual Feedback**: Row blinking for absent letters
- **Responsive Layout**: Optimized for all screen sizes
- **Accessibility**: Built with screen readers and keyboard navigation in mind
- **Modern Typography**: Custom font stack for the tech aesthetic

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Game Logic

The game uses a sophisticated letter validation system:

1. **First Pass**: Mark exact matches (green)
2. **Second Pass**: Mark letters in wrong positions (yellow)
3. **Final Pass**: Mark absent letters (grey) with visual feedback

### Hint System

- Provides up to 3 unique hints per game
- Tracks previously given hints to avoid duplicates
- Randomly selects from available unhinted positions
- Excludes already correctly guessed letters

## 📊 Statistics

Track your progress with comprehensive statistics:
- Games played and won
- Current and maximum streak
- Guess distribution chart
- Win percentage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🎯 Future Enhancements

- Daily challenge mode
- Multiplayer functionality
- Custom word lists
- Themes and customization
- Social sharing features

---

**Built with ❤️ by [Preet](https://github.com/preet-2009)**

Enjoy playing TechWordle! 🎮✨