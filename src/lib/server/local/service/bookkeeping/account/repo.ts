import z from "zod";

import {
	type AccountFields,
	type AccountFieldsCreation,
	AccountFieldsCreationSchema,
	AccountFieldsSchema,
	type AccountFieldsUpdate,
	AccountFieldsUpdateSchema,
} from "#lib/types/account.js";

import type { BaseRepo } from "../../repo";

interface AccountRepoInterface {
	getAll(): AccountFields[];
	create(payload: AccountFieldsCreation): number;
	update(payload: AccountFieldsUpdate): void;
	delete(accountID: AccountFields["account_id"]): void;
}

export class AccountRepo implements AccountRepoInterface {
	private repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll() {
		const accounts = this.repo.db
			.prepare(
				`
          SELECT * FROM account
          ORDER BY code ASC
        `
			)
			.all();

		const result = z.array(AccountFieldsSchema).safeParse(accounts);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data;
	}

	public create(payload: AccountFieldsCreation) {
		const validator = AccountFieldsCreationSchema.safeParse(payload);
		if (!validator.success) throw Error("validation error");

		const { category_id, code, name, is_debit } = validator.data;
		const accountID = this.repo.db
			.prepare(
				`
          INSERT INTO account (category_id, code, name, is_debit)
          VALUES (?, ?, ?, ?)
          RETURNING account_id
        `
			)
			.get(category_id, code, name, +is_debit);

		const result = AccountFieldsSchema.pick({ account_id: true }).safeParse(accountID);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data.account_id;
	}

	public update(payload: AccountFieldsUpdate): void {
		const validator = AccountFieldsUpdateSchema.safeParse(payload);
		if (!validator.success) throw Error("validation error");

		const { account_id, is_debit, name, description = null, code } = validator.data;

		this.repo.db
			.prepare(
				`
          UPDATE account
          SET
            name = ?,
            code = ?,
            description = ?,
            is_debit = ?
          WHERE account_id = ?
        `
			)
			.run(name, code, description, +is_debit, account_id);
	}

	public delete(accountID: AccountFields["account_id"]) {
		this.repo.db
			.prepare(
				`
          DELETE FROM account
          WHERE account_id = ?
        `
			)
			.run(accountID);
	}
}
