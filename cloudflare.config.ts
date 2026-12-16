export default {
  ...(process.env.CLOUDFLARE_ACCOUNT_ID
    ? { accountId: process.env.CLOUDFLARE_ACCOUNT_ID }
    : {}),
  worker: {
    name: "strataboot-website",
    compatibilityDate: "2026-12-16",
    domains: ["strataboot.org", "www.strataboot.org"],
    observability: {
      enabled: true,
    },
  },
};
