/**
 * 后端接口清单（契约层）
 *
 * 原则：
 * 1. path / method / 入参字段与后端保持一致，后端升级时只改本文件对应行
 * 2. 页面只 import 本文件的具名方法，不要散落写 URL
 * 3. custom 仅控制前端行为（auth / toast / catch / loading / retry / cache），不影响后端
 */

import { cacheKey, getCache } from '@/common/http/cache.js'

const http = uni.$u.http

/** 默认请求选项工厂，便于统一调整前端行为而不动 URL */
const defaults = {
	auth: true,
	toast: true,
	catch: true
}

function withCustom(extra = {}) {
	return {
		custom: Object.assign({}, defaults, extra)
	}
}

/**
 * 统一封装：后续新增接口优先用这两个助手，减少漏配 auth/toast
 * 注意：返回值仍是 uView http Promise，响应拦截器逻辑不变
 * custom.cache = true | 秒数 时，GET 先读内存缓存（命中则不发请求）
 */
export const get = (url, params, custom = {}, header) => {
	if (custom && custom.cache) {
		const key = cacheKey('GET', url, params)
		const hit = getCache(key)
		if (hit !== null) {
			return Promise.resolve(hit)
		}
	}
	const opts = withCustom(custom)
	if (params !== undefined) opts.params = params
	if (header !== undefined) opts.header = header
	return http.get(url, opts)
}

export const post = (url, params, custom = {}, header) => {
	const opts = withCustom(custom)
	if (header !== undefined) opts.header = header
	return http.post(url, params, opts)
}

// ======================== 通用 ========================

// post请求，默认请求添加token
export const postApi = (params, header) =>
	post('/api/v1/index', params, { auth: true, toast: false, catch: false }, header)

// get请求，默认请求添加token
export const getApi = (params, header) =>
	get('/api/v1/index', params, { auth: true }, header)

// ======================== 登录 / 会员 ========================

// 微信注册登录
export const weixinLogin = (params, header) =>
	get('/v1/common/login/codeGetPhoneRegisterOrLogin', params, { auth: true }, header)

// token登录
export const tokenLogin = (params, header) =>
	get('/v1/common/login/tokenLogin', params, { auth: true, toast: false }, header)

/** 兼容旧命名（minix/back.js） */
export const tokenAout = tokenLogin

// 更新用户信息
export const updateMemberInfo = (params, header) =>
	post('/v1/common/member/updateMember', params, { auth: true }, header)

// ======================== 广告 / 启动 ========================

// 根据广告位编码查询广告
export const selectByAdvertisingCode = (params, header) =>
	get('/v1/common/location/selectByAdvertisingCode', params, { auth: true }, header)

/**
 * 启动广告列表（pages/start 使用）
 * 与 selectByAdvertisingCode 同源能力时，后端若统一接口可只保留一个
 */
export const storeAdvertisingList = (params, header) =>
	get('/v1/common/location/selectByAdvertisingCode', params, { auth: true, toast: false }, header)

/** 首页 Tab 配置（预留，后端路径保持可单点修改） */
export const indexTabbar = (params, header) =>
	get('/v1/common/location/selectByAdvertisingCode', params, { auth: true, toast: false }, header)

// ======================== 藏品 ========================

// 获取藏品列表
export const collectionList = (params, header) =>
	post('/v1/collection/list', params, { auth: true }, header)

// 获取藏品详情（修正历史双斜杠，路径语义不变）
export const collectionDetails = (params, header) =>
	get(`/v1/collection/${params}`, undefined, { auth: true }, header)

// 藏品 证书查询
export const selectController = (params, header) =>
	get('/v1/collection/selectController', params, { auth: true }, header)

// 新增藏品
export const insert = (params, header) =>
	post('/v1/collection/insert', params, { auth: true }, header)

// 获取托管记录列表
export const myList = (params, header) =>
	post('/v1/collection/myList', params, { auth: true }, header)

// ======================== 文章 ========================

// 获取文章列表
export const articleList = (params, header) =>
	post('/v1/article/articleList', params, { auth: true }, header)

// 获取文章详情
export const articleDetails = (params, header) =>
	get(`/v1/article/article/${params}`, undefined, { auth: true }, header)

// ======================== 地址 ========================

// 获取地址列表
export const addressList = (params, header) =>
	post('/v1/common/member/address/list', params, { auth: true }, header)

// 删除地址
export const deleteAddress = (params, header) =>
	get(`/v1/common/member/address/delete/${params}`, undefined, { auth: true }, header)

// 获取地址详情
export const addressDetail = (params, header) =>
	get(`/v1/common/member/address/${params}`, undefined, { auth: true }, header)

// 编辑地址
export const addressEdit = (params, header) =>
	post('/v1/common/member/address/edit', params, { auth: true }, header)

// 新增地址
export const addressInsert = (params, header) =>
	post('/v1/common/member/address/insert', params, { auth: true }, header)

// 获取区域
export const storeToolAreaList = (params, header) =>
	get('/v1/common/common/storeToolAreaList', params, { auth: true }, header)

// ======================== 订单 ========================

// 订单支付
export const payOrderPlus = (params, header) =>
	get('/v1/common/order/payOrderPlus', params, { auth: true }, header)

// App 升级检查（store.getVersion 使用，路径保持原样）
export const appUpgrade = (params, header) =>
	get('/api/appUpgrade/appUpgrade', params, { auth: true }, header)
