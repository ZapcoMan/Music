<!--
 * 后台登录页
-->
<template>
    <div class="login-wrap">
        <div class="ms-login">
            <div class="ms-title">
              <i class="iconfont icon-login-title" style="font-size: 32px;"></i>
              <b style="font-size: 28px;color: #e75c09"> 音乐后台管理系统</b>
            </div>
            <el-form :model="ruleForm" :rules="rules">
                <el-form-item prop="username">
                    <el-input v-model="ruleForm.username" placeholder="用户名"></el-input>
                </el-form-item>
                <el-form-item prop="password">
                    <el-input
                        type="password"
                        v-model="ruleForm.password"
                        placeholder="密码"
                        @keyup.enter="submitForm"
                    ></el-input>
                </el-form-item>
                <div class="login-btn">
                    <el-button type="success" size="small" @click="submitForm">
                      <i class="iconfont icon-login-button" style="font-size: 15px;"></i><b style="font-size: 20px;"> 登录</b>
                    </el-button>
                </div>
            </el-form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormRules } from 'element-plus'
import { getLoginStatus } from '@/api'
import { errorMessage, notify } from '@/utils/common'

const router = useRouter()

const ruleForm = reactive({
    // 不在源码里预填凭据：仓库公开后这等于把管理员账号和口令一起交出去
    username: '',
    password: ''
})

const rules: FormRules = {
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

function submitForm(): void {
    const params = new URLSearchParams()
    params.append('name', ruleForm.username)
    params.append('password', ruleForm.password)
    getLoginStatus(params)
        .then((res) => {
            if (res.code == 20000 || res.success === true) {
                if (res.data && res.data.token) {
                    localStorage.setItem('adminToken', res.data.token)
                }
                localStorage.setItem('userName', ruleForm.username)
                router.push('/Info')
                notify(res.message || '登录成功', 'success')
            } else {
                notify(res.message || '登录失败', 'error')
            }
        })
        .catch((e) => {
            ElMessage({ showClose: true, message: errorMessage(e), type: 'error', duration: 5000 })
        })
}
</script>

<style scoped>
.login-wrap {
    position: relative;
    background: url("../assets/img/background.jpg");
    background-attachment: fixed;
    background-position: center;
    background-size: cover;
    width: 100%;
    height: 100%;
}
.ms-title {
    text-align: center;
    font-size: 22px;
    font-weight: 600;
    color: black;
    padding-bottom: 25px;
}
.ms-login {
    opacity: 0.9;
    position: absolute;
    left: 47%;
    top: 50%;
    width: 350px;
    height: 230px;
    margin-left: -190px;
    margin-top: -150px;
    padding: 40px;
    border-radius: 5px;
    background: white;
    border: 1px #ffffff solid;
}
.login-btn {
    text-align: center;
}
</style>
