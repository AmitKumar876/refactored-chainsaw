# Loyalty Wallet

A small, browser-based organizer for loyalty cards. Add a merchant name and
membership number, then optionally attach an issued Apple Wallet pass URL,
Google Wallet save URL, or both. Cards are stored in the browser's local
storage and stay on that device.

## Run it

From the repository directory, run `python3 -m http.server 8000`, then open
`http://localhost:8000` in a modern browser. No build step or dependencies are
required.

## Wallet passes

This app organizes existing passes; it does not create or sign wallet passes.
Apple Wallet passes must be signed with a pass certificate, and Google Wallet
save links must be issued for a configured Wallet issuer. Create those passes
with your authorized pass issuer or service, then paste its HTTPS URL into the
matching field. Wallet actions are shown only when a URL is provided.

The card data is kept in local browser storage, so it is not synchronized
between devices and may be removed when browser data is cleared. Avoid storing
sensitive information in card notes.
