// Mock data for general applications/tools that everyone has access to
// Structured to match the backend Entries table

export interface GeneralApp {
    id: string;
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
    entryType: 'general' | 'app' | 'link' | 'request' | 'reporting';
    departmentId?: number | string;
    categoryId?: number | string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

const now = new Date().toISOString();

export const mockGeneralApps: GeneralApp[] = [
    {
        id: 'general-1',
        name: 'M365 Copilot',
        description: 'Asistent bazat pe AI integrat în Microsoft 365 pentru suport în activități de lucru.',
        logoUrl: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=64',
        targetUrl: 'https://copilot.microsoft.com',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-2',
        name: 'Udemy',
        description: 'Platformă de e-learning utilizată pentru training și dezvoltare profesională.',
        logoUrl: 'https://www.google.com/s2/favicons?domain=udemy.com&sz=64',
        targetUrl: 'https://udemy.com',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-3',
        name: 'Workday',
        description: 'Platformă cloud pentru management HR, procese administrative și date de personal.',
        logoUrl: 'https://www.google.com/s2/favicons?domain=workday.com&sz=64',
        targetUrl: 'https://workday.com',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-4',
        name: 'Ease',
        description: 'Aplicație cloud utilizată pentru audit intern și managementul conformității.',
        logoUrl: 'https://www.google.com/s2/favicons?domain=ease.com&sz=64',
        targetUrl: 'https://ease.com',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-5',
        name: 'Paperless comunicare cu PLM7',
        description: 'Soluție internă pentru schimb de documente digitale între procese și SAP PLM7.',
        logoUrl: 'https://placehold.co/64x64/f59e0b/ffffff?text=PLM',
        targetUrl: 'https://plm7.local',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-6',
        name: 'Reporting tools',
        description: 'Set de instrumente utilizate pentru raportări operaționale și manageriale.',
        logoUrl: 'https://placehold.co/64x64/ef4444/ffffff?text=REP',
        targetUrl: 'https://reporting.local',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-7',
        name: 'Dashboard indicatori productie',
        description: 'Dashboard local pentru monitorizarea indicatorilor cheie de producție.',
        logoUrl: 'https://placehold.co/64x64/10b981/ffffff?text=PROD',
        targetUrl: 'https://dashboard-production.local',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-8',
        name: 'Dashboard BD OEE',
        description: 'Dashboard local pentru monitorizarea indicatorului OEE (Overall Equipment Effectiveness).',
        logoUrl: 'https://placehold.co/64x64/3b82f6/ffffff?text=OEE',
        targetUrl: 'https://dashboard-oee.local',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
    {
        id: 'general-9',
        name: 'T-II',
        description: 'Software local de trasabilitate pentru urmărirea produselor și componentelor în producție.',
        logoUrl: 'https://placehold.co/64x64/6366f1/ffffff?text=T-II',
        targetUrl: 'https://t2.local',
        entryType: 'general',
        departmentId: 'main',
        isActive: true,
        createdAt: now,
        updatedAt: now,
    },
];
