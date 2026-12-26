# The Road to Next

This project was built alongside the course
[The Road to Next](https://www.road-to-next.com/).

The application lets users create, manage and comment on tickets.
A ticket can carry a bounty for whoever resolves it.

The implementation differs from the course in some places, mainly
because it uses newer versions of the libraries and frameworks.

## Prerequisites

- Node.js 24 or newer
- npm 11 (at least 11.6.1)
- PostgreSQL with two connection URLs:
  - `DATABASE_URL`: connection through a connection pooler, used by
    the application
  - `DIRECT_URL`: direct database connection, used for migrations and
    the seed script
- [Docker](https://www.docker.com/) _(required for the test database)_
- A [Resend](https://resend.com/) account for sending emails

## Setting up the local development environment

Create the configuration file and fill in the required environment
variables:

```bash
cp .example.env .env
```

Keep `INNGEST_DEV=1` for local development. It makes the application
talk to the local Inngest Dev Server instead of Inngest Cloud.

Install the dependencies and run the database migrations:

```bash
npm install
npm run db:migrate
```

`npm install` generates the Prisma Client automatically. `npm update`
does not. After updating dependencies, run `npx prisma generate`,
otherwise the build can fail.

Finally, create the sample data:

```bash
npm run db:seed
```

**Warning:** The seed script deletes all existing users, sessions,
tickets and comments before it creates the sample data. It runs
against the database that `DIRECT_URL` points to. Use it only for
development and test environments.

## Local development

Start the following processes in separate terminals, in this order:

```bash
npm run dev
npx inngest-cli@latest dev
npm run email
```

| Service                  | URL                   |
| ------------------------ | --------------------- |
| Application              | http://localhost:3000 |
| Inngest Dev Server       | http://localhost:8288 |
| Email preview (optional) | http://localhost:3001 |

The Inngest Dev Server is required, not optional. Password reset
emails are sent by a background function, and the application hands
the request over to Inngest. Without the Dev Server, "Forgot
password" fails.

The email preview uses port 3001 because the application already
occupies port 3000. Start the application first.

## Sample data

`npm run db:seed` creates sample tickets, comments and the following
user accounts:

| Email             | Password     |
| ----------------- | ------------ |
| `admin@admin.com` | `adminadmin` |
| `user@user.com`   | `useruser`   |

## Tests

- **Unit tests** – do not require a database:
  ```bash
  npm run test:unit
  ```
- **Start the test database** – starts the database in Docker on port
  `5433` and applies the migrations:
  ```bash
  npm run test:db:up
  ```
- **Full test suite** – runs all tests _(requires the test database
  to be running)_:
  ```bash
  npm test
  ```
- **Stop the test database** – shuts down the container and removes
  it:
  ```bash
  npm run test:db:down
  ```

> [!NOTE]
> The test database runs entirely in memory. After every container
> restart (including after `test:db:down`), the data and schema are
> lost—simply run `npm run test:db:up` again before running the tests.
