/**
 * GET 响应内存缓存（纯前端，不改变接口契约）
 */
const store = new Map()

export function cacheKey(method, url, params) {
	let raw = ''
	try {
		raw = JSON.stringify(params || {})
	} catch (e) {
		raw = String(params)
	}
	return `${(method || 'GET').toUpperCase()}::${url}::${raw}`
}

export function getCache(key) {
	const hit = store.get(key)
	if (!hit) return null
	if (hit.expireAt && Date.now() > hit.expireAt) {
		store.delete(key)
		return null
	}
	return hit.value
}

export function setCache(key, value, ttlSeconds) {
	const ttl = Number(ttlSeconds)
	store.set(key, {
		value,
		expireAt: ttl > 0 ? Date.now() + ttl * 1000 : 0
	})
}

export function clearCache(prefix) {
	if (!prefix) {
		store.clear()
		return
	}
	for (const key of store.keys()) {
		if (String(key).indexOf(prefix) === 0) store.delete(key)
	}
}
