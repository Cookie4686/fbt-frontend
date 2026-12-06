import { test as baseTest, describe, expect } from "vitest";

import type { AccountFieldsCreation } from "#lib/types/account.js";

import { createDatabase, setupDatabase } from "#lib/server/local/database/database.js";

import { BaseRepo } from "../../repo";

const test = baseTest
	.extend("repo", () => {
		const db = createDatabase();
		const repo = new BaseRepo(db);
		setupDatabase(db, repo, { seed: false });

		return repo;
	})
	.extend("category_id", ({ repo }) => repo.category.create({ name: "Asset" }))
	.extend("accountTemplate", ({ category_id }) => {
		const accounts: Record<"cash" | "bank", AccountFieldsCreation> = {
			cash: { category_id, code: "101", name: "Cash", is_debit: true },
			bank: { category_id, code: "102", name: "Bank", is_debit: true },
		};
		return accounts;
	});

test.afterEach(({ repo }) => {
	repo.db.close();
});

describe("getALl()", () => {
	test("given no accounts should return empty array", ({ repo }) => {
		expect(repo.account.getAll()).toHaveLength(0);
	});

	test("given multiple accounts should order by code in ascending order");
});

describe("create()", () => {
	test("should be able to create account", ({ repo, accountTemplate }) => {
		repo.account.create(accountTemplate.cash);

		const accounts = repo.account.getAll();
		expect(accounts).toHaveLength(1);
		for (const [key, value] of Object.entries(accountTemplate.cash)) {
			expect(accounts[0][key as keyof AccountFieldsCreation]).toEqual(value);
		}
	});

	test("given existing account code should throw error");
});

describe("delete()", () => {
	test("given existing account should be able to delete account", ({ repo, accountTemplate }) => {
		const accountID = repo.account.create(accountTemplate.cash);

		repo.account.delete(accountID);

		expect(repo.account.getAll()).toHaveLength(0);
	});

	test("given non existent account should do nothing");
});
