// Instance settings that domain views show as DNS records to add.
export const domainViewConfig = (env: Cloudflare.Env) => ({
  cnameTarget: env.CF_CNAME_TARGET ?? '',
  workerName: env.CF_WORKER_NAME,
})
