<!--
 * 登录页
-->
<template>
<div class="bg">
    <div class="signin">
        <div class="signUp-head">
             <img src="../assets/img/logo.jpg" style="width: 50px;position: relative; top: 13px;right: 6px">
            <span style="color:#e75c09;">登录音乐播放系统</span>
        </div>
        <el-form :model="loginForm" ref="loginForm" label-width="70px" class="demo-ruleForm" :rules="rules">
            <el-form-item prop="username" label="用户名">
                <el-input v-model="loginForm.username" placeholder="用户名"></el-input>
            </el-form-item>
            <el-form-item prop="password" label="密码">
                <el-input type="password" v-model="loginForm.password" placeholder="密码" @keyup.enter="handleLoginIn"></el-input>
            </el-form-item>

            <div class="login-btn">
                <el-button @click="goSignUp" style="font-size: 20px;"><i class="iconfont icon-register-button" style="font-size: 22px;"></i> 注册</el-button>
                <el-button type="success" @click="handleLoginIn" style="font-size: 20px;"><i class="iconfont icon-login-button" style="font-size: 22px;"></i> 登录</el-button>
            </div>
        </el-form>
    </div>
</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import type { FormRules } from 'element-plus'
import { loginIn } from '../api/index'
import { useConfigureStore } from '../store/configure'
import { useUserStore } from '../store/user'
import { notify } from '../utils/common'

const router = useRouter()
const configureStore = useConfigureStore()
const userStore = useUserStore()

const loginForm = ref({
    username: '', // 用户名
    password: '' // 密码
})

const rules: FormRules = {
    username: [{ required: true, trigger: 'blur', message: '请输入用户名' }],
    password: [{ required: true, trigger: 'blur', message: '请输入密码' }]
}

let redirectTimer: ReturnType<typeof setTimeout> | undefined

function handleLoginIn() {
    const params = new URLSearchParams()
    params.append('username', loginForm.value.username)
    params.append('password', loginForm.value.password)
    loginIn(params)
        .then((res) => {
            if (res.code == 20000 || res.success === true) {
                notify(res.message || '登录成功', 'success')

                // 保存Token
                if (res.data && res.data.token) {
                    localStorage.setItem('userToken', res.data.token)
                }

                configureStore.setLoginIn(true)
                userStore.setUserId(res.data.userMsg.id)
                userStore.setUsername(res.data.userMsg.username)
                userStore.setAvator(res.data.userMsg.avator)
                redirectTimer = setTimeout(() => {
                    configureStore.setActiveName('首页')
                    router.push({ path: '/' })
                }, 2000)
            } else {
                notify(res.message || '用户名或密码错误', 'error')
            }
        })
        .catch(() => {
            notify('用户名或密码错误', 'error')
        })
}

function goSignUp() {
    configureStore.setActiveName('注册')
    router.push({ path: '/sign-up' })
}

function changeIndex(value: string) {
    configureStore.setActiveName(value)
}

onMounted(() => {
    changeIndex('登录')
})

onBeforeUnmount(() => {
    // 清掉"两秒后跳首页"的定时器：这期间用户若主动离开本页，未清理的回调仍会执行
    if (redirectTimer) {
        clearTimeout(redirectTimer)
    }
})
</script>

<style lang="scss" scoped>
@import "../assets/css/var.scss";
@import "../assets/css/global.scss";
.bg{
  background:url("../../src/assets/img/bg.jpg") no-repeat 5px 5px;
  width:100%;
  height:100%;
  background-size: cover;
  -webkit-background-size: cover;
  -o-background-size: cover;
  background-position: center 0;
}
.signin {
  background-color: rgba(245, 249, 250,.75);
  border-radius: 10px;
  width: 350px;
  margin: 265px auto;
  padding: 30px 30px;
  .signUp-head {
    text-align: center;
    margin-bottom: 10px;
    font-size: 20px;
    font-weight: 600;
  }

  .login-btn {
    @include layout(space-between);
    button {
      display: block;
      width: 50%;
    }
  }
}
</style>
