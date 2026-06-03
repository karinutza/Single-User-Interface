export interface MostUsedApp {
  entryId: number;
  entryName: string;
  departmentName: string | null;
  openCount: number;
  lastOpenedAt: string;
}

export interface MostUsedAppsResponse {
  data: MostUsedApp[];
}
