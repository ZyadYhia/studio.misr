export type User = {
    id: number;
    name: string;
    username: string;
    avatar?: string;
    locale: 'ar' | 'en';
    theme: 'light' | 'dark' | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
