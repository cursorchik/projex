export type NotificationType = {
	id: string;
	type: string;
	data: {
		message: string;
		type: string;
		lot_id?: number;
		chat_room_id?: number;
		message_id?: number;
		count?: number;
	};
	read_at: string | null;
	created_at: string;
	updated_at: string;
}

export type MessageType = {
	id: number;
	body: string;
	user_id: number;
	user: UserType;
	created_at: string;
}

export interface UserType
{
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    email_verified_at?: string;
	notifications?: NotificationType[];
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: UserType;
    };
	unreadChatsCount: number
};
