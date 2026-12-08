import z from "zod";

import {
	type EntryFieldsCreation,
	type TransactionFields,
	type TransactionFieldsCreation,
	TransactionFieldsSchema,
	type TransactionFieldsUpdate,
	type TransactionWithEntry,
} from "#lib/types/transaction.js";

import type { BaseRepo } from "../../repo";

export type EntryPayload = Omit<EntryFieldsCreation, "transaction_id">;

interface TransactionRepoInterface {
	getAll(): TransactionFields[];
	getAllWithEntry(): TransactionWithEntry[];
	create(payload: TransactionFieldsCreation, entries: EntryPayload[]): number;
	update(payload: TransactionFieldsUpdate, entries: EntryPayload[]): void;
	delete(transactionID: TransactionFields["transaction_id"]): void;
}

function assertEntryCount(entries: EntryPayload[]) {
	if (entries.length < 2) throw new Error("A transaction requires at least two entries");
}

export class TransactionRepo implements TransactionRepoInterface {
	private repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll() {
		const transactions = this.repo.db
			.prepare(
				`
          SELECT * FROM transactions
          ORDER BY datetime DESC, sequence ASC
        `
			)
			.all();

		const result = z.array(TransactionFieldsSchema).safeParse(transactions);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data;
	}

	public getAllWithEntry(): TransactionWithEntry[] {
		const transactions = this.getAll();
		const entries = this.repo.entry.getAll();

		return transactions.map((transaction) => ({
			...transaction,
			entries: entries.filter(
				({ transaction_id }) => transaction_id === transaction.transaction_id
			),
		}));
	}

	public create(payload: TransactionFieldsCreation, entries: EntryPayload[]): number {
		assertEntryCount(entries);

		const { datetime, description, note = null, sequence = null } = payload;

		const transactionID = this.repo.runInTransaction(() => {
			const response = this.repo.db
				.prepare(
					`
            INSERT INTO transactions (datetime, description, note, sequence)
            VALUES (?, ?, ?, ?)
            RETURNING transaction_id
          `
				)
				.get(datetime, description, note, sequence);
			const transactionID = response?.transaction_id as number;

			this.repo.entry.createEntries(transactionID, entries);

			return transactionID;
		});

		return transactionID;
	}

	public update(payload: TransactionFieldsUpdate, entries: EntryPayload[]): void {
		assertEntryCount(entries);

		const { datetime, description, note = null, sequence = null, transaction_id } = payload;

		this.repo.runInTransaction(() => {
			this.repo.db
				.prepare(
					`
          UPDATE transactions
          SET datetime = ?, description = ?, note = ?, sequence = ?
          WHERE transaction_id = ?
        `
				)
				.run(datetime, description, note, sequence, transaction_id);
			this.repo.entry.deleteEntries(transaction_id);
			this.repo.entry.createEntries(transaction_id, entries);
		});
	}

	public delete(transactionID: TransactionFields["transaction_id"]) {
		this.repo.runInTransaction(() => {
			this.repo.entry.deleteEntries(transactionID);
			this.repo.db
				.prepare(
					`
            DELETE FROM transaction_type_info
            WHERE transaction_id = ?
          `
				)
				.run(transactionID);
			this.repo.db
				.prepare(
					`
            DELETE FROM transactions
            WHERE transaction_id = ?
          `
				)
				.run(transactionID);
		});
	}
}
