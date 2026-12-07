import { test as baseTest, describe, expect } from "vitest";

import type { AccountFieldsCreation } from "#lib/types/account.js";
import type { TransactionFieldsCreation } from "#lib/types/transaction.js";

import { createDatabase, setupDatabase } from "#lib/server/local/database/database.js";

import { BaseRepo } from "../../repo";

const test = baseTest
	.extend("repo", () => {
		const db = createDatabase();
		const repo = new BaseRepo(db);
		setupDatabase(db, repo, { seed: false });

		return repo;
	})
	.extend("category_id", ({ repo }) => repo.category.create({ name: "Category" }))
	.extend("accountID", ({ repo, category_id }) => {
		const accounts: Record<"cash" | "loan", AccountFieldsCreation> = {
			cash: { category_id, code: "101", name: "Cash", is_debit: true },
			loan: { category_id, code: "102", name: "Loan", is_debit: false },
		};

		return {
			cash: repo.account.create(accounts.cash),
			loan: repo.account.create(accounts.loan),
		};
	});

describe("getALl()", () => {
	test("given no transaction should return empty array", ({ repo }) => {
		expect(repo.transaction.getAll()).toHaveLength(0);
	});
});

describe("create()", () => {
	test("should be able to create transaction", ({ repo, accountID }) => {
		const payload: TransactionFieldsCreation = {
			datetime: new Date(Date.now()).toISOString(),
			description: "Take a loan",
		};
		const createdID = repo.transaction.create(payload, [
			{ account_id: accountID.cash, amount: 100, is_debit: true },
			{ account_id: accountID.loan, amount: 100, is_debit: false },
		]);

		const transactions = repo.transaction.getAllWithEntry();
		expect(transactions).toHaveLength(1);
		expect(transactions[0]["transaction_id"]).toEqual(createdID);
		for (const [key, value] of Object.entries(payload)) {
			expect(transactions[0][key as keyof TransactionFieldsCreation]).toEqual(value);
		}
	});
});

describe("delete()", () => {
	test("given existing transaction should delete transaction", ({ repo, accountID }) => {
		const payload: TransactionFieldsCreation = {
			datetime: new Date(Date.now()).toISOString(),
			description: "Take a loan",
		};
		const transactionID = repo.transaction.create(payload, [
			{ account_id: accountID.cash, amount: 100, is_debit: true },
			{ account_id: accountID.loan, amount: 100, is_debit: false },
		]);

		repo.transaction.delete(transactionID);

		expect(repo.transaction.getAll()).toHaveLength(0);
	});
});
