import Vue from 'vue'
import Vuex from 'vuex'
import { clearCache } from '@/common/http/cache.js'

Vue.use(Vuex)

/**
 * 使用方法：
 *
 * import { mapState, mapMutations } from 'vuex'
 *
 * methods: {
 *   ...mapMutations(['login', 'logout'])
 * },
 * computed: {
 *   ...mapState(['userInfo', 'hasLogin'])
 * }
 */

const emptyUser = () => ({
	id: '',
	nickname: '',
	account: '',
	sex: 0,
	phone: '',
	password: '',
	headPortrait: '',
	lastLoginIp: '',
	token: ''
})

function readPersistedUser() {
	try {
		const cached = uni.getStorageSync('userInfo')
		if (cached && typeof cached === 'object' && (cached.id || cached.token)) {
			return cached
		}
	} catch (e) {}
	return emptyUser()
}

function readHistoryList() {
	try {
		const list = uni.getStorageSync('historyList')
		return Array.isArray(list) ? list : []
	} catch (e) {
		return []
	}
}

const persistedUser = readPersistedUser()

const store = new Vuex.Store({
	state: {
		hasLogin: !!(persistedUser && (persistedUser.id || persistedUser.token)),
		userInfo: persistedUser,
		historyList: readHistoryList(),
		versionInfo: {},
		prompt: false,
		routeMember: [],
		tabbarData: null,
		/** 系统信息 */
		system: {
			statusBar: 0,
			customBar: 45,
			navbar: 0,
			isAndroid: true,
			platform: ''
		},
		/** 网络是否可用 */
		networkConnected: true,
		networkType: 'unknown'
	},
	getters: {
		token(state) {
			return (state.userInfo && state.userInfo.token) || ''
		},
		isLogin(state) {
			return !!(state.hasLogin && state.userInfo && (state.userInfo.id || state.userInfo.token))
		},
		nickname(state) {
			return (state.userInfo && state.userInfo.nickname) || ''
		}
	},
	mutations: {
		login(state, provider) {
			const user = provider && typeof provider === 'object' ? provider : emptyUser()
			state.hasLogin = true
			state.userInfo = user
			uni.setStorage({ key: 'userInfo', data: user })
		},
		logout(state) {
			state.hasLogin = false
			state.userInfo = emptyUser()
			uni.removeStorage({ key: 'userInfo' })
			try {
				clearCache()
			} catch (e) {}
		},
		setTabbar(state, provider) {
			state.tabbarData = provider
		},
		setVersion(state, provider) {
			state.versionInfo = provider || {}
		},
		SET_SYSTEM_IOSANDROID(state, isAndroid) {
			state.system.isAndroid = !!isAndroid
		},
		setSystemInfo(state, payload) {
			state.system = Object.assign({}, state.system, payload || {})
		},
		setNetworkConnected(state, connected) {
			state.networkConnected = !!connected
		},
		setNetworkType(state, type) {
			state.networkType = type || 'unknown'
			state.networkConnected = type !== 'none'
		},
		pushHistoryList(state, data) {
			if (state.historyList.filter((item) => item == data).length > 0) {
				return
			}
			state.historyList.push(data)
			uni.setStorage({ key: 'historyList', data: state.historyList })
		},
		removeHistory(state) {
			uni.removeStorage({ key: 'historyList' })
			state.historyList = []
		},
		setPrompt(state, value) {
			state.prompt = !!value
		}
	},
	actions: {
		async getVersion(context) {
			try {
				// 运行时再取接口，避免与 uView 初始化顺序耦合
				const { appUpgrade } = require('@/common/http/api.js')
				const platform = uni.getSystemInfoSync().platform
				let type = '2'
				if (platform === 'ios') type = '1'
				if (platform === 'android') type = '2'
				const res = await appUpgrade({ type })
				const list = (res && res.data) || []
				if (list && list[0]) {
					context.commit('setVersion', list[0])
				}
			} catch (e) {
				// 升级检查失败不影响主流程
				console.warn('[store] getVersion failed', e)
			}
		},
		/** 启动时同步本地登录态 */
		hydrateAuth({ commit }) {
			const user = readPersistedUser()
			if (user && (user.id || user.token)) {
				commit('login', user)
			} else {
				commit('logout')
			}
		}
	}
})

export default store
