import z from "zod";

import type { AccountFields } from "./account";

export const categoryTypes = ["asset", "liability", "equity", "revenue", "expense"] as const;

export type CategoryTypeEnum = (typeof categoryTypes)[number];

export const CategoryTypeSchema = z.object({
	category_type: z.string(),
	is_deletable: z.boolean(),

	account_type: z.string().nullish(),
});
export const CategoryTypeCreationSchema = CategoryTypeSchema;

export const CategoryFieldsSchema = z.object({
	category_id: z.number(),
	parent_id: z.number().nullish(),
	category_type: z.enum(categoryTypes).nullish(),

	name: z.string(),
	description: z.string().nullish(),
	code_prefix: z.string().nullish(),

	sequence: z.number().nullish(),
});
export const CategoryFieldsCreationSchema = CategoryFieldsSchema.omit({ category_id: true });
export const CategoryFieldsUpdateSchema = CategoryFieldsSchema.omit({
	parent_id: true,
	sequence: true,
});

export type CategoryTypeFields = z.infer<typeof CategoryTypeSchema>;
export type CategoryTypeFieldsCreation = z.infer<typeof CategoryTypeCreationSchema>;

export type CategoryFields = z.infer<typeof CategoryFieldsSchema>;
export type CategoryFieldsCreation = z.infer<typeof CategoryFieldsCreationSchema>;
export type CategoryFieldsUpdate = z.infer<typeof CategoryFieldsUpdateSchema>;

export type CategoryWithAccount = CategoryFields & { accounts: AccountFields[] };
