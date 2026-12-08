import type {
	AccountFields,
	AccountFieldsCreation,
	AccountFieldsUpdate,
} from "#lib/types/account.js";

import type { BaseRepo } from "../../repo";

interface AccountServiceInterface {
	getAll(): AccountFields[];
	create(payload: AccountFieldsCreation): number;
	update(payload: AccountFieldsUpdate): void;
	delete(accountID: AccountFields["account_id"]): void;
}

export class AccountService implements AccountServiceInterface {
	repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll(): AccountFields[] {
		// TODO: sort, query, pagination
		return this.repo.account.getAll();
	}

	public create(payload: AccountFieldsCreation): number {
		return this.repo.account.create(payload);
	}

	public update(payload: AccountFieldsUpdate): void {
		return this.repo.account.update(payload);
	}

	public delete(accountID: AccountFields["account_id"]) {
		return this.repo.account.delete(accountID);
	}
}
