// Fails if visible text holds square brackets, [DECIDE], [CHECK] or lorem. Build first.
import { scanText } from '../lib/release/text-scan.ts'

const problems = scanText(process.cwd(), process.argv[2] ?? '.next')
for (const problem of problems) console.log(`- ${problem}`)
console.log(problems.length === 0 ? 'Text check passed' : `Text check failed: ${problems.length}`)
process.exit(problems.length === 0 ? 0 : 1)
