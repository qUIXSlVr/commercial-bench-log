# Bench Log

A demonstration of a commercial QA record log. It records results produced under an existing approved procedure. It does not provide test instructions, operate equipment, or approve product release.

- Run `node check.mjs` to verify record rules.
- Run `node scripts/build.mjs` to produce the Worker deployment artifact.
- The deployed Worker expects a D1 binding named `DB`, the migration in `drizzle/`, and trusted Sites sign-in headers. Do not accept those headers directly from the public internet in a different hosting setup.
- Use fictional data in this prototype. Do not commit records, exports, deployment identifiers, or credentials to a public repository.
- Records saved in the earlier browser-only version are not copied to the database.

Copy `.openai/hosting.example.json` to `.openai/hosting.json` and supply your own Sites project ID before building. Keep that local manifest out of Git.
