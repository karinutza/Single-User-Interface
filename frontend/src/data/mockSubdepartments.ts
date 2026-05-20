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
    // Materials Subdepartments
    {
        id: 'subdept-mat-1',
        name: 'Procurement',
        description: 'Supplier management and purchasing',
        parentDepartmentId: 'dept-materials',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Procurement',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-mat-2',
        name: 'Logistics',
        description: 'Warehouse and inventory management',
        parentDepartmentId: 'dept-materials',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Logistics',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // Quality Subdepartments
    {
        id: 'subdept-qual-1',
        name: 'Inspection',
        description: 'Product inspection and testing',
        parentDepartmentId: 'dept-quality',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Inspection',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-qual-2',
        name: 'Compliance',
        description: 'Standards and regulations compliance',
        parentDepartmentId: 'dept-quality',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Compliance',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // Engineering Subdepartments
    {
        id: 'subdept-eng-1',
        name: 'Maintenance',
        description: 'Equipment maintenance and repairs',
        parentDepartmentId: 'dept-engineering',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Maintenance',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-eng-2',
        name: 'Design',
        description: 'Product and process design',
        parentDepartmentId: 'dept-engineering',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Design',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // Finance Subdepartments
    {
        id: 'subdept-fin-1',
        name: 'Accounting',
        description: 'Financial accounting operations',
        parentDepartmentId: 'dept-finance',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Accounting',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-fin-2',
        name: 'Payroll',
        description: 'Salary and compensation management',
        parentDepartmentId: 'dept-finance',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Payroll',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // HR Subdepartments
    {
        id: 'subdept-hr-1',
        name: 'Recruitment',
        description: 'Hiring and onboarding',
        parentDepartmentId: 'dept-hr',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Recruitment',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-hr-2',
        name: 'Training',
        description: 'Employee training and development',
        parentDepartmentId: 'dept-hr',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Training',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // CI Subdepartments
    {
        id: 'subdept-ci-1',
        name: 'Process Optimization',
        description: 'Process improvement initiatives',
        parentDepartmentId: 'dept-ci',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Process+Opt',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-ci-2',
        name: 'Cost Reduction',
        description: 'Cost cutting and savings programs',
        parentDepartmentId: 'dept-ci',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Cost+Red',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // Production Subdepartments
    {
        id: 'subdept-prod-1',
        name: 'Manufacturing',
        description: 'Production and assembly operations',
        parentDepartmentId: 'dept-production',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Manufacturing',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-prod-2',
        name: 'Quality Control',
        description: 'In-line quality checks',
        parentDepartmentId: 'dept-production',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=QC',
        isActive: true,
        createdAt: '2026-01-15',
    },
    // IT Subdepartments
    {
        id: 'subdept-it-1',
        name: 'Infrastructure',
        description: 'Servers and network management',
        parentDepartmentId: 'dept-it',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Infrastructure',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-it-2',
        name: 'Applications',
        description: 'Software development and support',
        parentDepartmentId: 'dept-it',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=Applications',
        isActive: true,
        createdAt: '2026-01-15',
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
