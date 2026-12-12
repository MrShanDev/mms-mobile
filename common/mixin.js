/**
 * 全局 mixin：轻量能力，不侵入业务接口
 */
import { mapGetters } from 'vuex'
import { isLoggedIn, requireLogin, goLogin } from '@/common/auth.js'

export default {
	computed: {
		...mapGetters(['isLogin', 'token']),
		/** 网络是否可用 */
		$networkOk() {
			return this.$store ? this.$store.state.networkConnected !== false : true
		}
	},
	methods: {
		/** 需要登录时再执行 */
		$ensureLogin(options) {
			return requireLogin(options)
		},
		$goLogin() {
			goLogin()
		},
		$isLoggedIn() {
			return isLoggedIn()
		},
		/** 统一空值判断 */
		$isEmpty(value) {
			return this.$ut ? this.$ut.isEmpty(value) : value == null || value === ''
		}
	}
}
