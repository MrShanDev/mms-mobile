import { tokenAout } from '@/common/http/api.js'
import { goLogin, isLoggedIn } from '@/common/auth.js'
import { mapMutations } from 'vuex'

export const Mixins = {
	data() {
		return {
			isBack: 1
		}
	},
	// #ifdef APP-PLUS
	onBackPress(event) {
		if (event.from == 'backbutton') {
			if (this.isBack == 0) {
				plus.runtime.quit()
			}
			plus.nativeUI.toast('再滑一次退出应用')
			this.isBack = 0
			return true
		}
	},
	// #endif
	onLoad() {
		if (!isLoggedIn()) {
			goLogin()
		}
	},
	methods: {
		...mapMutations(['login']),
		async tokenAoutHttp() {
			try {
				const res = await tokenAout({})
				this.login(res.data)
			} catch (e) {
				if (this.$ut) this.$ut.msg((e && e.msg) || '请重新登录')
				goLogin()
			}
		}
	}
}
