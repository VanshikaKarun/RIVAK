/** Staff login and user management, handled by the backend (hashed passwords, signed tokens). */
import type { AdminUser, Role } from '../types'
import { request, setToken } from './http'

interface AuthResponse {
  token: string
  user: AdminUser
}

function remember({ token, user }: AuthResponse) {
  setToken(token)
  return user
}

export const MIN_PASSWORD = 8

export function validatePassword(pw: string): string | null {
  if (pw.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Use a mix of letters and numbers.'
  return null
}

export const login = async (username: string, password: string) =>
  remember(await request<AuthResponse>('/api/auth/login', { method: 'POST', body: { username, password } }))

export const getMe = () => request<AdminUser>('/api/auth/me')

export const logout = () => setToken(null)

export const changePassword = async (currentPassword: string, newPassword: string) =>
  remember(await request<AuthResponse>('/api/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }))

export interface NewUser {
  username: string
  name: string
  role: Role
  password: string
}

export const listUsers = () => request<AdminUser[]>('/api/admin/users')
export const createUser = (user: NewUser) => request<AdminUser>('/api/admin/users', { method: 'POST', body: user })
export const updateUser = (id: number, patch: Partial<Pick<AdminUser, 'name' | 'role' | 'active'>>) =>
  request<AdminUser>(`/api/admin/users/${id}`, { method: 'PATCH', body: patch })
export const resetPassword = (id: number, password: string) =>
  request<void>(`/api/admin/users/${id}/reset-password`, { method: 'POST', body: { password } })
export const deleteUser = (id: number) => request<void>(`/api/admin/users/${id}`, { method: 'DELETE' })

export function generatePassword(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const a = new Uint32Array(10)
  crypto.getRandomValues(a)
  return Array.from(a, (n) => chars[n % chars.length]).join('') + '7a'
}
