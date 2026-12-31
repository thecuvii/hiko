import { runCli } from './run-cli'

process.exitCode = await runCli(process.argv)
