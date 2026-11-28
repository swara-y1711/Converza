# Converza — WhatsApp CRM & Automation Dashboard

<p align="center">
  **Turn conversations into customers.**
</p>

<p align="center">
  A modern, responsive CRM dashboard designed to simplify customer conversations, manage leads, and organize follow-ups in one place.
</p>

---

## Overview

**Converza** is a frontend-focused CRM dashboard concept built to demonstrate how businesses can manage customer interactions and sales activities through a unified interface.

It brings together an interactive messaging inbox, lead management, follow-up tracking, and workflow automation in a clean SaaS-style experience.

The project focuses on practical frontend development, reusable components, responsive layouts, interactive UI, and persistent client-side state.

## Live Demo

- **Live Application:** [Add your Vercel deployment URL]
- **GitHub Repository:** [Add your GitHub repository URL]

## Key Features

### 1. Interactive Inbox

- Three-panel messaging interface.
- Conversation list with search and selection.
- Interactive chat window with message history.
- Send messages and receive simulated customer replies.
- Lead status updates synchronized across the interface.

### 2. Lead Management

- View and manage customer leads.
- Add new leads through a form.
- Search and filter leads.
- Track lead statuses: New, Contacted, Interested, and Converted.
- View customer information and deal details.

### 3. Follow-up Management

- Create follow-up tasks for existing leads.
- Assign a task description and due date.
- View pending and completed follow-ups.
- Mark tasks as completed.
- Persist follow-up data locally.

### 4. Workflow Automations

- View predefined automation workflows.
- Activate or pause individual workflows.
- Explore workflow details through an interactive modal.
- Simulated automation data for demonstration purposes.

### 5. User Experience

- Dark and light themes.
- Responsive layouts for desktop, tablet, and mobile.
- Mobile navigation drawer.
- Interactive modals and form validation.
- Keyboard accessibility and focus-visible states.
- Subtle transitions and micro-interactions.

## Tech Stack

| Technology                  | Purpose                           |
| --------------------------- | --------------------------------- |
| Next.js                     | React-based application framework |
| React                       | Component-based UI development    |
| JavaScript                  | Application logic                 |
| CSS Modules                 | Component-level styling           |
| CSS                         | Responsive layouts and animations |
| localStorage                | Client-side data persistence      |
| Lucide React (if installed) | Interface icons                   |

## Project Structure

```text
converza/
├── public/
│   └── assets/
├── src/
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── globals.css
│   ├── components/
│   │   ├── layout/
│   │   ├── inbox/
│   │   ├── leads/
│   │   ├── followups/
│   │   └── automations/
│   └── lib/
│       ├── storage.js
│       └── storageKeys.js
├── .gitignore
├── package.json
└── README.md
```

_The structure above is a simplified overview; component filenames may vary._

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git

### Installation

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**2. Navigate to the project**

```bash
cd converza
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Visit `http://localhost:3000`.

### Production Build

```bash
npm run build
npm start
```

## Design Approach

Converza uses a minimal dark SaaS visual identity with charcoal backgrounds, subtle borders, and lime-green accents.

The interface is designed around:

- Clear visual hierarchy.
- Consistent spacing and typography.
- Reusable UI components.
- Responsive navigation.
- Accessible interactive elements.
- Minimal visual clutter.

The objective was to create an interface that feels intuitive, practical, and suitable for a modern customer relationship management product.

## Implementation Notes

Converza is a **frontend demonstration project**.

- Application data is stored in browser localStorage.
- Customer conversations and automated replies are simulated.
- Workflow automations are demonstration interactions.
- No live WhatsApp API, backend, database, or real message delivery is connected.

This keeps the project focused on frontend functionality and user experience.

## What I Learned

- Building a multi-page application using Next.js and React.
- Managing shared state across interconnected components.
- Creating reusable and modular UI components.
- Implementing CRUD-style interactions on the frontend.
- Persisting application state using localStorage.
- Designing responsive interfaces using CSS.
- Handling forms, validation, modals, and keyboard interactions.
- Testing application behavior across different screen sizes and themes.

## Future Scope

- Integration with the WhatsApp Business API.
- Backend services and database integration.
- User authentication and role-based access.
- Real-time messaging and notifications.
- Server-side workflow execution.

## Author

**[Your Full Name]**

Frontend Developer | Computer Science Student

- **GitHub:** [Your GitHub Profile]
- **LinkedIn:** [Your LinkedIn Profile]
- **Email:** [Your Professional Email]

---

<p align="center">
  **Converza — Turn conversations into customers.**
</p>
