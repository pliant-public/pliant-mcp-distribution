# Pliant MCP

Connect your AI assistant to your Pliant organization. Work with corporate spend,
transactions, receipts, cards, members and accounting data using your existing
Pliant permissions.

![Pliant](assets/pliant-icon.png)

## Connect

An admin activates **Settings > Modules > Pliant MCP**. Each member then signs in
with their own Pliant account. Installing a plugin does not grant account access.

- [Setup for each AI tool](https://customer-api.getpliant.com/docs/mcp-setup)
- [Microsoft Copilot walkthrough](https://customer-api.getpliant.com/docs/mcp-quickstart-copilot)
- [Access and permissions](https://customer-api.getpliant.com/docs/mcp-access-permissions)

Remote endpoint: `https://mcp.getpliant.com/mcp` (Streamable HTTP, OAuth 2.1).
This repository contains connection and directory metadata, not the hosted server.

Cursor and Antigravity need a **Client ID** for your AI tool. Open
**Settings > MCP** in Pliant, pick the tool and copy its Client ID. Each tool has
its own Client ID. Neither tool needs a client secret.

### Cursor

When you install the plugin, Cursor asks for `CLIENT_ID`. Paste the **Cursor**
Client ID, then click **Connect** on `pliant`, sign in and approve.

If the browser shows a callback error, close other Cursor windows and retry.

### Antigravity

When you install the plugin, Antigravity asks for `PLIANT_CLIENT_ID`. Paste the
**Antigravity** Client ID. The server stays disabled until you fill it in.
Then authenticate `pliant` with your Pliant account.

Do not reuse the Cursor, ChatGPT or Copilot Client ID in another tool.
Never commit tokens or secrets.

### Other MCP clients

Use the server URL above and the Client ID for your tool. The
[setup guide](https://customer-api.getpliant.com/docs/mcp-setup) covers VS Code,
Codex CLI and other clients.

## Try it

- Which Pliant account and organization am I connected to?
- Which of my transactions this month are missing receipts?
- What did we spend on software last quarter, grouped by merchant and currency?

Review proposed changes before approving them. Available actions depend on your
role and enabled modules.

## Help and policies

- [Support](https://www.getpliant.com/en/support-request)
- [Privacy](https://www.getpliant.com/pdf-document/mcp-connector-privacy-policy-2026-10-01.pdf)
- [Terms](https://documents.getpliant.com/PLATFORM_TERMS_AND_CONDITIONS.pdf)
- [Security](SECURITY.md)
- [License](LICENSE) (MIT, covers the files in this repository only)

This is a distribution candidate. Inclusion here does not mean a directory has
accepted or published a listing.
