# ZCC Depot Compliance Hub

## Preview
Open `compliance.html` in a modern browser. The page uses `compliance.css` and `compliance.js` in the same directory. Google Fonts require internet; system fonts are fallbacks.

## Add to Replit
1. Extract the ZIP locally.
2. Upload the three `compliance.*` files into a public/static directory of your Replit project (or another directory served as static files).
3. Configure your app/router/server to serve `compliance.html` at `/compliance`, or link directly to its actual served path.
4. Add a navigation item for Compliance under Capabilities using your project's existing navigation implementation.
5. Check that CSS and JS paths resolve relative to the HTML path, and test all three demos.

**Important:** This is a standalone page, not a patch to the existing ZCC Depot application. Without the current source tree, routing/navigation cannot be integrated safely. If the site is a React SPA, port this into its components rather than replacing the app entrypoint.

## Compliance editorial guardrails
- Framework cards describe general considerations, not verified ZCC certifications.
- No product-specific attestation, BAA coverage, feature availability, or legal conclusion is asserted.
- Confirm claims using approved current Zendesk, AWS and regulator sources before external demos.
- Demo checklists are illustrative and do not perform real enforcement.
- Do not enter live PHI, cardholder data, or personal information into demo pages.
