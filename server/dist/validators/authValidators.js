import { z } from "zod";
const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email is too long")
    .email("Enter a valid email");
const passwordSchema = z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Use at most 72 characters")
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number");
export const registerSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2, "Enter at least 2 characters").max(80, "Use at most 80 characters"),
        email: emailSchema,
        password: passwordSchema,
    }),
});
export const updateProfileSchema = z.object({
    body: z
        .object({
        name: z.string().trim().min(2, "Enter at least 2 characters").max(80, "Use at most 80 characters").optional(),
        avatar: z.string().trim().max(2048, "Avatar is too long").nullable().optional(),
    })
        .refine((value) => value.name !== undefined || value.avatar !== undefined, {
        message: "Provide a name or an avatar",
    }),
});
export const loginSchema = z.object({
    body: z.object({
        email: emailSchema,
        password: z.string().min(1, "Enter your password").max(72, "Use at most 72 characters"),
    }),
});
//# sourceMappingURL=authValidators.js.map