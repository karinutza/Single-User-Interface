// Mock data for subdepartments
// Extends the database Departments table structure with frontend-only image field

export interface SubDepartmentTool {
    id: string;
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
}

export interface SubDepartment {
    id: string;
    name: string;
    description?: string;
    parentDepartmentId?: string;
    imageUrl?: string; // Frontend only - will be added to DB later
    isActive: boolean;
    createdAt?: string;
    tools?: SubDepartmentTool[];
}

export const mockSubdepartments: SubDepartment[] = [
    {
        id: 'subdept-1',
        name: 'Manufacturing',
        description: 'Production and assembly operations',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=MFG',
        isActive: true,
        createdAt: '2026-01-15',
        tools: [
            {
                id: 'tool-mfg-1',
                name: 'Production Monitor',
                description: 'Real-time production line monitoring',
                logoUrl: 'https://placehold.co/64x64/1f2937/f9fafb?text=PM',
                targetUrl: 'https://prod-monitor.local',
            },
            {
                id: 'tool-mfg-2',
                name: 'Work Order System',
                description: 'Manage and track work orders',
                logoUrl: 'https://placehold.co/64x64/374151/f3f4f6?text=WO',
                targetUrl: 'https://workorder.local',
            },
        ],
    },
    {
        id: 'subdept-2',
        name: 'Quality Assurance',
        description: 'Quality control and testing processes',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/065f46/d1fae5?text=QA',
        isActive: true,
        createdAt: '2026-01-15',
        tools: [
            {
                id: 'tool-qa-1',
                name: 'Test Case Manager',
                description: 'Create and manage test cases',
                logoUrl: 'https://placehold.co/64x64/065f46/d1fae5?text=TC',
                targetUrl: 'https://testcase.local',
            },
            {
                id: 'tool-qa-2',
                name: 'Defect Tracker',
                description: 'Track and report quality issues',
                logoUrl: 'https://placehold.co/64x64/047857/a7f3d0?text=DT',
                targetUrl: 'https://defecttracker.local',
            },
        ],
    },
    {
        id: 'subdept-3',
        name: 'Logistics',
        description: 'Supply chain and warehousing',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/7c3aed/ede9fe?text=LOG',
        isActive: true,
        createdAt: '2026-01-15',
        tools: [
            {
                id: 'tool-log-1',
                name: 'Warehouse System',
                description: 'Manage warehouse inventory and operations',
                logoUrl: 'https://placehold.co/64x64/7c3aed/ede9fe?text=WMS',
                targetUrl: 'https://warehouse.local',
            },
        ],
    },
    {
        id: 'subdept-4',
        name: 'Engineering',
        description: 'Design and product development',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/0369a1/e0f2fe?text=ENG',
        isActive: true,
        createdAt: '2026-01-15',
        tools: [
            {
                id: 'tool-eng-1',
                name: 'CAD System',
                description: 'Computer-aided design and modeling',
                logoUrl: 'https://placehold.co/64x64/0369a1/e0f2fe?text=CAD',
                targetUrl: 'https://cad.local',
            },
            {
                id: 'tool-eng-2',
                name: 'Simulation Software',
                description: 'Run engineering simulations',
                logoUrl: 'https://placehold.co/64x64/0284c7/e0f2fe?text=SIM',
                targetUrl: 'https://simulation.local',
            },
        ],
    },
    {
        id: 'subdept-5',
        name: 'IT Support',
        description: 'Technical infrastructure and support',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/92400e/fef3c7?text=IT',
        isActive: true,
        createdAt: '2026-01-15',
        tools: [
            {
                id: 'tool-it-1',
                name: 'Ticket System',
                description: 'IT support ticket management',
                logoUrl: 'https://placehold.co/64x64/92400e/fef3c7?text=TKT',
                targetUrl: 'https://tickets.local',
            },
            {
                id: 'tool-it-2',
                name: 'Asset Management',
                description: 'Track IT assets and hardware',
                logoUrl: 'https://placehold.co/64x64/a16207/fef3c7?text=AM',
                targetUrl: 'https://assets.local',
            },
        ],
    },
];
