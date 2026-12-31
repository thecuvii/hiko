import { Context } from 'effect'
import { initLogger } from 'evlog'
import type { AuditableLogger } from 'evlog'
import { createLoggerStorage } from 'evlog/toolkit/storage'
import { loggingConfig } from './logging-config'

initLogger(loggingConfig)

// SDK callbacks use evlog's async scope; Effect fibers receive the same logger as a service.
export class LoggerContext extends Context.Service<LoggerContext, AuditableLogger>()('hiko/LoggerContext') {
  static readonly scope = createLoggerStorage('Hiko request or job context.', 'hiko/request-logging')
}
