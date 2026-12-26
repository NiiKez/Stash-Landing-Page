/** Stand in for the details below when they are not set, so that a fork builds too. `npm run launch-check` doesn't let them go live. */
export const PLACEHOLDER = { name: 'Jane Doe', email: 'support@example.com' } as const;

/** Who runs the site, and where to write to. Both come from the environment when the site is built: see .env.example.
    Not for components that run in the browser: the environment isn't there. Hand them the value as a prop. */
export const OWNER = {
  name: process.env.OWNER_NAME || PLACEHOLDER.name,
  email: process.env.SUPPORT_EMAIL || PLACEHOLDER.email,
} as const;
