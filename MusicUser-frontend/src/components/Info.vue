<!--
 * 个人资料
-->
<template>
<div>
    <div class="info">
        <div class="title">
            <span>编辑个人资料</span>
        </div>
        <hr/>
        <div class="personal">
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
                    <el-input v-model="registerForm.phoneNum" placeholder="手机"></el-input>
                </el-form-item>
                <el-form-item prop="email" label="邮箱">
                    <el-input v-model="registerForm.email" placeholder="邮箱"></el-input>
                </el-form-item>
                <el-form-item prop="birth" label="生日">
                    <el-date-picker type='date' :editable="false" v-model="registerForm.birth" placeholder="选择日期" style="width: 100%;"></el-date-picker>
                </el-form-item>
                <el-form-item prop="introduction" label="签名">
                    <el-input v-model="registerForm.introduction" placeholder="签名"></el-input>
                </el-form-item>
                <el-form-item prop="location" label="地区">
                    <el-select v-model="registerForm.location" placeholder="地区" style="width: 100%;">
                        <el-option v-for="item in cities" :key="item.value" :label="item.label" :value="item.value"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <div class="btn">
                <div @click="saveMsg">保存</div>
                <div @click="goback(-1)">取消</div>
            </div>
        </div>
    </div>
</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { rules, cities } from '../assets/data/form'
import { getMyProfile, updateUserMsg } from '../api/index'
import { useUserStore } from '../store/user'
import { notify, errorMessage } from '../utils/common'
import type { ProfilePayload } from '../types'

const router = useRouter()
const userStore = useUserStore()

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

function getMsg() {
    // 编辑页需要手机号、邮箱等私密字段，改用只返回本人资料的 /consumers/profile
    getMyProfile()
        .then((res) => {
            // GET /consumers/profile 返回 R<Consumer>，载荷在 res.data。
            const me = res.data
            registerForm.value.username = me.username
            // 不回填 me.password：那是 BCrypt 哈希，填进表单再提交会把哈希当新密码二次加密。
            // 密码框保持为空表示"不修改密码"。
            registerForm.value.sex = me.sex
            registerForm.value.phoneNum = me.phoneNum
            registerForm.value.email = me.email
            registerForm.value.birth = me.birth
            registerForm.value.introduction = me.introduction
            registerForm.value.location = me.location
        })
        .catch((err) => {
            console.error(err)
            notify(errorMessage(err), 'error')
        })
}

function saveMsg() {
    const d = new Date(registerForm.value.birth)
    const datetime = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
    // 后端 PATCH /consumers/profile 收 @RequestBody。id 与 username 都不再发送：
    // 身份只取令牌，用户名是登录凭据，不允许通过改资料接口变更。
    const payload: ProfilePayload = {
        sex: registerForm.value.sex,
        phoneNum: registerForm.value.phoneNum,
        email: registerForm.value.email,
        birth: datetime,
        introduction: registerForm.value.introduction,
        location: registerForm.value.location
    }
    // 留空即不发送该字段：后端 password 为 null 时保持原口令不变
    if (registerForm.value.password) {
        payload.password = registerForm.value.password
    }
    updateUserMsg(payload)
        .then((res) => {
            if (res.code == 20000 || res.success === true) {
                userStore.setUsername(registerForm.value.username)
                notify(res.message || '修改成功', 'success')
                setTimeout(() => {
                    router.push({ path: '/' })
                }, 2000)
            } else {
                notify(res.message || '修改失败', 'error')
            }
        })
        .catch(() => {
            notify('修改失败', 'error')
        })
}

function goback(index: number) {
    router.go(index)
}

onMounted(() => {
    getMsg()
})
</script>

<style lang="scss" scoped>
@import '../assets/css/info.scss';
</style>
