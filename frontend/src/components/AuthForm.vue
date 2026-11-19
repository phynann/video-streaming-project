<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import brandMark from '../assets/costream-mark.svg'
import { useAuth } from '../composables/useAuth'
import type { UserRole } from '../types/auth'

type AuthMode = 'login' | 'register'
type AuthField = 'email' | 'password'

const props = defineProps<{ mode: AuthMode }>()
const route = useRoute()
const router = useRouter()
const { signInDemo } = useAuth()

const values = reactive({ email: '', password: '' })
const errors = reactive<Record<AuthField, string>>({ email: '', password: '' })
const touched = reactive<Record<AuthField, boolean>>({ email: false, password: false })
const attemptedSubmit = ref(false)
const passwordVisible = ref(false)
const submitted = ref(false)
const selectedRole = ref<UserRole>('member')

function validateEmail(): boolean {
  const email = values.email.trim()
  if (!email) {
    errors.email = 'Enter your email address.'
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Enter a valid email address, such as name@example.com.'
    return false
  }
  errors.email = ''
  return true
}

function validatePassword(): boolean {
  if (!values.password.trim()) {
    errors.password = 'Enter your password.'
    return false
  }
  if (values.password.trim().length < 8) {
    errors.password = 'Password must be at least 8 characters.'
    return false
  }
  errors.password = ''
  return true
}

function onEmailInput(): void {
  submitted.value = false
  if (touched.email || attemptedSubmit.value) validateEmail()
}

function onPasswordInput(): void {
  submitted.value = false
  if (touched.password || attemptedSubmit.value) validatePassword()
}

function onEmailBlur(): void {
  touched.email = true
  validateEmail()
}

function onPasswordBlur(): void {
  touched.password = true
  validatePassword()
}

function submitForm(): void {
  attemptedSubmit.value = true
  touched.email = true
  touched.password = true

  const emailIsValid = validateEmail()
  const passwordIsValid = validatePassword()
  submitted.value = emailIsValid && passwordIsValid

  if (!submitted.value) return

  const role = props.mode === 'register' ? 'member' : selectedRole.value
  signInDemo(values.email, role)
  const requestedRedirect = route.query.redirect
  const redirect =
    typeof requestedRedirect === 'string' &&
    requestedRedirect.startsWith('/') &&
    !requestedRedirect.startsWith('//')
      ? requestedRedirect
      : '/'
  router.replace(redirect)
}
</script>

<template>
  <main class="auth-screen">
    <div class="auth-container">
      <RouterLink class="auth-brand" to="/" aria-label="CoStream home">
        <img :src="brandMark" alt="" width="40" height="40">
        <span>Co<span class="brand-accent">Stream</span></span>
      </RouterLink>

      <section class="auth-panel">
        <header class="auth-heading">
          <span class="eyebrow">{{ mode === 'login' ? 'Welcome back' : 'Start your movie night' }}</span>
          <h1>{{ mode === 'login' ? 'Log in' : 'Register' }}</h1>
          <p>
            {{ mode === 'login' ? 'Sign in to pick up where you left off.' : 'Create a demo account to explore movies and series.' }}
          </p>
        </header>

        <form novalidate @submit.prevent="submitForm">
          <div v-if="mode === 'login'" class="auth-field">
            <label for="auth-role">Demo role</label>
            <select id="auth-role" v-model="selectedRole" aria-describedby="auth-role-help">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <p id="auth-role-help" class="auth-role-help">
              Role selection is for this frontend demo only.
            </p>
          </div>
          <div class="auth-field">
            <label for="auth-email">Email address</label>
            <input
              id="auth-email"
              v-model="values.email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autocomplete="email"
              required
              :aria-invalid="Boolean(errors.email)"
              :aria-describedby="errors.email ? 'auth-email-error' : undefined"
              @input="onEmailInput"
              @blur="onEmailBlur"
            >
            <p v-if="errors.email" id="auth-email-error" class="auth-error" role="alert">
              {{ errors.email }}
            </p>
          </div>

          <div class="auth-field">
            <label for="auth-password">Password</label>
            <div class="auth-password-input">
              <input
                id="auth-password"
                v-model="values.password"
                :type="passwordVisible ? 'text' : 'password'"
                name="password"
                placeholder="At least 8 characters"
                :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                minlength="8"
                required
                :aria-invalid="Boolean(errors.password)"
                :aria-describedby="errors.password ? 'auth-password-error' : undefined"
                @input="onPasswordInput"
                @blur="onPasswordBlur"
              >
              <button
                class="password-toggle"
                type="button"
                :aria-pressed="passwordVisible"
                aria-controls="auth-password"
                @click="passwordVisible = !passwordVisible"
              >
                {{ passwordVisible ? 'Hide' : 'Show' }}
              </button>
            </div>
            <p v-if="errors.password" id="auth-password-error" class="auth-error" role="alert">
              {{ errors.password }}
            </p>
          </div>

          <button class="button button-primary auth-submit" type="submit">
            {{ mode === 'login' ? 'Login' : 'Register' }}
          </button>
        </form>

        <p v-if="submitted" class="auth-demo-message" role="status">
          Demo session started as {{ mode === 'register' ? 'Member' : selectedRole }}. Authentication is not connected.
        </p>

        <p class="auth-switch">
          {{ mode === 'login' ? 'New to CoStream?' : 'Already have a CoStream demo account?' }}
          <RouterLink :to="mode === 'login' ? '/register' : '/login'">
            {{ mode === 'login' ? 'Register' : 'Log in' }}
          </RouterLink>
        </p>
        <p class="auth-disclaimer">Frontend demo only. Credentials are not sent or stored; role selection does not provide real authorization.</p>
      </section>
    </div>
  </main>
</template>
