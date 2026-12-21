# Bengal Map Studio membership deployment

This branch targets Netlify. The GitHub Pages workflows on the main branch publish the existing free demonstration only. Do not publish this branch to Pages or merge it into a Pages deployment. The standalone editor remains separate.

## Connect the hosted studio

1. In Netlify, import IndianGeostrat/BengalMapStudio. Choose the production branch hosted-studio and leave the base directory empty. The build command is npm run build and the published directory is public. Only the sign-in screen and emblem are public on that host.
2. Enable Netlify Identity, open registration and confirmation emails. Keep email autoconfirm off. Set the site URL to the production HTTPS origin and verify a real confirmation email opens that origin. Enable signup abuse protection and check email limits before public launch.
3. Run npm install, npm test and npm run build with Node 22 or newer. Use Netlify Dev or a separate test site for the Identity and Blobs integration. Verify the first ten exports, the eleventh refusal, email confirmation, logout and a second account. The editor sends map settings and measured label widths for rendering. The service stores hashed account keys, up to ten export fingerprints and subscription references. Browser drafts are scoped by account.
4. After smoke tests, link the hosted site from the GitHub Pages project page. Remove the free hosted demo if it should no longer be accessible. Public source history and previously downloaded copies cannot be locked by this service.

## Monthly subscriptions

India costs INR 20. Bangladesh costs BDT 40. A personal UPI address cannot activate recurring merchant billing. Activate a Razorpay merchant account and Subscriptions. Confirm INR UPI AutoPay eligibility and international recurring card approval for BDT separately. If unsupported, keep that currency disabled.

Use Netlify environment variables restricted to Functions. Never commit keys or paste them in chat. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Create monthly plans with interval 1, one priced at 2000 paise and the other at 4000 poisha. Configure RAZORPAY_PLAN_INR and, only if approved, RAZORPAY_PLAN_BDT. Leaving a plan ID unset disables that checkout. BILLING_ENABLED must equal true to start any checkout.

Test first with test keys and test plans in an isolated test deployment. Confirm billing, cancellation, failed payment, expiry and recovery. Switch to live keys and live plans only after verifying the receiving merchant and both displayed prices. Use a separate site and store for tests. Do not enable billing in untrusted previews.

The hosted checkout requires customer consent. The 10-export allowance is lifetime per verified account. Editing and project saving do not use credits. The server counts a generated map before delivery. A retry with the same request ID and identical map does not cost a second credit. No automatic payment follows the trial. An approved subscription allows unlimited exports during verified paid periods, monthly for up to 12 charges. Renewal beyond that term requires fresh approval. The account panel provides cancellation. The service checks Razorpay directly on access and export instead of trusting browser redirects.

A provider timeout can leave an account marked processing. Reconcile the studio_reference in Razorpay with the billing lock in studio-accounts-v1 before resolving it. Never retry an uncertain subscription creation blindly. Monitor provider errors, storage use and hosting costs. Publish your business contact, privacy, cancellation and refund terms before accepting customers.

## Scope

Only the hosted export API is metered. The user controls their browser and can copy visible previews. This is not DRM. Tests use simulated billing and storage. They never create real accounts or charges.
