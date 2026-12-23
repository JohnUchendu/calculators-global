/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://www.moneytoolslab.com',
  generateRobotsTxt: true,
  // There is no reliable per-URL revision ledger. Builds are not content updates.
  autoLastmod: false,
  transform: async (_, path) => ({ loc: path }),
  robotsTxtOptions: { policies: [{ userAgent: '*', allow: '/' }] },
};
