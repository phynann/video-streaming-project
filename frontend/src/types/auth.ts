export type UserRole = 'member' | 'admin'

export interface AuthUser {
  email: string
  role: UserRole
}
