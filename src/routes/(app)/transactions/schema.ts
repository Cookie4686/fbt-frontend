import { superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";
import z from "zod";

import {
	EntryFieldsCreationSchema,
	TransactionFieldsCreationSchema,
} from "#lib/types/transaction.js";

export const TransactionCreateSchema = z.object({
	...TransactionFieldsCreationSchema.shape,
	entries: EntryFieldsCreationSchema.array(),
});

export const transactionCreateFormLoad = async () =>
	await superValidate(zod4(TransactionCreateSchema));

export const transactionCreateFormAction = async (request: Request) =>
	await superValidate(request, zod4(TransactionCreateSchema));
