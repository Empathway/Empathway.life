import { Paper, type PaperProps } from './Paper'

/** Lined paper with a rose margin. Text sits on the lines. Chat and footer. */
export function RuledPage(props: Omit<PaperProps, 'variant'>) {
  return <Paper {...props} variant="ruled" />
}
