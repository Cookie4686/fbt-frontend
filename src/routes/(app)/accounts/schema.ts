import { superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";
import { z } from "zod";

import { AccountFieldsCreationSchema, AccountFieldsUpdateSchema } from "#lib/types/account.js";
import { CategoryFieldsUpdateSchema } from "#lib/types/category.js";

export const accountCreateFormLoad = async () =>
	await superValidate(zod4(AccountFieldsCreationSchema));
export const accountCreateFormAction = async (request: Request) =>
	await superValidate(request, zod4(AccountFieldsCreationSchema));

export const accountUpdateFormLoad = async () =>
	await superValidate(zod4(AccountFieldsUpdateSchema));
export const accountUpdateFormAction = async (request: Request) =>
	await superValidate(request, zod4(AccountFieldsUpdateSchema));

const categoryCreateSchema = z.object({
	name: z.string(),
	parent_id: z.coerce.number().optional().nullable(),
});

export type CategoryCreateSchema = typeof categoryCreateSchema;
export type CategoryCreateSchemaType = z.infer<CategoryCreateSchema>;

export const categoryCreateFormLoad = async () => await superValidate(zod4(categoryCreateSchema));
export const categoryCreateFormAction = async (request: Request) =>
	await superValidate(request, zod4(categoryCreateSchema));

export const categoryUpdateFormLoad = async () =>
	await superValidate(zod4(CategoryFieldsUpdateSchema));
export const categoryUpdateFormAction = async (request: Request) =>
	await superValidate(request, zod4(CategoryFieldsUpdateSchema));
