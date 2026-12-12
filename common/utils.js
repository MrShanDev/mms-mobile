import { baseUrl as configBaseUrl, configInfo as appConfigInfo } from '@/common/config.js'

export const baseUrl = configBaseUrl
export const configInfo = appConfigInfo

export const userInfo = uni.getStorageSync('userInfo') || {
	id: '',
	nickname: '',
	account: '',
	sex: 0,
	phone: '',
	password: '',
	headPortrait: '',
	lastLoginIp: '',
	token: ''
}

// 多功能路由
// type/openWay: 1 普通页面，2 tabBar，3 openAppURL，4 webview，5 redirectTo
const isClick = function(item) {
	if (item == null || item == undefined) {
		return false
	}
	if (item.isOpen != 1) {
		return false
	}
	const Url = (item.openPath || '') + (item.routeParameter || '')
	if (item.openWay == 1) {
		uni.navigateTo({
			url: Url,
			animationType: 'none',
			animationDuration: 500
		})
	} else if (item.openWay == 2) {
		uni.switchTab({ url: Url })
	} else if (item.openWay == 3) {
		// #ifdef APP-PLUS
		plus.runtime.openURL(encodeURI(Url))
		// #endif
		// #ifndef APP-PLUS
		uni.navigateTo({ url: '/pages/webview/webview?url=' + encodeURIComponent(Url) })
		// #endif
	} else if (item.openWay == 4) {
		uni.navigateTo({
			url: '/pages/webview/webview?url=' + encodeURIComponent(Url)
		})
	} else if (item.openWay == 5) {
		uni.redirectTo({
			url: Url,
			animationType: 'zoom-out',
			animationDuration: 500
		})
	}
}

// msg提示
const msg = (title, duration = 1500, mask = false, icon = 'none') => {
	if (Boolean(title) === false) {
		return
	}
	uni.showToast({
		title: String(title),
		duration,
		mask,
		icon
	})
}

// 打印格式化
const jslog = (title, object) => {
	if (Boolean(title) === false || object === undefined || object === null) {
		return
	}
	try {
		console.log('【打印】:' + title + '=>', typeof object === 'string' ? object : JSON.stringify(object))
	} catch (e) {
		console.log('【打印】:' + title + '=>', object)
	}
}

// 缓存 保存（异步，无返回值）
const setdata = (key, value) => {
	uni.setStorage({
		key: key,
		data: value
	})
}

// 缓存 取值（同步，修复原异步无法 return 的问题）
const getdata = (key, defaultValue = '') => {
	try {
		const value = uni.getStorageSync(key)
		return value === undefined || value === null || value === '' ? defaultValue : value
	} catch (e) {
		return defaultValue
	}
}

// 数值处理
const changeMoney = (num) => {
	num = Number(num)
	if (Number(num) <= 1) {
		return {
			num,
			unit: '元'
		}
	}
	const moneyUnits = ['元', '万', '亿', '万亿']
	const dividend = 10000
	let curentNum = num
	let curentUnit = moneyUnits[0]
	for (let i = 0; i < 4; i++) {
		curentUnit = moneyUnits[i]
		if (strNumSize(curentNum) < 5) {
			break
		}
		curentNum = curentNum / dividend
	}
	return {
		num: Number(curentNum).toFixed(2),
		unit: curentUnit
	}
}

const strNumSize = (tempNum) => {
	const stringNum = String(tempNum)
	const index = stringNum.indexOf('.')
	const newNum = index !== -1 ? stringNum.substring(0, index) : stringNum
	return newNum.length
}

const apiStart = () => {
	uni.showLoading({
		title: '加载中...'
	})
}

const apiStop = () => {
	uni.hideLoading()
}

// 为空：true；有内容：false（兼容非字符串）
const isEmpty = (content) => {
	if (content === undefined || content === null) return true
	if (typeof content === 'string') return content.trim() === ''
	if (Array.isArray(content)) return content.length === 0
	if (typeof content === 'object') return Object.keys(content).length === 0
	return false
}

const checkPhone = (phone) => {
	const regexPhone = /^1[3-9]\d{9}$/
	return regexPhone.test(String(phone || ''))
}

// 修复：原实现误用 this.selfInfo
const checkNumber = (number) => {
	const regexCard = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}(\d|X|x)$/
	return regexCard.test(String(number || ''))
}

