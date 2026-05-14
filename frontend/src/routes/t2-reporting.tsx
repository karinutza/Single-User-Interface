import { createFileRoute } from '@tanstack/react-router'
import T2ReportingPage from '../pages/T2ReportingPage'

export const Route = createFileRoute('/t2-reporting')({
  component: T2ReportingPage,
})
