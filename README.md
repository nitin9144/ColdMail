# Mail & Calendar Assistant

A small private chat app for asking questions about Gmail and Google Calendar. The backend connects to only the Gmail and Google Calendar MCP servers and uses Groq's `openai/gpt-oss-120b` model. Gmail tools are read-only; calendar tools can read and create events. The assistant creates an event only when you explicitly ask it to schedule one.

## Configure

1. In `backend/.env`, set:
   - `APP_PASSWORD` to a private password for this single-user app.
   - `JWT_SECRET` to a long, random secret.
   - `GROQ_API_KEY` to your Groq API key.
   - Add your Google OAuth client ID and secret to the Gmail and Calendar settings. The example uses Google's hosted MCP endpoints with read-only Gmail and Calendar event access scopes.
2. In Google Cloud, add these exact redirect URIs to the OAuth client:
   - `http://localhost:8000/api/integrations/gmail/callback`
   - `http://localhost:8000/api/integrations/calendar/callback`
3. Use a Web application OAuth client and add both redirect URIs above. The same client ID and secret can be used for both services.
4. Keep `JWT_SECRET` stable. It is also used to encrypt the saved OAuth tokens in `backend/.mcp-oauth.enc`. Never commit this file or share the OAuth client secret.
5. In `frontend/.env.local`, set `NEXT_PUBLIC_SERVER_URL=http://localhost:8000`.

The backend `.env` file is ignored by Git. Use `.env.example` as the template and keep your credentials only in the local `.env` file.

## Run locally

In one terminal:

```powershell
cd backend
npm install
npm run dev
```

In another terminal:

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with `APP_PASSWORD`.

## Safety and scope

- The backend uses an HTTP-only session cookie and requires the configured app password.
- Google OAuth uses authorization code + PKCE and stores refresh tokens encrypted on disk. Start the OAuth connection from the Connections page.
- Only Gmail and Calendar MCP servers are registered. Gmail mutations and calendar updates/deletions are excluded from the available tools.
- Email content is treated as untrusted data. Do not configure MCP endpoints you do not trust; connected MCP servers can access the Google account they authorize.
- The frontend only reports whether an MCP endpoint URL is configured; actual connectivity is confirmed when a tool is used.
