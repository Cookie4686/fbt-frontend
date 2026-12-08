import { superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";
import z from "zod";

import {
	EntryFieldsCreationSchema,
	TransactionFieldsCreationSchema,
	TransactionFieldsUpdateSchema,
} from "#lib/types/transaction.js";

export const TransactionCreateSchema = z.object({
	...TransactionFieldsCreationSchema.shape,
	entries: z.object({ ...EntryFieldsCreationSchema.shape, _id: z.string() }).array(),
});

export const TransactionUpdateSchema = z.object({
	...TransactionFieldsUpdateSchema.shape,
	entries: z.object({ ...EntryFieldsCreationSchema.shape, _id: z.string() }).array(),
});

export type EntryType = z.infer<typeof TransactionCreateSchema>["entries"][number];

export const transactionCreateFormLoad = async () =>
	await superValidate(zod4(TransactionCreateSchema));

export const transactionCreateFormAction = async (request: Request) =>
	await superValidate(request, zod4(TransactionCreateSchema));

export const transactionUpdateFormLoad = async () =>
	await superValidate(zod4(TransactionUpdateSchema));

export const transactionUpdateFormAction = async (request: Request) =>
	await superValidate(request, zod4(TransactionUpdateSchema));
