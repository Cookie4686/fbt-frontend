import { type Actions, fail } from "@sveltejs/kit";
import { message } from "sveltekit-superforms";

import app from "#lib/server/local/app.js";

import type { PageServerLoad } from "./$types";

import * as Schema from "./schema";
export const load: PageServerLoad = async ({ depends }) => {
	depends("data:transactions");

	// OPTIM: create new method or specify which field to return
	const accounts = app.service.account.getAll();
	const transactions = app.service.transaction.getAllWithEntry();

	const transactionCreateForm = await Schema.transactionCreateFormLoad();
	const transactionUpdateForm = await Schema.transactionUpdateFormLoad();

	return { accounts, transactions, transactionCreateForm, transactionUpdateForm };
};

export const actions: Actions = {
	createTransaction: async ({ request }) => {
		const form = await Schema.transactionCreateFormAction(request);
		if (!form.valid) return fail(400, { form });

		const { entries, ...payload } = form.data;

		const id = app.service.transaction.create(payload, entries);
		return message(form, { id });
	},
	updateTransaction: async ({ request }) => {
		const form = await Schema.transactionUpdateFormAction(request);
		if (!form.valid) return fail(400, { form });

		const { entries, ...payload } = form.data;

		const id = app.service.transaction.update(payload, entries);
		return message(form, { id });
	},
};
