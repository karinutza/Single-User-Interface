import { createFileRoute } from '@tanstack/react-router'
import SubDepartmentDetailPage from '../pages/SubDepartmentDetailPage'

export const Route = createFileRoute('/subdepartment/$id')({
  component: SubDepartmentDetailPage,
})
