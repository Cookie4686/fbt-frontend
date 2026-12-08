import { type Actions, fail } from "@sveltejs/kit";
import { message } from "sveltekit-superforms";

import app from "#lib/server/local/app.js";

import type { PageServerLoad } from "./$types";

import * as Schema from "./schema";

export const load: PageServerLoad = async ({ depends }) => {
	depends("data:categories");

	const categories = app.service.category.getAllWithAccount();

	const accountCreateForm = await Schema.accountCreateFormLoad();
	const accountUpdateForm = await Schema.accountUpdateFormLoad();

	const categoryCreateForm = await Schema.categoryCreateFormLoad();
	const categoryUpdateForm = await Schema.categoryUpdateFormLoad();

	return {
		categories,
		accountCreateForm,
		accountUpdateForm,
		categoryCreateForm,
		categoryUpdateForm,
	};
};

export const actions: Actions = {
	createAccount: async ({ request }) => {
		const form = await Schema.accountCreateFormAction(request);
		if (!form.valid) return fail(400, { form });

		const id = app.service.account.create(form.data);

		return message(form, { id });
	},
	updateAccount: async ({ request }) => {
		const form = await Schema.accountUpdateFormAction(request);
		if (!form.valid) return fail(400, { form });

		app.service.account.update(form.data);

		return message(form, undefined);
	},
	createCategory: async ({ request }) => {
		const form = await Schema.categoryCreateFormAction(request);
		if (!form.valid) return fail(400, { form });

		const id = app.service.category.create(form.data);

		return message(form, { id });
	},
	updateCategory: async ({ request }) => {
		const form = await Schema.categoryUpdateFormAction(request);
		if (!form.valid) return fail(400, { form });

		app.service.category.update(form.data);

		return message(form, undefined);
	},
};
