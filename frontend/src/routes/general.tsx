import { createFileRoute } from '@tanstack/react-router'
import GeneralPage from '../pages/GeneralPage';

export const Route = createFileRoute('/general')({
  component: GeneralPage,
})
