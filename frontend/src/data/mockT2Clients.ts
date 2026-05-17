// Mock data for T2 Reporting - Software local de trasabilitate
// Displays company clients and their application links

export interface T2AppLink {
    id: string;
    name: string;
    description?: string;
    url: string;
}

export interface T2Client {
    id: string;
    name: string;
    code?: string;
    description?: string;
    imageUrl?: string;
    apps: T2AppLink[];
}

export const mockT2Clients: T2Client[] = [
    {
        id: 'client-1',
        name: 'Client ABC',
        code: 'ABC-001',
        description: 'Main automotive supplier',
        imageUrl: 'https://picsum.photos/seed/client-abc/100/100',
        apps: [
            {
                id: 'app-1-1',
                name: 'Traceability System',
                description: 'Product tracking and traceability',
                url: 'https://t2-trace.local/abc',
            },
            {
                id: 'app-1-2',
                name: 'Production Orders',
                description: 'View and manage production orders',
                url: 'https://t2-orders.local/abc',
            },
        ],
    },
    {
        id: 'client-2',
        name: 'Client XYZ',
        code: 'XYZ-002',
        description: 'Electronics manufacturing partner',
        imageUrl: 'https://picsum.photos/seed/client-xyz/100/100',
        apps: [
            {
                id: 'app-2-1',
                name: 'Traceability System',
                description: 'Product tracking and traceability',
                url: 'https://t2-trace.local/xyz',
            },
            {
                id: 'app-2-2',
                name: 'Quality Reports',
                description: 'Quality control documentation',
                url: 'https://t2-quality.local/xyz',
            },
            {
                id: 'app-2-3',
                name: 'Shipment Tracking',
                description: 'Track outbound shipments',
                url: 'https://t2-shipments.local/xyz',
            },
        ],
    },
    {
        id: 'client-3',
        name: 'Client DEF',
        code: 'DEF-003',
        description: 'Subcontractor for specialized components',
        imageUrl: 'https://picsum.photos/seed/client-def/100/100',
        apps: [
            {
                id: 'app-3-1',
                name: 'Component Inventory',
                description: 'Track component stock levels',
                url: 'https://t2-inventory.local/def',
            },
            {
                id: 'app-3-2',
                name: 'Traceability System',
                description: 'Product tracking and traceability',
                url: 'https://t2-trace.local/def',
            },
        ],
    },
    {
        id: 'client-4',
        name: 'Client GHI',
        code: 'GHI-004',
        description: 'Premium materials supplier',
        imageUrl: 'https://picsum.photos/seed/client-ghi/100/100',
        apps: [
            {
                id: 'app-4-1',
                name: 'Material Certifications',
                description: 'Material quality certificates and specs',
                url: 'https://t2-certs.local/ghi',
            },
            {
                id: 'app-4-2',
                name: 'Batch Tracking',
                description: 'Track material batches and lots',
                url: 'https://t2-batches.local/ghi',
            },
        ],
    },
    {
        id: 'client-5',
        name: 'Client JKL',
        code: 'JKL-005',
        description: 'Packaging and logistics provider',
        imageUrl: 'https://picsum.photos/seed/client-jkl/100/100',
        apps: [
            {
                id: 'app-5-1',
                name: 'Shipment Tracking',
                description: 'Track outbound shipments',
                url: 'https://t2-shipments.local/jkl',
            },
            {
                id: 'app-5-2',
                name: 'Delivery Confirmations',
                description: 'Confirm and document deliveries',
                url: 'https://t2-delivery.local/jkl',
            },
            {
                id: 'app-5-3',
                name: 'Traceability System',
                description: 'Product tracking and traceability',
                url: 'https://t2-trace.local/jkl',
            },
        ],
    },
];
