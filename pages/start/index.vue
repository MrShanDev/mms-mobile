<template>
	<view class="load-page" :style="{ backgroundImage: imgURL ? 'url(' + imgURL + ')' : 'none' }">
		<view class="skip" @click="toPage">跳过{{ times / 1000 }}S</view>
	</view>
</template>

<script>
	import {
		mapState,
		mapMutations
	} from 'vuex'
	import {
		tokenLogin,
		storeAdvertisingList
	} from '@/common/http/api.js'

	export default {
		data() {
			return {
				imgURL: '',
				showPopup: false,
				isUpdate: false,
				updateUrl: '',
				updateDesc: '',
				schedule: 0,
				times: 3000,
				isEnter: false,
				timer: null
			}
		},
		computed: {
			...mapState(['userInfo', 'hasLogin'])
		},
		onLoad() {
			this.storeAdvertisingListHttp()
			this.countDown()
			this.tokenAoutHttp()
		},
		onUnload() {
			if (this.timer) {
				clearInterval(this.timer)
				this.timer = null
			}
		},
		methods: {
			...mapMutations(['login', 'logout', 'setTabbar']),
			toPage() {
				if (this.timer) {
					clearInterval(this.timer)
					this.timer = null
				}
				uni.$u.route({
					type: 'switchTab',
					url: '/pages/index/index'
				})
				this.isEnter = true
			},
			countDown() {
				this.timer = setInterval(() => {
					this.times -= 1000
					if (this.times <= 0) {
						clearInterval(this.timer)
						this.timer = null
						if (!this.isEnter) {
							this.toPage()
						}
					}
				}, 1000)
			},
			async tokenAoutHttp() {
				try {
					const res = await tokenLogin({})
					if (res && res.data) {
						this.login(res.data)
					}
				} catch (e) {
					this.logout()
				}
			},
			/**
			 * 启动图：兼容多种后端返回结构，避免字段差异导致白屏
			 * 接口 path 不变；仅前端解析更稳健
			 */
			async storeAdvertisingListHttp() {
				try {
					const res = await storeAdvertisingList({
						code: 'MOBILESTARTIMG'
					})
					const payload = (res && res.data) || {}
					const list =
						payload.storeAdvertisingList ||
						payload.list ||
						payload.records ||
						(Array.isArray(payload) ? payload : [])
					const first = list && list[0]
					const image = first && (first.image || first.imgUrl || first.url)
					if (image) {
						this.imgURL = image
					} else {
						this.toPage()
					}
				} catch (e) {
					this.toPage()
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.load-page {
		min-height: 100vh;
		background-color: #111;
		background-size: 100% 100%;
		background-repeat: no-repeat;
		position: relative;

		.skip {
			width: 126rpx;
			height: 54rpx;
			text-align: center;
			line-height: 54rpx;
			border-radius: 54px;
			border: 3rpx solid rgba(255, 255, 255, 0.5);
			color: #cac8c8;
			position: absolute;
			left: 48rpx;
			top: 120rpx;
		}
	}
</style>
