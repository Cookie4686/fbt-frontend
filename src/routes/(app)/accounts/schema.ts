import { superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";
import { z } from "zod";

import { AccountFieldsCreationSchema } from "#lib/types/account.js";

export const accountCreateFormLoad = async () =>
	await superValidate(zod4(AccountFieldsCreationSchema));
export const accountCreateFormAction = async (request: Request) =>
	await superValidate(request, zod4(AccountFieldsCreationSchema));

const categoryCreateSchema = z.object({
	name: z.string(),
	parent_id: z.coerce.number().optional().nullable(),
});

export type CategoryCreateSchema = typeof categoryCreateSchema;
export type CategoryCreateSchemaType = z.infer<CategoryCreateSchema>;

export const categoryCreateFormLoad = async () => await superValidate(zod4(categoryCreateSchema));
export const categoryCreateFormAction = async (request: Request) =>
	await superValidate(request, zod4(categoryCreateSchema));
