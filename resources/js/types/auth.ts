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
    /**
     * The account's one role (PRD 03 D3-39, D3-46): a built-in role's key
     * (App.Enums.Role) or the saved name of a role made later; null for
     * guests or an account with no role.
     */
    role: string | null;
};
