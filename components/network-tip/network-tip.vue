<template>
	<view v-if="visible" class="network-tip" @click="retry">
		<text class="network-tip__text">{{ text }}</text>
		<text class="network-tip__action">点击重试</text>
	</view>
</template>

<script>
	import { mapState } from 'vuex'

	/**
	 * 顶部网络异常条（纯前端）
	 * 用法：页面内 <network-tip /> 或放在布局根节点
	 */
	export default {
		name: 'NetworkTip',
		props: {
			text: {
				type: String,
				default: '网络不可用，请检查网络设置'
			}
		},
		computed: {
			...mapState(['networkConnected']),
			visible() {
				return this.networkConnected === false
			}
		},
		methods: {
			retry() {
				uni.getNetworkType({
					success: (res) => {
						this.$store.commit('setNetworkType', res.networkType)
						this.$emit('retry', res)
					}
				})
			}
		}
	}
</script>

<style scoped lang="scss">
	.network-tip {
		position: sticky;
		top: 0;
		z-index: 999;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16rpx 28rpx;
		background: #fff4e5;
		border-bottom: 1rpx solid #ffe0b2;
	}

	.network-tip__text {
		font-size: 24rpx;
		color: #b26a00;
	}

	.network-tip__action {
		font-size: 24rpx;
		color: #fb7d02;
	}
</style>
