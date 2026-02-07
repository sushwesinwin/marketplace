import 'next-auth'

declare module 'next-auth' {
  interface User {
    id: string
    role: string
    accessToken?: string
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      image?: string | null
      accessToken?: string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    accessToken?: string
  }
}
