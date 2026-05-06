export interface Department {
    id: string;
    name: string;
    subDepartments?: SubDepartment[];
}

export interface SubDepartment {
    id: string;
    name: string;
    departmentId: string;
}
