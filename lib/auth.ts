import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import type { User, AuthTokenPayload } from "@/types"

const JWT_SECRET = "your-super-secret-jwt-key" // In production, use environment variable
const JWT_EXPIRES_IN = "7d"

// Mock user database - replace with your actual database
const users: (User & { password: string })[] = [
  {
    id: "1",
    email: "admin@footballorg.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSAg/9qK", // "password123"
    name: "Admin User",
    role: "admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    email: "organizer@footballorg.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSAg/9qK", // "password123"
    name: "Tournament Organizer",
    role: "organizer",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    email: "user@footballorg.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSAg/9qK", // "password123"
    name: "Regular User",
    role: "user",
    createdAt: new Date().toISOString(),
  },
]

export class AuthService {
  static generateToken(user: User): string {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    )
  }

  static verifyToken(token: string): AuthTokenPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as AuthTokenPayload
    } catch (error) {
      return null
    }
  }

  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword)
  }

  static async login(email: string, password: string): Promise<{ user: User; token: string } | null> {
    const user = users.find((u) => u.email === email)
    if (!user) return null

    const isValidPassword = await this.comparePassword(password, user.password)
    if (!isValidPassword) return null

    const { password: _, ...userWithoutPassword } = user
    const token = this.generateToken(userWithoutPassword)

    return { user: userWithoutPassword, token }
  }

  static async register(email: string, password: string, name: string): Promise<{ user: User; token: string } | null> {
    // Check if user already exists
    if (users.find((u) => u.email === email)) {
      return null
    }

    const hashedPassword = await this.hashPassword(password)
    const newUser: User & { password: string } = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      name,
      role: "user",
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)

    const { password: _, ...userWithoutPassword } = newUser
    const token = this.generateToken(userWithoutPassword)

    return { user: userWithoutPassword, token }
  }

  static getUserById(id: string): User | null {
    const user = users.find((u) => u.id === id)
    if (!user) return null

    const { password: _, ...userWithoutPassword } = user
    return userWithoutPassword
  }

  static getAllUsers(): User[] {
    return users.map(({ password: _, ...user }) => user)
  }
}
