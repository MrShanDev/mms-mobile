import { isLoggedIn, goLogin } from '@/common/auth.js'

export const Mixins = {
	onLoad() {
		if (!isLoggedIn()) {
			goLogin()
		}
	}
}
