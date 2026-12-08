import z from "zod";

import {
	type EntryFields,
	EntryFieldsSchema,
	type TransactionFields,
} from "#lib/types/transaction.js";

import type { BaseRepo } from "../../repo";
import type { EntryPayload } from "../transaction/repo";

interface EntryRepoInterface {
	getAll(): EntryFields[];
	createEntries(transactionID: TransactionFields["transaction_id"], entries: EntryPayload[]): void;
	deleteEntries(transactionID: TransactionFields["transaction_id"]): void;
}

export class EntryRepo implements EntryRepoInterface {
	private repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll() {
		const entries = this.repo.db.prepare(`SELECT * FROM entry`).all();

		const result = z.array(EntryFieldsSchema).safeParse(entries);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data;
	}

	public createEntries(
		transactionID: TransactionFields["transaction_id"],
		entries: EntryPayload[]
	) {
		const insert = this.repo.db.prepare(
			`
        INSERT INTO entry (transaction_id, account_id, amount, is_debit)
        VALUES (?, ?, ?, ?)
      `
		);
		for (const { account_id, amount, is_debit } of entries) {
			insert.run(transactionID, account_id, amount, +is_debit);
		}
	}

	public deleteEntries(transactionID: TransactionFields["transaction_id"]) {
		this.repo.db
			.prepare(
				`
          DELETE FROM entry
          WHERE transaction_id = ?
        `
			)
			.run(transactionID);
	}
}
