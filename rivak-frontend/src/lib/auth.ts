/**
 * MOCK authentication for the admin demo.
 *
 * Users and the session live in this browser's localStorage and passwords are
 * stored in plain text. That is acceptable for a throw-away demo only. The real
 * backend will use Spring Security with BCrypt-hashed passwords and JWT.
 */
import type { AdminUser, Role } from '../types'

const USERS_KEY = 'rivak.users.v1'
const SESSION_KEY = 'rivak.session'

export const DEMO_ADMIN = { username: 'admin', password: 'Rivak@123' }

const seed = (): AdminUser[] => [
  {
    username: DEMO_ADMIN.username,
    name: 'Shop Owner',
    role: 'ADMIN',
    password: DEMO_ADMIN.password,
    mustChange: true,
    active: true,
    createdAt: new Date().toISOString(),
  },
]

function read(): AdminUser[] {
  try {
    const v = JSON.parse(localStorage.getItem(USERS_KEY) ?? 'null')
    if (Array.isArray(v) && v.length) return v as AdminUser[]
  } catch {
    /* use seed */
  }
  const s = seed()
  localStorage.setItem(USERS_KEY, JSON.stringify(s))
  return s
}

function write(users: AdminUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export const MIN_PASSWORD = 8

export function validatePassword(pw: string): string | null {
  if (pw.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Use a mix of letters and numbers.'
  return null
}

export const listUsers = () => read()
export const findUser = (username: string) => read().find((u) => u.username.toLowerCase() === username.toLowerCase())

export function getSessionUser(): AdminUser | null {
  const name = localStorage.getItem(SESSION_KEY)
  if (!name) return null
  const u = findUser(name)
  return u && u.active ? u : null
}

export function login(username: string, password: string): AdminUser {
  const u = findUser(username.trim())
  // same message for unknown user / wrong password / disabled, to avoid leaking which usernames exist
  if (!u || u.password !== password || !u.active) throw new Error('Incorrect username or password.')
  write(read().map((x) => (x.username === u.username ? { ...x, lastLogin: new Date().toISOString() } : x)))
  localStorage.setItem(SESSION_KEY, u.username)
  return findUser(u.username)!
}

export const logout = () => localStorage.removeItem(SESSION_KEY)

export function changePassword(username: string, current: string, next: string) {
  const u = findUser(username)
  if (!u || u.password !== current) throw new Error('Current password is incorrect.')
  const err = validatePassword(next)
  if (err) throw new Error(err)
  if (next === current) throw new Error('Choose a password different from the current one.')
  write(read().map((x) => (x.username === username ? { ...x, password: next, mustChange: false } : x)))
}

export interface NewUser {
  username: string
  name: string
  role: Role
  password: string
}

export function createUser(n: NewUser) {
  const username = n.username.trim()
  if (!/^[a-z0-9._-]{3,20}$/i.test(username)) throw new Error('Username: 3–20 letters, numbers, dots, dashes or underscores.')
  if (findUser(username)) throw new Error('That username is already taken.')
  if (!n.name.trim()) throw new Error('Please enter the staff member’s name.')
  const err = validatePassword(n.password)
  if (err) throw new Error(err)
  write([...read(), { username, name: n.name.trim(), role: n.role, password: n.password, mustChange: true, active: true, createdAt: new Date().toISOString() }])
}

function adminCount(users: AdminUser[]) {
  return users.filter((u) => u.role === 'ADMIN' && u.active).length
}

export function updateUser(username: string, patch: Partial<Pick<AdminUser, 'name' | 'role' | 'active'>>) {
  const users = read()
  const next = users.map((u) => (u.username === username ? { ...u, ...patch } : u))
  if (adminCount(next) === 0) throw new Error('There must be at least one active Admin.')
  write(next)
}

export function resetPassword(username: string, temp: string) {
  const err = validatePassword(temp)
  if (err) throw new Error(err)
  write(read().map((u) => (u.username === username ? { ...u, password: temp, mustChange: true } : u)))
}

export function deleteUser(username: string) {
  const next = read().filter((u) => u.username !== username)
  if (adminCount(next) === 0) throw new Error('There must be at least one active Admin.')
  write(next)
}

export function generatePassword(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const a = new Uint32Array(10)
  crypto.getRandomValues(a)
  return Array.from(a, (n) => chars[n % chars.length]).join('') + '7a'
}
