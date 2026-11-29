# Personal_Lerning

DevBrain - A Personal Learning Management System.

## Study workspace

The client uses the same-origin `/api` endpoint by default. Set `VITE_API_URL` when the client and server are hosted separately. In development Vite proxies API requests to port 5000. Configure the database and authentication secrets in the server environment or `server/.env`. Use `AI_API_KEY` for the Mistral-backed tutor.

## Optional supporter checkout

Billing is disabled by default. To test one-time INR payments, set `BILLING_ENABLED=true`, `SUPPORTER_PRICE_PAISE`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` on the API server. Use test-mode keys first. Set `CLIENT_URL` to the frontend origin. Register the server URL ending in `/api/billing/webhook` for the `payment_link.paid` event with the same webhook secret. Open Settings → Billing to test checkout. The server verifies the signed webhook or fetches payment status from Razorpay when the buyer returns. Test and live passes are recorded separately.

## Java, C and C++ compiler

Run a private [Piston](https://github.com/engineer-man/piston) instance with Java and GCC runtimes. Set COMPILER_PISTON_URL to its v2 API base URL in the API server environment. Signed-in students can run these languages from the subject editor and Code Lab. Python and JavaScript run in the browser.
