# CRM frontend

See the root README for combined setup. From the repository root:

```powershell
python -m http.server 5173 --bind 127.0.0.1 --directory crm-front
```

Open `http://127.0.0.1:5173/html/index.html`; run the API separately on port 8000. No server change is required for the current local CORS configuration.
