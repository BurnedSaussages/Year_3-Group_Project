# Access Play

A platform that helps users with various accessibility needs find and review mobile games based on their accessibility features.

Built with Next.js 16, TypeScript, and MariaDB.

## Installation

### Clone the repository ###

   On the GitLab project page, click the `Code` button and copy the HTTPS URL.
```bash
   git clone URL
   cd team-3-project
```

### Install dependencies ###

```bash
   npm install
```

### Configure environment variables ###

Create a `.env` file in the root directory:

```
# Database Configuration
DB_HOST='localhost'
DB_NAME='project_database'
DB_USER='root'
DB_PASSWORD='comsc'

# Email Configuration
SMTP_USER=team3projectemailapp@gmail.com
SMTP_PASS="ndwr quas cbov kdei"

```

### Set up the database ##

   Run the schema and dummy data (can also be run directly from the project files).

```bash
   mysql -u root -p < app/lib/schema.sql
   mysql -u root -p < app/lib/data.sql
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