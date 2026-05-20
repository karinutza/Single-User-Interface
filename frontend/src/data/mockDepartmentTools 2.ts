// Mock data for department-specific tools from the Excel catalog
// This will eventually come from the backend Entries table

export interface DepartmentTool {
    id: string;
    name: string;
    description: string;
    department: string;
    deploymentType: 'Cloud' | 'Local' | 'KE Internal';
    targetUrl?: string;
    isActive: boolean;
}

export const mockDepartmentTools: DepartmentTool[] = [
    // Materials & Logistics
    {
        id: 'tool-qclot',
        name: 'QCLot',
        description: 'Platform utilizată pentru organizarea și planificarea transporturilor inbound/outbound, declararea UIT, raportare Intrastat și gestionarea logistici.',
        department: 'Materials',
        deploymentType: 'Cloud',
        targetUrl: 'https://qclot.com/',
        isActive: true,
    },
    {
        id: 'tool-jidoka',
        name: 'Jidoka',
        description: 'Aplicație locală pentru comunicarea și automatizarea fluxului de materiale între depozit și SMT.',
        department: 'Materials',
        deploymentType: 'Local',
        isActive: true,
    },
    {
        id: 'tool-quote-win',
        name: 'Quote Win',
        description: 'Aplicație cloud utilizată pentru urmărirea ofertelor și procesul de cotații.',
        department: 'Materials',
        deploymentType: 'Cloud',
        isActive: true,
    },
    {
        id: 'tool-silicon-labs',
        name: 'Silicon Labs',
        description: 'Platformă cloud pentru documentație tehnică, descrieri de componente electronice și identificare de alternative.',
        department: 'Materials',
        deploymentType: 'Cloud',
        targetUrl: 'https://www.silabs.com/',
        isActive: true,
    },
    // Quality
    {
        id: 'tool-intelex',
        name: 'Intelex',
        description: 'Aplicație cloud pentru managementul acțiunilor corective/preventive și procese de calitate.',
        department: 'Quality',
        deploymentType: 'Cloud',
        targetUrl: 'https://www.intelex.com/',
        isActive: true,
    },
    {
        id: 'tool-sap-plm7',
        name: 'SAP PLM7',
        description: 'Modul SAP utilizat pentru gestionarea documentelor și produselor în lifecycle.',
        department: 'Quality',
        deploymentType: 'Local',
        isActive: true,
    },
    // Engineering
    {
        id: 'tool-room-alert',
        name: 'Room Alert',
        description: 'Aplicație cloud pentru monitorizarea temperaturii și umidității în zone critice.',
        department: 'Engineering',
        deploymentType: 'Cloud',
        targetUrl: 'https://romalert.com/',
        isActive: true,
    },
    {
        id: 'tool-cmms',
        name: 'CMMS',
        description: 'Aplicație locală pentru gestionarea echipamentelor și lucrărilor de service.',
        department: 'Engineering',
        deploymentType: 'Local',
        isActive: true,
    },
    {
        id: 'tool-minitab',
        name: 'Minitab',
        description: 'Software utilizat pentru analize statistice și controlul proceselor.',
        department: 'Engineering',
        deploymentType: 'Local',
        targetUrl: 'https://www.minitab.com/',
        isActive: true,
    },
    {
        id: 'tool-fuji-monitor',
        name: 'Fuji Monitor',
        description: 'Aplicație locală pentru monitorizarea și analiza datelor de producție provenite de la echipamentele Fuji.',
        department: 'Engineering',
        deploymentType: 'Local',
        isActive: true,
    },
    // Finance
    {
        id: 'tool-e-factura',
        name: 'E-Factura',
        description: 'Sistem local utilizat pentru procesarea facturilor electronice conform cerinței ANAF.',
        department: 'Finance',
        deploymentType: 'Local',
        targetUrl: 'https://www.anaf.ro/',
        isActive: true,
    },
    // HR
    {
        id: 'tool-websal',
        name: 'WebSal',
        description: 'Aplicație locală pentru administrarea salariilor și datelor de payroll.',
        department: 'HR',
        deploymentType: 'Local',
        isActive: true,
    },
    {
        id: 'tool-globalsal',
        name: 'GlobalSal',
        description: 'Aplicație locală pentru procesarea salariilor și raportări HR.',
        department: 'HR',
        deploymentType: 'Local',
        isActive: true,
    },
    // CI (Cost Initiative)
    {
        id: 'tool-kim-ci',
        name: 'KIM-CI Tool',
        description: 'Instrument intern utilizat pentru raportarea și monitorizarea inițiativelor de reducere a costurilor.',
        department: 'CI',
        deploymentType: 'KE Internal',
        isActive: true,
    },
    // Production
    {
        id: 'tool-internal-t2',
        name: 'Internal Developed Apps T2',
        description: 'Aplicații dezvoltate intern pentru suportul proceselor de producție.',
        department: 'Production',
        deploymentType: 'Local',
        isActive: true,
    },
    // IT & Security
    {
        id: 'tool-ms-defender',
        name: 'Microsoft Defender',
        description: 'Platformă cloud pentru protecție endpoints și management al amenințărilor de securitate.',
        department: 'IT',
        deploymentType: 'Cloud',
        targetUrl: 'https://www.microsoft.com/',
        isActive: true,
    },
    {
        id: 'tool-knowbe4',
        name: 'KnowBe4',
        description: 'Platformă cloud pentru simulări de phishing și training de conștientizare a securității.',
        department: 'IT',
        deploymentType: 'Cloud',
        targetUrl: 'https://www.knowbe4.com/',
        isActive: true,
    },
    {
        id: 'tool-zoho-desk',
        name: 'Zoho Desk',
        description: 'Sistem cloud de ticketing pentru suport IT și managementul incidentelor.',
        department: 'IT',
        deploymentType: 'Cloud',
        targetUrl: 'https://www.zoho.com/',
        isActive: true,
    },
    {
        id: 'tool-papercut',
        name: 'PaperCut',
        description: 'Aplicație pentru managementul imprimării și controlul printarelor.',
        department: 'IT',
        deploymentType: 'Local',
        targetUrl: 'https://www.papercut.com/',
        isActive: true,
    },
    {
        id: 'tool-zuchetti',
        name: 'Zuchetti',
        description: 'Aplicație locală pentru control acces și pontaj.',
        department: 'IT',
        deploymentType: 'Local',
        targetUrl: 'https://www.zuchetti.com/',
        isActive: true,
    },
    {
        id: 'tool-zkaccess',
        name: 'ZkAccess',
        description: 'Software utilizat pentru gestionarea sistemelor de control acces.',
        department: 'IT',
        deploymentType: 'Local',
        isActive: true,
    },
    {
        id: 'tool-itdb',
        name: 'ITDB',
        description: 'Aplicație locală pentru inventarierea echipamentelor IT.',
        department: 'IT',
        deploymentType: 'Local',
        isActive: true,
    },
    {
        id: 'tool-phpipam',
        name: 'phpIPAM',
        description: 'Platformă internă pentru documentarea și administrarea adreselor IP.',
        department: 'IT',
        deploymentType: 'KE Internal',
        targetUrl: 'http://ns102.kei.keint/',
        isActive: true,
    },
    {
        id: 'tool-grafana',
        name: 'Grafana',
        description: 'Platformă pentru vizualizarea datelor, dashboards și monitorizarea indicatorilor.',
        department: 'IT',
        deploymentType: 'Cloud',
        targetUrl: 'http://nts019:8080/',
        isActive: true,
    },
    {
        id: 'tool-cisco-ap',
        name: 'Cisco AP Controller',
        description: 'Aplicație locală pentru managementul și configurarea punctelor de acces wireless.',
        department: 'IT',
        deploymentType: 'Local',
        isActive: true,
    },
];
