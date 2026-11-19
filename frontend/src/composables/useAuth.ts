import { computed, ref } from 'vue'
import type { AuthUser, UserRole } from '../types/auth'

const storageKey = 'costream.demo-user.v1'
const currentUser = ref<AuthUser | null>(restoreUser())
const currentRole = computed<UserRole | 'guest'>(() => currentUser.value?.role ?? 'guest')

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.email === 'string' &&
    record.email.length > 0 &&
    (record.role === 'member' || record.role === 'admin')
  )
}

function restoreUser(): AuthUser | null {
  if (typeof window === 'undefined') return null

  try {
    const serialized = window.localStorage.getItem(storageKey)
    if (!serialized) return null

    const parsed: unknown = JSON.parse(serialized)
    return isAuthUser(parsed) ? parsed : null
  } catch (error) {
    console.error('Unable to restore the CoStream demo user.', error)
    return null
  }
}

function signInDemo(email: string, role: UserRole): void {
  const user = { email: email.trim(), role }
  currentUser.value = user

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(user))
  } catch (error) {
    console.error('Unable to save the CoStream demo user.', error)
  }
}

function signOut(): void {
  currentUser.value = null

  try {
    window.localStorage.removeItem(storageKey)
  } catch (error) {
    console.error('Unable to clear the CoStream demo user.', error)
  }
}

export function useAuth() {
  return {
    currentUser,
    currentRole,
    signInDemo,
    signOut,
  }
}
