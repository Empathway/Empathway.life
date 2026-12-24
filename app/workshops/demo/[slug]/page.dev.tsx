import { notFound } from 'next/navigation'
import { WorkshopMain } from '@/components/workshops/WorkshopMain'
import { toCards } from '@/lib/workshops/card'
import { demoWorkshops } from '@/tests/fixtures/workshops'

export const dynamicParams = false

const cards = () => toCards(demoWorkshops(new Date().toISOString().slice(0, 10)))

export const generateStaticParams = () => cards().map(({ slug }) => ({ slug }))

export const metadata = { title: 'Workshop demo (made-up data)' }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const card = cards().find((c) => c.slug === slug)
  if (!card) notFound()
  return <WorkshopMain card={card} base="/workshops/demo" />
}
