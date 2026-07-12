export interface User {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    email_verified_at?: string;
	notifications?: Array<{
		id: string;
		type: string;
		notifiable_id: number;
		notifiable_type: string;
		data: {
			message: string;
			type: string;
			lot_id?: number;
		};
		read_at: string | null;
		created_at: string;
		updated_at: string;
	}>;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
	unreadChatsCount: number
};
