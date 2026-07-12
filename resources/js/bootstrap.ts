import axios from 'axios';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
	interface Window {
		axios: typeof axios;
		Echo: Echo;
		Pusher: typeof Pusher;
	}
}

window.axios = axios;
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

window.Pusher = Pusher;

window.Echo = new Echo({
	broadcaster: 'pusher',
	key: 'local',
	wsHost: 'localhost',
	wsPort: 6001,
	cluster: 'mt1',
	forceTLS: false,
	disableStats: true,
	enabledTransports: ['ws', 'wss'],
	debug: true,
	logToConsole: true,
});

export { axios, Echo, Pusher };
