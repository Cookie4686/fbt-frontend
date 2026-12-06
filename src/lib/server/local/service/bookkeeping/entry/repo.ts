import type { EntryFields } from "#lib/types/transaction.js";

import type { BaseRepo } from "../../repo";

export class EntryRepo {
	private repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll() {
		return this.repo.db.prepare(`SELECT * FROM entry`).all() as unknown as EntryFields[];
	}
}
