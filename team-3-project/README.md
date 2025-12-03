# Access Play

A platform that helps users with various accessibility needs find and review mobile games based on their accessibility features.

Built with Next.js 16, TypeScript, and MariaDB.

## Installation

### Clone the repository ###

On the GitLab project page, click the `Code` button and copy the HTTPS URL.
```bash
   git clone URL
   cd team-3-project/team-3-project
```

### Install dependencies ###

```bash
   npm install
```

### Configure environment variables ###

Create a `.env` file in the root directory (its contents will be passed on through Learning Central).

### Set up the database ##

Run the schema and dummy data (can also be run directly from the project files).

```bash
   mysql -u your_username -p < app/lib/schema.sql
   mysql -u your_username -p < app/lib/data.sql
```

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Access the application ###

Open http://localhost:3000

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Clear Jest cache (if experiencing issues)
npm test -- --clearCache
```

## Documentation

JSDoc documentation is provided in index.html: /team-3-project/team-3-project/docs/index.html

Links to the documentation of the technologies used in the project are provided in the Wiki: https://git.cardiff.ac.uk/c22026853/team-3-project/-/wikis/Accessible-Games-Finder-%E2%80%93-React-App-Wiki/Tech-Stack

Our requirements are also documented in the Wiki: https://git.cardiff.ac.uk/c22026853/team-3-project/-/wikis/Accessible-Games-Finder-%E2%80%93-React-App-Wiki/Requirements