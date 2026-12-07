# repositories/

Every database query lives here, one file per collection. Routes and
services never call `Order.find(...)` themselves: they call
`orderRepository.list(...)`.

Why:

- **One place per collection.** To see every way orders are read or
  written (and so which indexes they need), open one file.
- **Routes stay about HTTP.** A route reads the request, calls a repository
  or service, and sends the answer.
- **Swappable and testable.** A test can replace a repository with a fake
  one, without a database.

Each query that runs often has an index in its model file. Check that the
indexes are really used with `npm run explain-queries`.
