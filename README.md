# 🕵️ AI Detective — Bento UI Portfolio Experience

Welcome to **AI Detective**, a production-grade interactive web game designed as a premium portfolio centerpiece. This project combines a modern Bento Grid UI, immersive game mechanics, and a rule-based AI engine into a seamless experience.

## ✨ Features

- **Premium Bento Grid UI:** A unique, non-generic Apple-style bento layout with distinct interactions for each card.
- **Immersive Gameplay:** Fullscreen modal experience with dynamic transitions.
- **Rule-Based "AI" Dialogue:** Interrogate suspects using a custom keyword-matching and contextual response engine (100% free, no paid APIs).
- **Interactive Evidence Board:** A drag-and-drop workspace with SVG connection lines to link clues.
- **Dynamic Story System:** Branching outcomes based on your decisions and accuracy.
- **Player Analytics & Save System:** Auto-saves your progress to LocalStorage and tracks your stats.
- **Signature Animations:** Magnetic cursor, radial cursor lighting, 3D card tilt, and glitch text effects powered by Framer Motion.

## 🚀 Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + Custom CSS Variables
- **Animations:** Framer Motion
- **State Management:** Zustand
- **Storage:** LocalStorage API
- **Data:** JSON-driven case engine

## 📂 Project Structure

- `/app`: Next.js routing, layout, and global styles.
- `/components/bento`: Modular cards making up the homepage layout.
- `/components/game`: Core game UI (Evidence Board, Chat Interface, Decision Panel).
- `/components/ui`: Reusable visual elements like the Magnetic Cursor.
- `/engine`: Game logic, save system, and dialogue processing.
- `/store`: Zustand stores for game state and player analytics.
- `/data`: JSON files containing the fully playable cases and dialogues.

## 🛠️ Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Navigate to the project directory:
   ```bash
   cd ai-detective
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎮 How to Play

1. Click **Open Case Files** on the main dashboard.
2. Select an active investigation (e.g., "The Midnight Signal").
3. Read the briefing to understand the case and your objectives.
4. **Investigation Phase:**
   - **Evidence Board:** Inspect clues and connect related evidence using the "Link Mode".
   - **Interrogation:** Chat with suspects. Ask the right questions to uncover new information.
   - **Documents:** Read classified files for deeper context.
5. When you have enough evidence, click **Accuse** to make your final decision. Choose carefully—your score depends on it!

## 📜 License
This project is open-source and free to use for your portfolio.
