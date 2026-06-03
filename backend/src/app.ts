import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import departmentsRoutes from './modules/departments/departments.routes';
import categoriesRoutes from './modules/categories/categories.routes';
import entriesRoutes from './modules/entries/entries.routes';
import auditLogsRoutes from './modules/auditLogs/auditLog.routes';
import entryUsageLogsRoutes from './modules/entryUsageLogs/entryUsageLogs.routes';
import { errorHandler } from './middlewares/errorHandler';
import favoritesRoutes from './modules/favorites/favorites.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/departments', departmentsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/entries', entriesRoutes);
app.use('/api/audit-logs', auditLogsRoutes);
app.use('/api/entry-usage-logs', entryUsageLogsRoutes);
app.use('/api/favorites', favoritesRoutes);

app.use(errorHandler);

export default app;
