import type {
	TransactionFields,
	TransactionFieldsCreation,
	TransactionWithEntry,
} from "#lib/types/transaction.js";

import type { BaseRepo } from "../../repo";
import type { EntryPayload } from "./repo";

interface TransactionServiceInterface {
	getAll(): TransactionFields[];
	getAllWithEntry(): TransactionWithEntry[];
	create(payload: TransactionFieldsCreation, entries: EntryPayload[]): number;
	update(
		transactionID: TransactionFields["transaction_id"],
		payload: TransactionFieldsCreation
	): void;
	updateEntry(transactionID: TransactionFields["transaction_id"], entries: EntryPayload[]): void;
	delete(transactionID: TransactionFields["transaction_id"]): void;
}

export class TransactionService implements TransactionServiceInterface {
	repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll(): TransactionFields[] {
		return this.repo.transaction.getAll();
	}

	public getAllWithEntry(): TransactionWithEntry[] {
		return this.repo.transaction.getAllWithEntry();
	}

	public create(payload: TransactionFieldsCreation, entries: EntryPayload[]): number {
		return this.repo.transaction.create(payload, entries);
	}

	public update(
		transactionID: TransactionFields["transaction_id"],
		payload: TransactionFieldsCreation
	): void {
		return this.repo.transaction.update(transactionID, payload);
	}

	public updateEntry(
		transactionID: TransactionFields["transaction_id"],
		entries: EntryPayload[]
	): void {
		return this.repo.transaction.updateEntry(transactionID, entries);
	}

	public delete(transactionID: TransactionFields["transaction_id"]): void {
		return this.repo.transaction.delete(transactionID);
	}
}
