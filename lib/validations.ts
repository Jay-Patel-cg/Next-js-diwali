import { z } from "zod";
import {
  CATEGORIES,
  CONDITIONS,
  LISTING_STATUSES,
  LISTING_TYPES,
} from "@/lib/constants";

export const listingSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Item name must be at least 3 characters")
      .max(120, "Item name must be 120 characters or less"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(3000, "Description must be 3000 characters or less"),
    price: z.coerce
      .number({ invalid_type_error: "Enter a valid price" })
      .min(0, "Price cannot be negative")
      .max(500000, "Price cannot exceed Rs. 5,00,000"),
    category: z.enum(CATEGORIES as [string, ...string[]], {
      errorMap: () => ({ message: "Select a valid category" }),
    }),
    condition: z.enum(CONDITIONS as [string, ...string[]], {
      errorMap: () => ({ message: "Select item condition" }),
    }),
    listing_type: z.enum(LISTING_TYPES as [string, ...string[]], {
      errorMap: () => ({ message: "Select a listing type" }),
    }),
    exchange_description: z
      .string()
      .trim()
      .max(500, "Exchange request must be 500 characters or less")
      .optional()
      .or(z.literal("")),
    location: z
      .string()
      .trim()
      .max(120, "Location must be 120 characters or less")
      .optional()
      .or(z.literal("")),
    contact_preference: z.enum(["in_app", "email", "phone", "whatsapp"]),
    status: z
      .enum(LISTING_STATUSES as [string, ...string[]])
      .optional()
      .default("Available"),
  })
  .superRefine((data, ctx) => {
    if (data.listing_type === "For Sale" && (!data.price || data.price <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a price greater than 0 for items For Sale",
        path: ["price"],
      });
    }
    if (
      data.listing_type === "Exchange" &&
      (!data.exchange_description || data.exchange_description.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Describe what you would like in exchange",
        path: ["exchange_description"],
      });
    }
  });

export type ListingFormValues = z.infer<typeof listingSchema>;

export const enquirySchema = z.object({
  listing_id: z.string().uuid("Invalid listing reference"),
  message: z
    .string()
    .trim()
    .min(3, "Please enter a message (at least 3 characters)")
    .max(1500, "Message must be 1500 characters or less"),
  offer_price: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z
      .number({ invalid_type_error: "Enter a valid offer amount" })
      .min(0, "Offer cannot be negative")
      .max(500000, "Offer cannot exceed Rs. 5,00,000")
      .nullable()
  ),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;

export const enquiryResponseSchema = z.object({
  status: z.enum(["Accepted", "Rejected", "Completed", "Cancelled"]),
  seller_response: z
    .string()
    .trim()
    .max(500, "Response must be 500 characters or less")
    .optional(),
});

export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be 80 characters or less"),
  college_name: z
    .string()
    .trim()
    .max(120, "College name must be 120 characters or less")
    .optional()
    .or(z.literal("")),
  campus: z
    .string()
    .trim()
    .max(120, "Campus / hostel must be 120 characters or less")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[+]?[0-9\s-]{8,16}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  contact_preference: z.enum(["in_app", "email", "phone", "whatsapp"]),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(80),
    email: z.string().trim().email("Enter a valid student or personal email"),
    college_name: z.string().trim().max(120).optional().or(z.literal("")),
    campus: z.string().trim().max(120).optional().or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
