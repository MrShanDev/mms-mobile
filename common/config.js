/**
 * 应用配置（仅前端）
 * - 不改动任何后端接口路径 / 入参 / 出参约定
 * - 切换环境只改这里，业务与拦截器自动生效
 */

// 运行环境：development | production
// HBuilderX 发行正式包时可手动改为 production，或按需扩展条件编译
const ENV = 'production'

const ENV_MAP = {
	development: {
		baseUrl: 'http://192.168.31.27:8070',
		debug: true
	},
	production: {
		baseUrl: 'https://www.sscacptg.com/mall-api',
		debug: false
	}
}

const current = ENV_MAP[ENV] || ENV_MAP.production

/** HTTP 行为配置（不影响接口契约） */
export const httpConfig = {
	baseUrl: current.baseUrl,
	/** 请求超时（毫秒） */
	timeout: 20000,
	/** 网络失败时自动重试次数（仅 GET / 显式开启 retry 的请求） */
	retryCount: 2,
	/** 重试间隔基数（毫秒，指数退避） */
	retryDelay: 600,
	/** 是否默认弹出业务错误 toast */
	toast: true,
	/** 是否默认走 catch */
	catch: true
}

/** 业务展示配置 */
export const configInfo = {
	name: '盛世长安',
	logo: 'https://ssca-1364461867.cos.ap-beijing.myqcloud.com/mms/upload/688c17e596d408e1ce66306b.png',
	desc: '盛世长安托管平台',
	phone: '16602910408',
	'qqmapsdk-key': 'TDXBZ-ELKYX-OQJ4D-ZTJ4V-K7CR5-TLFN7'
}

/** 登录相关路由（前端路由，非后端接口） */
export const authRoutes = {
	// #ifdef MP-WEIXIN
	login: '/pages/login/login/weixinLoging',
	// #endif
	// #ifndef MP-WEIXIN
	login: '/pages/login/login/weixinLoging',
	// #endif
	homeTab: '/pages/index/index'
}

export const isDebug = !!current.debug
export const baseUrl = httpConfig.baseUrl

export default {
	ENV,
	baseUrl,
	httpConfig,
	configInfo,
	authRoutes,
	isDebug
}
