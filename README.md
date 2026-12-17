# BrewTrack

BrewTrack is a web application for small cafe managers. It combines a simple drink-recipe menu with daily sales entry and sales analytics, so a user can track which drinks are selling over time.

## Features

- Create an account and sign in
- Add, edit, and delete hot or cold drink recipes
- Add multiple ingredients to every drink
- Record daily quantities sold for each drink
- View recent sales entries
- Review sales analytics for the last 3, 6, or 12 months, or for a custom date range
- Use the application on desktop and smaller screens with a responsive Bootstrap layout

## Technology stack

| Area | Technology |
| --- | --- |
| Front end | HTML5, CSS3, JavaScript, Bootstrap 5 |
| Back end | Node.js, Express |
| Database | MongoDB with Mongoose |
| Authentication | bcryptjs password hashing and JSON Web Tokens |


## Project structure

```text
BrewTrack/
  backend/
    models/        MongoDB schemas
    public/        HTML, CSS and JavaScript files
    routes/        API endpoints
    server.js      Express server
    package.json   Dependencies and scripts
  README.md
```

## Requirements

- Node.js 20.19 or newer
- A MongoDB database (MongoDB Atlas or a local MongoDB instance)

## Installation and run instructions

1. Clone or extract the repository.
2. Open a terminal in the `backend` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a file named `.env` inside the `backend` folder with the following values:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=choose_a_long_random_secret
   PORT=5000
   ```

5. Start the application:

   ```bash
   npm start
   ```

   For development with automatic restarts, use:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:5000` in a web browser.

## How to use BrewTrack

1. Register a new user account, then log in.
2. Choose **Manage menu** and create one or more drinks with their category and ingredients.
3. Choose **Daily sales**, select a date, enter quantities for sold drinks, and save the entry.
4. Use the analytics buttons or a custom date range to review the stored sales data.

## Testing

The main features were tested manually, including registration,
login, recipe management, daily sales entry and analytics filtering.
Test cases and expected results are documented in the final presentation.

## Security note

Never commit the `.env` file. It contains private connection and authentication values and is excluded from Git by `backend/.gitignore`.
