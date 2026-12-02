<!--
 * 用户注册页
-->
<template>
<div class="bg">
    <div class="signUp">
        <div class="signUp-head">
            <span>用户注册</span>
        </div>
        <el-form :model="registerForm" ref="registerForm" label-width="70px" class="demo-ruleForm" :rules="rules">
            <el-form-item prop="username" label="用户名">
                <el-input v-model="registerForm.username" placeholder="用户名"></el-input>
            </el-form-item>
            <el-form-item prop="password" label="密码">
                <el-input type="password" v-model="registerForm.password" placeholder="密码"></el-input>
            </el-form-item>
            <el-form-item prop="sex" label="性别">
                <el-radio-group v-model="registerForm.sex">
                    <el-radio :label="0">女</el-radio>
                    <el-radio :label="1">男</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item prop="phoneNum" label="手机">
                <el-input v-model="registerForm.phoneNum" placeholder="手机" @keyup.enter="handleSignUp"></el-input>
            </el-form-item>
            <el-form-item prop="email" label="邮箱">
                <el-input v-model="registerForm.email" placeholder="邮箱" @keyup.enter="handleSignUp"></el-input>
            </el-form-item>
            <el-form-item prop="birth" label="生日">
                <el-date-picker v-model="registerForm.birth" placeholder="选择日期" style="width: 100%;" @keyup.enter="handleSignUp"></el-date-picker>
            </el-form-item>
            <el-form-item prop="introduction" label="签名">
                <el-input v-model="registerForm.introduction" placeholder="签名" @keyup.enter="handleSignUp"></el-input>
            </el-form-item>
            <el-form-item prop="location" label="地区">
                <el-select v-model="registerForm.location" placeholder="地区" style="width: 100%;" @keyup.enter="handleSignUp">
                    <el-option v-for="item in cities" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select>
            </el-form-item>
            <div class="login-btn">
                <el-button @click="goback(-1)" style="font-size: 20px;"><i class="iconfont icon-r-left" style="font-size: 22px;"></i> 取消</el-button>
                <el-button type="primary" @click="handleSignUp" style="font-size: 20px;"><i class="iconfont icon-r-yes" style="font-size: 22px;"></i> 确定</el-button>
            </div>
        </el-form>
    </div>
</div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { rules, cities } from '../assets/data/form'
import { SignUp as signUpApi } from '../api/index'
import { notify } from '../utils/common'
import type { SignUpPayload } from '../types'

const router = useRouter()

const registerForm = ref({
    username: '', // 用户名
    password: '', // 密码
    sex: '' as number | string, // 性别
    phoneNum: '', // 手机
    email: '', // 邮箱
    birth: '' as string | Date, // 生日
    introduction: '', // 签名
    location: '' // 地区
})

let redirectTimer: ReturnType<typeof setTimeout> | undefined

function handleSignUp() {
    const d = new Date(registerForm.value.birth)
    const datetime = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
    // 后端 POST /consumers/registrations 收 @RequestBody ConsumerRequest（JSON）。
    // avator 去掉：它不在 ConsumerRequest 里，注册时 service 统一置空串。
    const payload: SignUpPayload = {
        username: registerForm.value.username,
        password: registerForm.value.password,
        sex: registerForm.value.sex,
        phoneNum: registerForm.value.phoneNum,
        email: registerForm.value.email,
        birth: datetime,
        introduction: registerForm.value.introduction,
        location: registerForm.value.location
    }
    signUpApi(payload)
        .then((res) => {
            if (res.code == 20000 || res.success === true) {
                notify(res.message || '注册成功', 'success')
                redirectTimer = setTimeout(() => {
                    router.push({ path: '/' })
                }, 2000)
            } else {
                notify(res.message || '注册失败', 'error')
            }
        })
        .catch(() => {
            notify('注册失败', 'error')
        })
}

function goback(index: number) {
    router.go(index)
}

onBeforeUnmount(() => {
    // 注册后 2 秒跳转的定时器要在离开本页时清掉
    if (redirectTimer) {
        clearTimeout(redirectTimer)
    }
})
</script>

<style lang="scss" scoped>
@import "../assets/css/var.scss";
@import "../assets/css/global.scss";
.bg{
  background:url("../../static/bg.jpg") no-repeat 5px 5px;
  width:100%;
  height:100%;
  background-size: cover;
  -webkit-background-size: cover;
  -o-background-size: cover;
  background-position: center 0;
  background-color: rgba(245, 249, 250,.75);
}
.signUp {
  background-color: rgba(245, 249, 250,.75);
  border-radius: 10px;
  width: 350px;
  margin: 0px auto;
  margin-top: 110px;
  padding: 30px 30px;
  margin-bottom: 45px;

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
