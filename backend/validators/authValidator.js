import { z } from 'zod'

const passwordSchema = z
  .string()
  .min(1)
  .max(72)
  .refine(
    (value) =>
      !value.includes('\0') &&
      Buffer.byteLength(value, 'utf8') <= 72,
    {
      message: 'Password must not exceed 72 bytes.',
    }
  )

const emailSchema = z
  .string()
  .trim()
  .max(254)
  .email()
  .transform((value) => value.toLowerCase())

export const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict()

export const createAdminSchema = z
  .object({
    name: z.string().trim().min(2).max(100),

    email: emailSchema,

    password: passwordSchema.refine(
      (value) => [...value].length >= 15,
      {
        message:
          'Use a password or passphrase of at least 15 characters.',
      }
    ),
  })
  .strict()