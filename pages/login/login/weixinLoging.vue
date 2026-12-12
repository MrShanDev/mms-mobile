<template>
	<view class="weixinlogin_content">
		<u-navbar :autoBack="true" title="微信登录"></u-navbar>
		<view class="logo-view">
			<u-image :src="appConfig.logo" width="350rpx" height="70rpx" radius="8"></u-image>
		</view>
		<view class="login_policy">
			<view class="radio-container">
				<u-radio-group v-model="isArgee" placement="row">
					<u-radio :name="true" activeColor="#ff2727">
						<text class="login_policy_desc">
							未注册 {{appConfig.name}} 的手机号，登陆时将自动注册，且代表 您已同意并阅读
							<text @tap.stop="$ut.jumpTo('/pages_Article/articleDetails/articleDetails?id=1980815793850224641')">《用户协议》</text>与
							<text @tap.stop="$ut.jumpTo('/pages_Article/articleDetails/articleDetails?id=1980815938721484801')">《隐私协议》</text>
						</text>
					</u-radio>
				</u-radio-group>
			</view>
		</view>
		<view class="" style="width: 80%;margin:auto;">
			<u-button
				v-if="isArgee"
				type="primary"
				open-type="getPhoneNumber"
				@getphonenumber="getPhone"
				color="#ff2727"
				shape="circle"
				:loading="submitting"
				:disabled="submitting"
				text="手机号快捷登录"
			></u-button>
			<u-button
				v-if="!isArgee"
				type="primary"
				color="#959595"
				shape="circle"
				text="手机号快捷登录"
				@click="goLogin"
			></u-button>
		</view>
	</view>
</template>

<script>
	import {
		weixinLogin
	} from '@/common/http/api.js'
	import {
		mapMutations
	} from 'vuex'
	import { goHome } from '@/common/auth.js'

	export default {
		data() {
			return {
				appConfig: {},
				logo: '/static/img/logo.jpg',
				isArgee: false,
				iisOk: 0,
				submitting: false,
				weixinInfo: {
					encryptedData: '',
					code: '',
					iv: ''
				}
			}
		},
		onLoad() {
			this.appConfig = this.$ut.configInfo
			this.refreshWxCode()
		},
		methods: {
			...mapMutations(['login']),
			refreshWxCode() {
				uni.login({
					provider: 'weixin',
					success: (loginRes) => {
						this.weixinInfo.code = loginRes.code
					},
					fail: () => {
						this.$ut.msg('微信登录凭证获取失败，请重试')
					}
				})
			},
			async getPhone(e) {
				if (this.submitting) return
				if (!e || !e.detail || !e.detail.encryptedData) {
					this.$ut.msg('需要授权手机号才能登录')
					return
				}
				if (!this.weixinInfo.code) {
					this.refreshWxCode()
					this.$ut.msg('登录凭证未就绪，请再试一次')
					return
				}

				this.weixinInfo.iv = e.detail.iv
				this.weixinInfo.encryptedData = e.detail.encryptedData
				const mid = this.$ut.get('mId')
				this.weixinInfo.mId = (mid == undefined || mid == null || mid == '') ? 0 : mid

				this.submitting = true
				try {
					const result1 = await weixinLogin(this.weixinInfo)
					this.login(result1.data)
					this.$ut.msg('登录成功!')
					setTimeout(() => {
						goHome()
					}, 1200)
				} catch (err) {
					// 失败后刷新 code，避免一次性凭证失效
					this.refreshWxCode()
					const tip = (err && err.msg) || '登录失败，请稍后重试'
					if (!err || err.code === undefined) {
						this.$ut.msg(tip)
					}
				} finally {
					this.submitting = false
				}
			},
			goLogin() {
				this.$ut.msg('请阅读并同意《用户协议》再登录！')
			}
		}
	}
</script>

<style scoped lang="scss">
	.logo-view {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 34rpx;
		justify-content: center;
		height: 30vh;

		.logo {
			width: 350rpx;
			height: 70rpx;
			margin-left: auto;
			margin-right: auto;
			margin-top: 100px;
		}
	}

	.weixinlogin_content {
		margin-top: 100rpx;
	}

	.login_policy {
		text-align: center;
		padding: 10rpx 0;
		width: 90%;
		margin: 0 auto 34rpx;

		.radio-container {
			display: flex;
			align-items: flex-start;
			justify-content: center;

			::v-deep .u-radio {
				align-items: flex-start;
			}
		}

		.login_policy_desc {
			font-size: 24rpx;
			color: #666;
			line-height: 1.6;
			text-align: left;

			text {
				color: #ff2727;
			}
		}
	}
</style>
