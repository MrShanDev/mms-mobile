/**
 * HTTP 辅助能力（纯前端）
 * 不改变后端 URL / 方法 / 参数结构，只增强稳定性
 */

import { httpConfig, isDebug } from '@/common/config.js'

/** 进行中的同质请求（防抖合并） */
const pendingMap = new Map()

/** 全局 loading 引用计数，避免互相 hide */
let loadingCount = 0

/** 401 跳转锁，避免并发弹多次 */
let authRedirecting = false

export function buildRequestKey(config = {}) {
	const method = (config.method || 'GET').toUpperCase()
	const url = config.url || ''
	const params = safeStringify(config.params || config.data || {})
	return `${method}::${url}::${params}`
}

export function safeStringify(value) {
	try {
		return JSON.stringify(value)
	} catch (e) {
		return String(value)
	}
}

export function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

export function showLoading(title = '加载中...') {
	if (loadingCount === 0) {
		uni.showLoading({ title, mask: true })
	}
	loadingCount += 1
}

export function hideLoading() {
	if (loadingCount <= 0) {
		loadingCount = 0
		return
	}
	loadingCount -= 1
	if (loadingCount === 0) {
		uni.hideLoading()
	}
}

export function resetLoading() {
	loadingCount = 0
	try {
		uni.hideLoading()
	} catch (e) {}
}

/**
 * 同 key 请求合并：进行中直接复用 Promise
 */
export function dedupeRequest(key, executor) {
	if (!key) return executor()
	if (pendingMap.has(key)) {
		return pendingMap.get(key)
	}
	const task = Promise.resolve()
		.then(executor)
		.finally(() => {
			pendingMap.delete(key)
		})
	pendingMap.set(key, task)
	return task
}

export function clearPending() {
	pendingMap.clear()
}

export function isNetworkError(err) {
	if (!err) return false
	const statusCode = err.statusCode || err.status || 0
	if (statusCode === 0) return true
	const msg = String(err.errMsg || err.message || '').toLowerCase()
	return (
		msg.includes('timeout') ||
		msg.includes('fail') ||
		msg.includes('network') ||
		msg.includes('abort')
	)
}

export function shouldRetry(config = {}, err) {
	const custom = config.custom || {}
	if (custom.retry === false) return false
	const method = (config.method || 'GET').toUpperCase()
	const allowByDefault = method === 'GET' || custom.retry === true
	if (!allowByDefault) return false
	return isNetworkError(err)
}

export function getRetryTimes(config = {}) {
	const custom = config.custom || {}
	if (typeof custom.retryCount === 'number') return custom.retryCount
	return httpConfig.retryCount
}

export function getRetryDelay(attempt, config = {}) {
	const custom = config.custom || {}
	const base = typeof custom.retryDelay === 'number' ? custom.retryDelay : httpConfig.retryDelay
	return base * Math.pow(2, Math.max(0, attempt))
}

/**
 * 统一网络异常文案（不暴露底层细节）
 */
export function networkErrorMessage(err) {
	const msg = String((err && (err.errMsg || err.message)) || '')
	if (/timeout/i.test(msg)) return '请求超时，请稍后重试'
	if (/fail|network/i.test(msg)) return '网络异常，请检查网络后重试'
	return '服务繁忙，请稍后重试'
}

export function logDebug(...args) {
	if (isDebug) {
		// eslint-disable-next-line no-console
		console.log('[http]', ...args)
	}
}

/**
 * 401 统一跳转（带锁）
 */
export function redirectToLogin(jumpTo, loginPath) {
	if (authRedirecting) return
	authRedirecting = true
	try {
		if (typeof jumpTo === 'function') {
			jumpTo(loginPath, 'to')
		} else {
			uni.navigateTo({ url: loginPath })
		}
	} finally {
		setTimeout(() => {
			authRedirecting = false
		}, 1500)
	}
}

export function isAuthRedirecting() {
	return authRedirecting
}

export { getCache, setCache, clearCache, cacheKey } from '@/common/http/cache.js'
