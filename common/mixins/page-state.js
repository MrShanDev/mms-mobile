/**
 * 页面状态 mixin（可选引入）
 * 统一 loading / error / empty，不绑定具体后端接口
 *
 * 用法：
 * import pageState from '@/common/mixins/page-state.js'
 * export default { mixins: [pageState], ... }
 */
export default {
	data() {
		return {
			pageLoading: false,
			pageError: '',
			pageEmpty: false,
			pageRefreshing: false
		}
	},
	methods: {
		$setPageLoading(loading) {
			this.pageLoading = !!loading
			if (loading) this.pageError = ''
		},
		$setPageError(message) {
			this.pageLoading = false
			this.pageRefreshing = false
			this.pageError = message || '加载失败'
		},
		$setPageEmpty(empty) {
			this.pageEmpty = !!empty
			if (empty) {
				this.pageLoading = false
				this.pageError = ''
			}
		},
		$resetPageState() {
			this.pageLoading = false
			this.pageError = ''
			this.pageEmpty = false
			this.pageRefreshing = false
		},
		/**
		 * 包装异步请求：自动管理 loading / error
		 * await this.$withPageRequest(() => collectionList(params))
		 */
		async $withPageRequest(executor, options = {}) {
			const showLoading = options.loading !== false
			const silent = options.silent === true
			if (showLoading) this.$setPageLoading(true)
			try {
				const result = await executor()
				this.pageLoading = false
				this.pageRefreshing = false
				this.pageError = ''
				return result
			} catch (e) {
				const msg = (e && (e.msg || e.message || e.errMsg)) || '加载失败'
				if (!silent) this.$setPageError(msg)
				else {
					this.pageLoading = false
					this.pageRefreshing = false
				}
				throw e
			}
		}
	}
}
