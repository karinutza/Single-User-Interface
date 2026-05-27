import type { Entry } from '../entries/types';

export type FavoriteEntry = Entry & {
    departmentName: string;
    categoryName?: string;
};