function generateOrderNumber() {
	const date = new Date()
	const year = date.getFullYear()
	const month = (date.getMonth() + 1).toString().padStart(2, '0')
	const day = date.getDate().toString().padStart(2, '0')
	const hours = date.getHours().toString().padStart(2, '0')
	const minutes = date.getMinutes().toString().padStart(2, '0')
	const seconds = date.getSeconds().toString().padStart(2, '0')
	const milliseconds = date.getMilliseconds().toString().padEnd(3, '0')
	const randomNumber = Math.floor(1000 + Math.random() * 9000).toString()
	return `${year}${month}${day}${hours}${minutes}${seconds}${milliseconds}${randomNumber}`
}

function timestampToDate(timestamp) {
	const ts = Number(timestamp)
	if (!Number.isFinite(ts)) {
		return ''
	}
	const date = new Date(ts)
	const year = date.getFullYear()
	const month = ('0' + (date.getMonth() + 1)).slice(-2)
	const day = ('0' + date.getDate()).slice(-2)
	return year + '.' + month + '.' + day
}

function getTodayStartTimestampUTC() {
	const now = new Date()
	now.setHours(0, 0, 0, 0)
	return now.getTime()
}

function validateEmail(email) {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	return emailRegex.test(String(email || ''))
}

function jumpTo(url, type = 'to', params = {}) {
	uni.$u.route({
		url,
		type,
		params
	})
}

function maskPhoneNumber(phoneNumber) {
	if (phoneNumber != undefined && phoneNumber != null) {
		return String(phoneNumber).replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
	}
	return ''
}

function set(key, value, when) {
	if (!key) {
		console.log('key不能空')
		return
	}

	const valueObj = {
		value: value,
		storageExpire: ''
	}
	if (when == 'forever') {
		valueObj.storageExpire = 'forever'
	} else if (!isNaN(Number.parseFloat(when))) {
		const timestamp = Date.parse(new Date()) / 1000
		valueObj.storageExpire = timestamp + Number.parseFloat(when)
	} else {
		valueObj.storageExpire = 'temporary'
	}

	uni.setStorageSync(key, valueObj)
}

function get(key) {
	if (!key) {
		console.log('key不能空')
		return
	}

	const res = uni.getStorageSync(key) || ''
	const when = (res && res.storageExpire) || ''
	let final = ''
	if (when == 'forever') {
		final = (res && res.value) || ''
	} else if (!isNaN(Number.parseFloat(when))) {
		const timestamp = Date.parse(new Date()) / 1000
		if (timestamp >= Number.parseFloat(when)) {
			remove(key)
			final = ''
		} else {
			final = (res && res.value) || ''
		}
	} else if (when == 'temporary') {
		final = (res && res.value) || ''
	} else {
		final = res || ''
	}

	return final
}

function remove(key) {
	if (!key) {
		console.log('key不能空')
		return
	}
	uni.removeStorageSync(key)
}

function removeAllTempData() {
	const list = (uni.getStorageInfoSync().keys) || []
	for (let item of list) {
		const res = uni.getStorageSync(item) || ''
		if (res && res.storageExpire == 'temporary') {
			remove(item)
		}
	}
}

/** 防抖 */
function debounce(fn, wait = 300) {
	let timer = null
	return function(...args) {
		clearTimeout(timer)
		timer = setTimeout(() => {
			fn.apply(this, args)
		}, wait)
	}
}

/** 节流 */
function throttle(fn, wait = 300) {
	let last = 0
	let timer = null
	return function(...args) {
		const now = Date.now()
		const remaining = wait - (now - last)
		if (remaining <= 0) {
			clearTimeout(timer)
			timer = null
			last = now
			fn.apply(this, args)
		} else if (!timer) {
			timer = setTimeout(() => {
				last = Date.now()
				timer = null
				fn.apply(this, args)
			}, remaining)
		}
	}
}

/** 安全解析 JSON */
function safeJsonParse(text, fallback = null) {
	try {
		return JSON.parse(text)
	} catch (e) {
		return fallback
	}
}

/** 深拷贝（JSON 安全对象） */
function deepClone(obj) {
	if (obj === null || typeof obj !== 'object') return obj
	try {
		return JSON.parse(JSON.stringify(obj))
	} catch (e) {
		return obj
	}
}

export const utils = {
	baseUrl,
	configInfo,
	userInfo,
	isClick,
	msg,
	jslog,
	setdata,
	getdata,
	changeMoney,
	apiStart,
	apiStop,
	isEmpty,
	checkPhone,
	checkNumber,
	timestampToDate,
	getTodayStartTimestampUTC,
	validateEmail,
	jumpTo,
	maskPhoneNumber,
	set,
	get,
	remove,
	removeAllTempData,
	generateOrderNumber,
	debounce,
	throttle,
	safeJsonParse,
	deepClone
}
