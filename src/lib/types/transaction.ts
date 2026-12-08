import z from "zod";

export interface TransactionTypeFields {
	transaction_type: string;
	is_deletable: boolean;
}
export interface TransactionTypeInfoFields {
	transaction_type: string;
	transaction_id: number;

	data: object | null;
}

export const TransactionFieldsSchema = z.object({
	transaction_id: z.number(),

	datetime: z.string(),
	description: z.string(),
	note: z.string().nullish(),

	sequence: z.number().nullish(),
});
export const TransactionFieldsCreationSchema = TransactionFieldsSchema.omit({
	transaction_id: true,
});
export const TransactionFieldsUpdateSchema = TransactionFieldsSchema;

export const EntryFieldsSchema = z.object({
	transaction_id: z.number(),
	account_id: z.number(),

	amount: z.number().positive(),
	is_debit: z.coerce.boolean(),
});
export const EntryFieldsCreationSchema = EntryFieldsSchema.omit({ transaction_id: true });

export type TransactionFields = z.infer<typeof TransactionFieldsSchema>;
export type TransactionFieldsCreation = z.infer<typeof TransactionFieldsCreationSchema>;
export type TransactionFieldsUpdate = z.infer<typeof TransactionFieldsUpdateSchema>;

export type EntryFields = z.infer<typeof EntryFieldsSchema>;
export type EntryFieldsCreation = z.infer<typeof EntryFieldsCreationSchema>;

export type TransactionWithEntry = TransactionFields & { entries: EntryFields[] };
