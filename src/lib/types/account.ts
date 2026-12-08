import z from "zod";

export const accountTypes = ["depreciable", "financial-asset"] as const;

export type AccountTypeEnum = (typeof accountTypes)[number];

export interface AccountTypeInfoFields {
	account_id: number;
	account_type: string;

	data: object;
}

export const AccountFieldsSchema = z.object({
	account_id: z.number(),
	category_id: z.number(),

	code: z.string().min(3),
	name: z.string(),
	is_debit: z.coerce.boolean(),
	description: z.string().nullish(),
});

export const AccountFieldsCreationSchema = AccountFieldsSchema.omit({ account_id: true });
export const AccountFieldsUpdateSchema = AccountFieldsSchema.omit({ category_id: true });

export type AccountFields = z.infer<typeof AccountFieldsSchema>;
export type AccountFieldsCreation = z.infer<typeof AccountFieldsCreationSchema>;
export type AccountFieldsUpdate = z.infer<typeof AccountFieldsUpdateSchema>;
