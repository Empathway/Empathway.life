import type { Metadata } from 'next'
import { EmptyTool } from '@/components/reset/EmptyTool'
import { tools } from '@/components/reset/tools'

export const metadata: Metadata = { title: 'Reset frame · Empathway' }
export const dynamicParams = false
export const generateStaticParams = () => tools.map((tool) => ({ tool: tool.id }))

/** Preview builds only: the frame around an empty tool, kept for testing after the tools are built. */
export default async function Page({ params }: { params: Promise<{ tool: string }> }) {
  return <EmptyTool tool={(await params).tool} trial />
}
