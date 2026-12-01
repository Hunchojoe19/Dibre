import { HTTPException } from "hono/http-exception"

export const newId = () => crypto.randomUUID()

export const badRequest = (message: string) => new HTTPException(400, { message })
export const forbidden = (message = "You don't have permission to do that") => new HTTPException(403, { message })
export const notFound = (what = "Resource") => new HTTPException(404, { message: `${what} not found` })
export const conflict = (message: string) => new HTTPException(409, { message })
