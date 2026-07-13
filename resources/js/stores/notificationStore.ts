import {create} from 'zustand';
import {NotificationType} from '@/types'


interface NotificationStore
{
	notifications: NotificationType[];
	unreadChatsCount: number;
	setInitialData: (notifications: NotificationType[], unreadChatsCount: number) => void;
	addNotification: (notification: NotificationType) => void;
	markAllAsRead: () => void;
	incrementUnreadChats?: () => void; // если нужно
	setUnreadChatsCount: (count: number) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => (
{
	notifications: [],
	unreadChatsCount: 0,

	setInitialData: (notifications, unreadChatsCount) =>
	{
		console.log('Вызов ---> useNotificationStore.setInitialData');
		set({notifications, unreadChatsCount})
	},

	addNotification: (notification) =>
	{
		console.log('Вызов ---> useNotificationStore.addNotification');
		set((state) => ({
			notifications: [notification, ...state.notifications],
		}))
	},


	markAllAsRead: () =>
	{
		console.log('Вызов ---> useNotificationStore.markAllAsRead');
		set((state) => ({
			notifications: state.notifications.map((n) => ({
				...n,
				read_at: new Date().toISOString(),
			})),
			unreadChatsCount: 0,
		}))
	},

	setUnreadChatsCount: (count) =>
	{
		console.log('Вызов ---> useNotificationStore.setUnreadChatsCount');
		set({unreadChatsCount: count})
	},
}));
