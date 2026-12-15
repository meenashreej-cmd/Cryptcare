# CryptCare | Local Windows demo

Use only fictional records. This educational project has no clinical validation.
Install Python 3.12 (py launcher or python3.12), Node.js LTS with npm and Ollama for Windows. Reopen your terminal.
Extract the entire archive into a new writable folder. Stop any other copy using ports 5173 or 8000.
Double-click Start-CryptCare.bat. The first run needs internet for the Python and npm packages and the nemotron-3-nano:4b model. A GPU is optional.
Open http://127.0.0.1:5173 and leave the terminal open. Stop the launcher with Ctrl+C.
If initial setup was interrupted, rerun Start-CryptCare.bat --setup from a terminal.
The launcher creates a local SQLite database and random keys under .cryptcare-demo. Do not share that folder or logs.

Register fictional users. For an example.org email, use the latest development OTP printed in the local terminal. Staff may also need authenticator enrollment. Professional licenses are checked against the mock registry in app/data/license_registry.py. Use a new local demo folder and keep generated state private.
For shared workflows use the patient profile ID, request the relevant permissions and approve them from the patient's Access Requests screen.
English educational prompts use local Ollama. The Tamil FAQ contains fixed prewritten responses. Generated output may be wrong or redacted. Do not use this demo for treatment decisions.
See TEST-RESULTS.md for coverage.

## Hosted preview
Use cryptcare-ai-frontend as the Vercel project root. The default same-origin API rewrite targets cryptcare-backend.onrender.com. Check VITE_API_URL overrides before release.
Use Python 3.12 on Render with production secrets, exact frontend CORS origins, persistent upload storage and configured SMTP. Review database migrations (including the new medication_administrations consent resource for native ENUM columns) in staging first. Do not point preview tests at production data.
The hosted API cannot use a laptop's loopback Ollama. Local model inference is disabled in the Render blueprint. The prewritten Tamil FAQ runs in the frontend.
