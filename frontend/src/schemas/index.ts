import { z } from "zod";

// Validates 10-digit or 13-digit ISBN (with or without hyphens)
export const isbnRegex = /^(?=(?:\D*\d){10}(?:(?:\D*\d){3})?$)[\d-]+$/;

export const bookCreateSchema = z.object({
  title: z.string().min(1, "El título es obligatorio").max(255, "El título es demasiado largo"),
  author: z.string().min(1, "El autor es obligatorio").max(255, "El nombre de autor es demasiado largo"),
  isbn: z
    .string()
    .min(1, "El ISBN es obligatorio")
    .refine((val) => {
      const clean = val.replace(/[-\s]/g, "");
      return clean.length === 10 || clean.length === 13;
    }, "El ISBN debe contener 10 o 13 dígitos numéricos válidos"),
  publicationYear: z
    .number({ invalid_type_error: "El año debe ser un número" })
    .int("El año debe ser un número entero")
    .min(1000, "Año no válido")
    .max(new Date().getFullYear() + 1, `El año no puede ser mayor a ${new Date().getFullYear() + 1}`),
  coverUrl: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
  subjects: z.string().optional(),
});

export type BookCreateFormData = z.infer<typeof bookCreateSchema>;

export const authLoginSchema = z.object({
  email: z.string().min(1, "El correo electrónico es obligatorio").email("Formato de correo electrónico inválido"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres"),
});

export type AuthLoginFormData = z.infer<typeof authLoginSchema>;

export const userRegisterSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().min(1, "El correo electrónico es obligatorio").email("Formato de correo electrónico inválido"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres"),
  role: z.enum(["ADMIN", "BIBLIOTECARIO"]),
});

export type UserRegisterFormData = z.infer<typeof userRegisterSchema>;

export const loanCreateSchema = z.object({
  bookId: z.number().int().positive("Debe seleccionar un libro válido"),
  borrowerName: z.string().min(2, "El nombre del prestatario es obligatorio"),
  borrowerEmail: z.string().min(1, "El correo es obligatorio").email("Correo inválido"),
});

export type LoanCreateFormData = z.infer<typeof loanCreateSchema>;

export const reservationCreateSchema = z.object({
  bookId: z.number().int().positive("Debe seleccionar un libro válido"),
  waitingEmail: z.string().min(1, "El correo es obligatorio").email("Correo inválido"),
});

export type ReservationCreateFormData = z.infer<typeof reservationCreateSchema>;

export const unblockUserSchema = z.object({
  adminEmail: z.string().email("Correo de administrador inválido"),
  reason: z.string().min(3, "Debe especificar el motivo del desbloqueo"),
});

export type UnblockUserFormData = z.infer<typeof unblockUserSchema>;
