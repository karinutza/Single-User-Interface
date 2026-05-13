import { createFileRoute } from '@tanstack/react-router'
import HistoryActivityPage from "../pages/HistoryActivityPage";

export const Route = createFileRoute('/history')({
  component: HistoryActivityPage,
})
