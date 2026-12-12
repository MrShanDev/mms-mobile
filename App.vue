<script>
	/**
	 * 应用入口：系统信息、网络监听、登录态水合、小程序更新
	 * 不改动任何后端接口调用契约
	 */
	import {
		mapState,
		mapMutations
	} from 'vuex'
	export default {
		data() {
			return {
				amapPlugin: null,
				key: '88b5d9ae0cec3f6c102a0c7a1a616f80'
			}
		},
		methods: {
			...mapMutations(['login', 'setSystemInfo', 'SET_SYSTEM_IOSANDROID', 'setNetworkType']),
			// 打开App没有网络提示
			isHaveNetwork() {
				uni.getNetworkType({
					success: (res) => {
						this.setNetworkType(res.networkType)
						if (res.networkType == 'none') {
							uni.showModal({
								title: '没有网络',
								content: '是否重新连接？',
								success: (modalRes) => {
									if (modalRes.confirm) {
										this.isHaveNetwork()
									}
								}
							})
						}
					}
				})
			},
			bindNetworkListener() {
				uni.onNetworkStatusChange((res) => {
					this.setNetworkType(res.networkType || (res.isConnected ? 'unknown' : 'none'))
					if (!res.isConnected) {
						this.$ut && this.$ut.msg('网络已断开')
					}
				})
			},
			// 获取位置信息
			async getLocationInfo() {
				return new Promise((resolve) => {
					let location = {
						longitude: 0,
						latitude: 0,
						province: '',
						city: '',
						area: '',
						street: '',
						address: ''
					}
					uni.getLocation({
						type: 'gcj02',
						success(res) {
							location.longitude = res.longitude
							location.latitude = res.latitude
							resolve(location)
						},
						fail(err) {
							console.log(err)
							resolve(location)
						}
					})
				})
			},
			initSystemBar() {
				const _self = this
				uni.getSystemInfo({
					success: (e) => {
						let statusBar = 0
						let customBar = 0
						let navbar = 0

						// #ifdef MP
						statusBar = e.statusBarHeight
						customBar = e.statusBarHeight + 45
						if (e.platform === 'android') {
							this.SET_SYSTEM_IOSANDROID(false)
							customBar = e.statusBarHeight + 50
						}
						// #endif

						// #ifdef MP-WEIXIN
						statusBar = e.statusBarHeight
						const custom = wx.getMenuButtonBoundingClientRect()
						customBar = custom.bottom + custom.top - e.statusBarHeight
						navbar = (custom.top - e.statusBarHeight) * 2 + custom.height
						// #endif

						// #ifdef MP-ALIPAY
						statusBar = e.statusBarHeight
						customBar = e.statusBarHeight + e.titleBarHeight
						// #endif

						// #ifdef APP-PLUS
						statusBar = e.statusBarHeight
						customBar = e.statusBarHeight + 45
						// #endif

						// #ifdef H5
						statusBar = 0
						customBar = e.statusBarHeight + 45
						// #endif

						_self.globalData.statusBar = statusBar
						_self.globalData.customBar = customBar
						this.setSystemInfo({
							statusBar,
							customBar,
							navbar,
							platform: e.platform || '',
							isAndroid: e.platform !== 'ios'
						})
					}
				})
			}
		},
		globalData: {
			qq: '联系方式:942879858',
			customBar: 45,
			statusBar: 0,
			startBg: null
		},
		computed: {
			...mapState(['userInfo'])
		},
		onLaunch: function() {
			// #ifdef APP-PLUS
			plus.screen.lockOrientation('portrait-primary')
			// #endif

			// 启动时清理临时缓存、水合登录态
			try {
				this.$ut && this.$ut.removeAllTempData()
			} catch (e) {}
			this.$store.dispatch('hydrateAuth')

			this.initSystemBar()
			this.isHaveNetwork()
			this.bindNetworkListener()

			autoUpdate()

			function autoUpdate() {
				if (uni.canIUse('getUpdateManager')) {
					const updateManager = uni.getUpdateManager()
					updateManager.onCheckForUpdate(function(res) {
						if (res.hasUpdate) {
							updateManager.onUpdateReady(function() {
								uni.showModal({
									title: '更新提示',
									content: '新版本已经准备好，是否重启应用？',
									success: function(modalRes) {
										if (modalRes.confirm) {
											updateManager.applyUpdate()
										} else if (modalRes.cancel) {
											uni.showModal({
												title: '温馨提示',
												content: '我们已经做了新的优化，请及时更新哦~',
												showCancel: false,
												success: function(forceRes) {
													if (forceRes.confirm) {
														updateManager.applyUpdate()
													} else if (forceRes.cancel) {
														autoUpdate()
													}
												}
											})
										}
									}
								})
							})
							updateManager.onUpdateFailed(function() {
								uni.showModal({
									title: '温馨提示',
									content: '新版本已经上线，请您删除当前小程序，重新搜索打开'
								})
							})
						}
					})
				} else {
					uni.showModal({
						title: '温馨提示',
						content: '当前微信版本过低，可能无法使用该功能，请升级到最新版本后重试'
					})
				}
			}
		},
		onShow() {
			// 从后台回前台时刷新网络状态
			uni.getNetworkType({
				success: (res) => {
					this.setNetworkType(res.networkType)
				}
			})
		},
		onLoad() {}
	}
</script>

<style lang="scss">
	/*
		全局公共样式和字体图标
	*/
	@import "@/uni_modules/uview-ui/index.scss";
	@import "common/utils.css";
	@import "static/iconfont/iconfont.css";

	page {
		background: $page-color-base;
	}

	.password {
		position: absolute;
		right: 20rpx;
		top: 18rpx;
		font-size: 38rpx;
		color: #89BAFC;
		z-index: 10;
	}

	view {
		box-sizing: border-box;
	}

	.card {
		background-color: #fff;
		padding: 26rpx;
		margin: 26rpx 0;
		border-radius: 8rpx;
	}

	.flex {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.status {
		height: var(--status-bar-height);
	}
	::v-deep .u-safe-bottom{
		padding: 0rpx !important;
	}
</style>
