# Medicine Reminder — Frontend

React + Vite frontend for the Medicine Reminder application.

## Tech Stack
- React 18
- Vite 5
- React Router v6
- Axios
- date-fns
- react-hot-toast
- react-icons

## Getting Started

```bash
cd medicine-reminder-frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**

> Make sure the backend is running at `http://localhost:8080` first.

---

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Dashboard with stats + today's reminders |
| `/add-medicine` | Add Medicine | Create users, add medicines, view medicine list |
| `/reminders` | Reminders | All reminders with status filters |
| `/history` | History | Full timeline grouped by date + adherence stats |

## Workflow

1. Go to **Add Medicine** → create a user
2. Select the user → add medicines
3. Click **Remind** on a medicine card to schedule a reminder
4. View **Reminders** page to mark taken / snooze
5. Check **History** for your adherence rate

---

## Project Structure
```
src/
├── components/
│   ├── Navbar.jsx          # Sticky top navigation
│   ├── MedicineForm.jsx    # Add medicine form
│   ├── MedicineList.jsx    # Medicine cards grid
│   └── ReminderCard.jsx    # Single reminder row
├── pages/
│   ├── Home.jsx            # Dashboard
│   ├── AddMedicine.jsx     # Medicine management
│   ├── ReminderPage.jsx    # Reminders with filters
│   └── History.jsx         # Full history + adherence
├── services/
│   └── api.js              # Axios API client
├── styles/
│   └── App.css             # Design system
├── App.jsx
└── main.jsx
```
