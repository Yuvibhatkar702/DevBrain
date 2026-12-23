# Personal_Lerning

DevBrain - A Personal Learning Management System.

## Study workspace

The client uses the same-origin `/api` endpoint by default. Set `VITE_API_URL` when the client and server are hosted separately. In development Vite proxies API requests to port 5000. Configure the database and authentication secrets in the server environment or `server/.env`.

## Connect DEVI on a hosted API

Configure the **backend** environment, then restart the API. Never put model secrets in the frontend, a VITE variable or source control. For example, set `AI_PROVIDER=gemini` and add `GEMINI_API_KEY` as a backend secret. Remove an old `AI_MODEL` override to use the default `gemini-3.1-flash-lite`. You can also use `groq`, `openai` or `mistral` with the corresponding provider key or `AI_API_KEY`. A provider-specific key takes priority.

Explicit `local` mode ignores hosted keys. If the provider is blank, a recognized generic key prefix or a single provider key selects hosted inference. For ambiguous keys select the provider explicitly. With no key DEVI uses local inference. On a cloud API, 127.0.0.1 means the API machine itself. It cannot reach a laptop's model there.

Hosted requests only fall back to local inference when `AI_LOCAL_FALLBACK=true`. Enable this if a second, trusted inference service is ready to receive the same study content. Without it, hosted failures return directly.

After deployment, sign in and ask “Explain React with an example” in the tutor. Then generate a five-question quiz. If either fails, check the API logs for model HTTP status. Check credentials and access for 401/403, model name for 404, and quota for 429. The API health endpoint alone does not test inference.

## Run DEVI without a paid API

The API can run an instruction model on its own host. Put `AI_PROVIDER=local` in `server/.env`. The default model name is `devi-local` and the default inference URL is `http://127.0.0.1:8081/v1`.

On Windows, the backend recognizes the YuviStack installation at `%LOCALAPPDATA%\YuviStack\runtime\llama-server.exe` and `%LOCALAPPDATA%\YuviStack\qwen.gguf`. On a fresh machine, extract a current llama.cpp release for your OS and download a Q4_K_M GGUF instruction model. Set `AI_LLAMA_SERVER` and `AI_GGUF_PATH` in the server environment to the absolute executable and model paths when using a different location. [llama.cpp releases](https://github.com/ggml-org/llama.cpp/releases) · [Qwen2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/tree/main)

`npm run dev` and `npm start` (after building the server) start the installed model in the background. The first request may need to wait for it to load. The backend checks every 30 seconds and restarts the model if its process exits. Connect to `http://127.0.0.1:8081/v1/models` on the API machine to check readiness. The model runs with one inference slot and consumes host memory and CPU while serving requests.

For a hosted deployment, keep the model files on persistent storage on the API host, or run an OpenAI-compatible inference service on its private network. For a separate service, set `AI_LOCAL_URL` to its private base URL ending in `/v1` and `AI_LOCAL_MODEL` to the served model name. The inference host must stay online for students to receive answers.

## Optional supporter checkout

Billing is disabled by default. To test the ₹99 one-time supporter pass, set `BILLING_ENABLED=true`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` on the API server. Use test-mode keys first. Set `CLIENT_URL` to the frontend origin. Register the server URL ending in `/api/billing/webhook` for the `payment_link.paid` event with the same webhook secret. Open Settings → Billing to test checkout. The server verifies the signed webhook or fetches payment status from Razorpay when the buyer returns. Test and live passes are recorded separately.

## Java, C and C++ compiler

Signed-in students can run Java, C and C++ from the subject editor and Code Lab. Set `COMPILER_PISTON_URL` to the v2 API base URL of a private Piston instance with Java and GCC installed. When this setting is empty, clicking Run sends the active program and its input to Wandbox and displays the result in the output panel. Python and JavaScript run in the browser.
