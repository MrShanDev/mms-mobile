import { utils } from '@/common/utils.js'
import { httpConfig, authRoutes } from '@/common/config.js'
import {
	clearPending,
	getRetryDelay,
	getRetryTimes,
	hideLoading,
	isNetworkError,
	logDebug,
	networkErrorMessage,
	redirectToLogin,
	shouldRetry,
	showLoading,
	sleep,
	setCache,
	cacheKey
} from '@/common/http/helpers.js'

/**
 * 请求封装增强（纯前端稳定性）
 * 不变：接口 path、method、入参、业务响应 code/data 约定
 * 增强：超时、重试、401 锁、网络错误提示、loading 计数、成功后可选写缓存
 */
module.exports = (vm) => {
	uni.$u.http.setConfig((config) => {
		config.baseURL = utils.baseUrl || httpConfig.baseUrl
		config.timeout = httpConfig.timeout
		config.custom = {
			catch: httpConfig.catch,
			toast: httpConfig.toast,
			auth: false,
			loading: false,
			retry: undefined,
			cache: false
		}
		return config
	})

	uni.$u.http.interceptors.request.use((config) => {
		config.data = config.data || {}
		config.header = config.header || {}
		config.custom = Object.assign({}, uni.$u.http.config.custom || {}, config.custom || {})

		// Token：沿用原逻辑，从本地 userInfo 读取，不改 header 字段名
		if (config.custom.auth) {
			const userInfo = uni.getStorageSync('userInfo') || ''
			if (userInfo && userInfo.token) {
				config.header.Authorization = userInfo.token
			}
		}

		if (config.custom.loading) {
			showLoading(config.custom.loadingText || '加载中...')
		}

		logDebug('request', config.method, config.url, config.params || config.data)
		return config
	}, (config) => {
		return Promise.reject(config)
	})

	uni.$u.http.interceptors.response.use(async (response) => {
		const config = response.config || {}
		const custom = config.custom || {}

		if (custom.loading) {
			hideLoading()
		}

		const data = response.data
		logDebug('response', config.url, data && data.code)

		// 业务失败
		if (!data || data.code !== 200) {
			const code = data && data.code
			const msg = (data && data.msg) || '请求失败'

			if (custom.toast !== false) {
				utils.msg(msg)
			}

			if (code == 401) {
				utils.msg('请先登录!')
				setTimeout(() => {
					redirectToLogin(utils.jumpTo, authRoutes.login)
				}, 500)
			}

			if (custom.catch) {
				return Promise.reject(data || { code: code || -1, msg })
			}
			return new Promise(() => {})
		}

		// 成功：保持原返回约定 —— data 为空则 {}，否则返回完整业务包 { code, msg, data }
		const result = (data.data === undefined || data.data === null) ? {} : data

		// 可选写缓存（读取在 api.get 发请求前完成）
		if (custom.cache) {
			const method = (config.method || 'GET').toUpperCase()
			if (method === 'GET') {
				const ttl = custom.cache === true ? 60 : Number(custom.cache) || 60
				const key = cacheKey(method, config.url, config.params)
				setCache(key, result, ttl)
			}
		}

		return result
	}, async (response) => {
		const config = (response && response.config) || {}
		const custom = config.custom || {}

		if (custom.loading) {
			hideLoading()
		}

		// 自动重试（默认仅 GET / 显式 retry）
		const retryTimes = getRetryTimes(config)
		const retried = Number(custom.__retried || 0)
		if (retried < retryTimes && shouldRetry(config, response)) {
			config.custom = Object.assign({}, custom, { __retried: retried + 1 })
			const delay = getRetryDelay(retried, config)
			logDebug('retry', retried + 1, config.url, delay)
			await sleep(delay)
			return uni.$u.http.request(config)
		}

		const tip = networkErrorMessage(response)
		if (custom.toast !== false) {
			utils.msg(tip)
		}

		if (isNetworkError(response)) {
			try {
				vm && vm.$store && vm.$store.commit('setNetworkConnected', false)
			} catch (e) {}
		}

		return Promise.reject(response)
	})

	uni.$u.http.$helpers = {
		clearPending,
		showLoading,
		hideLoading
	}
}
