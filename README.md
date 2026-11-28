# ContactList Web

An Angular interface for managing people and contact methods. Create and edit records, look up Brazilian postal codes, and search the directory by name, email, phone or city.

## Run the full local demo

1. Start the [ContactList Spring Boot API](https://github.com/Sanluis94/ContactList) on port 8080.
2. Use Node 18 and install locked dependencies with `npm ci`.
3. Run `npm start` and open `http://localhost:4200`.

The browser uses same-origin `/api` requests. Angular's development proxy forwards them to `http://localhost:8080`; set `CONTACTLIST_API_TARGET` before starting Angular to target a different local API port. CEP lookup requests go to ViaCEP and send only the entered postal code. If ViaCEP is unavailable, enter the address manually.

Use fictitious records only: the demo API is unauthenticated. The API defaults to in-memory storage; use its documented `local` profile if you need demo records to survive a restart.

## Verify

- `npm test -- --watch=false --browsers ChromeHeadless` runs the component and HTTP contract tests.
- `npm run build -- --configuration development` runs the Angular compiler and bundles the application.
- With both apps started, run `python scripts/smoke.py http://localhost:4200` from the API repository root to test the running proxy and create/read/update/list/delete calls.

A hosted build needs a same-origin reverse proxy for `/api` and a fallback to `index.html` for client-side routes. The Angular development proxy is not part of the built client. Do not expose the unauthenticated demo to the public Internet.
