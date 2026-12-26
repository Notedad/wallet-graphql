# Wallet

Start PostgreSQL, apply the migrations, and run two NestJS replicas behind nginx:

```sh
docker compose up --build
```

Alternatively run `make up`. Open http://localhost:3000/graphql or POST the
query below to that URL. Set `WALLET_PORT` to change the host port.
Use `docker compose ps` to check both replicas and `docker compose down`
to stop them while keeping the database.

## Query.user

```graphql
query {
  user(name: "Alice") {
    name
    accounts { id currency balance available }
  }
}
```

Names match exactly, including case. An unknown name returns `null`.
Accounts are ordered by ID and kept separate even for the same currency.
Amounts are summed in cents and returned in currency units.

- **balance** is completed credits minus completed debits, including refunds.
- **available** subtracts outstanding outgoing holds from the balance.
  A completed or failed child closes the entire hold, even if the captured
  amount is smaller. Only the captured amount is debited.
  Incoming holds and failed payments add no funds.

## Responses from the seeded database

### Alice

```json
{
  "data": {
    "user": {
      "name": "Alice",
      "accounts": [
        { "id": 101, "currency": "USD", "balance": 5723.68, "available": 5423.68 },
        { "id": 102, "currency": "USD", "balance": 501.23, "available": 301.23 },
        { "id": 103, "currency": "EUR", "balance": 972.62, "available": 972.62 },
        { "id": 104, "currency": "GBP", "balance": 0, "available": 0 }
      ]
    }
  }
}
```

### Bob

```json
{
  "data": {
    "user": {
      "name": "Bob",
      "accounts": [
        { "id": 201, "currency": "USD", "balance": 620.57, "available": 560.57 },
        { "id": 202, "currency": "EUR", "balance": 309.4, "available": 309.4 },
        { "id": 203, "currency": "EUR", "balance": 150, "available": 116.67 }
      ]
    }
  }
}
```

### Charlie

```json
{
  "data": {
    "user": {
      "name": "Charlie",
      "accounts": [
        { "id": 301, "currency": "USD", "balance": 1047.23, "available": 1047.23 },
        { "id": 302, "currency": "GBP", "balance": 0, "available": 0 }
      ]
    }
  }
}
```

## Tests

With Node.js 24, run `npm ci` and `npm test` for the unit tests.
With the stack running on fresh seed data, run
`node --test tests/graphql.mjs` to verify the examples above against the API.
