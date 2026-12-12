/**
 * 登录态辅助（纯前端）
 * 不改变后端登录接口，只统一「是否登录 / 跳转登录」行为
 */

import { authRoutes } from '@/common/config.js'
import store from '@/store/index.js'

export function getUserInfo() {
	try {
		const cached = uni.getStorageSync('userInfo')
		if (cached && typeof cached === 'object') return cached
	} catch (e) {}
	return (store.state && store.state.userInfo) || {}
}

export function getToken() {
	const user = getUserInfo()
	return (user && user.token) || ''
}

export function isLoggedIn() {
	const user = getUserInfo()
	return !!(user && (user.id || user.token))
}

export function requireLogin(options = {}) {
	if (isLoggedIn()) return true
	const redirect = options.redirect !== false
	if (redirect) {
		uni.navigateTo({
			url: authRoutes.login
		})
	}
	return false
}

export function goLogin() {
	uni.navigateTo({
		url: authRoutes.login
	})
}

export function goHome() {
	uni.switchTab({
		url: authRoutes.homeTab
	})
}

export default {
	getUserInfo,
	getToken,
	isLoggedIn,
	requireLogin,
	goLogin,
	goHome
}
