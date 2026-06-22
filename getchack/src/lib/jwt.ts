import { SignJWT, jwtVerify } from "jose"

const secretKey = process.env.NEXTAUTH_SECRET || "default_secret_key_for_dev_only"
const key = new TextEncoder().encode(secretKey)

export async function signMobileAccessToken(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m") // 15 minutes access token
    .sign(key)
}

export async function signMobileRefreshToken(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d") // 7 days refresh token
    .sign(key)
}

export async function verifyMobileToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, key)
    return payload
  } catch (error) {
    return null
  }
}
