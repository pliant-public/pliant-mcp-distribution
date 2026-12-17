# Pliant

Pliant is a corporate spend platform. The Pliant connector brings your
organization's spend, cards, receipts and accounting data into Microsoft 365
Copilot and Copilot Studio. Every answer and action follows the access you
already have in Pliant.

## Publisher

Pliant GmbH, Berlin, Germany. [getpliant.com](https://www.getpliant.com)

## Prerequisites

- A Pliant organization with the **Pliant MCP** module turned on. An admin turns
  it on in **Settings > Modules**.
- A Pliant account for each person who connects.

## Authentication

The connector uses OAuth 2.0. Each person signs in with their own Pliant account
the first time Copilot calls the connector, and approves access. No Client ID,
secret or API key is needed from the user. Finance admins and owners see their
whole organization. Members see only their own cards, transactions and receipts.

## Supported tools

- **Spend and transactions:** search transactions, analyze spend by period,
  merchant, team or category, and find transactions missing receipts or coding.
- **Receipts:** find receipts, read their extracted data, and attach a receipt to a transaction.
- **Cards:** look up cards, limits and controls, lock or unlock a card, and
  request a card or a limit change.
- **Members and teams:** look up members and teams, and manage team membership.
- **Accounting:** read and update accounting coding, custom fields and splits.
- **Transfers:** manage beneficiaries and prepare bank transfer drafts for approval.

## Get started

Ask: "Which Pliant account and organization am I connected to?"

Then try:

- "Which of my transactions this month are missing a receipt?"
- "What did we spend on software last quarter, grouped by merchant and currency?"

Review any proposed change before you approve it.

## Known issues and limitations

- The connector cannot move money, make payments, or approve or send transfers.
  Transfer approval happens in the Pliant app with multi-factor authentication.
- Full card numbers, CVVs and PINs are never available.
- An empty result usually means the data is outside your permissions.
- Amounts in different currencies are reported separately, never summed.
- Limit change requests return their request status. They do not confirm that a
  new limit is applied.

## Support

Contact [Pliant support](https://www.getpliant.com/en/support-request).
Read the [privacy policy](https://www.getpliant.com/pdf-document/mcp-connector-privacy-policy-2026-10-01.pdf)
and [terms](https://documents.getpliant.com/PLATFORM_TERMS_AND_CONDITIONS.pdf).
