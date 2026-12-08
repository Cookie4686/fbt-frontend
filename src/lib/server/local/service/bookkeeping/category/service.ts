import {
	type CategoryFields,
	type CategoryFieldsCreation,
	type CategoryFieldsUpdate,
	type CategoryWithAccount,
} from "#lib/types/category.js";

import type { BaseRepo } from "../../repo";

interface CategoryServiceInterface {
	getAll(): CategoryFields[];
	getAllWithAccount(): CategoryWithAccount[];
	create(payload: CategoryFieldsCreation): number;
	update(payload: CategoryFieldsUpdate): void;
	delete(categoryID: CategoryFields["category_id"]): void;
}

export class CategoryService implements CategoryServiceInterface {
	repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll(): CategoryFields[] {
		return this.repo.category.getAll();
	}

	public getAllWithAccount(): CategoryWithAccount[] {
		const categories = this.repo.category.getAll();
		const accounts = this.repo.account.getAll();

		return categories.map((category) => ({
			...category,
			accounts: accounts.filter(({ category_id }) => category_id === category.category_id),
		}));
	}

	public create(payload: CategoryFieldsCreation): number {
		return this.repo.category.create(payload);
	}

	public update(payload: CategoryFieldsUpdate): void {
		return this.repo.category.update(payload);
	}

	public delete(categoryID: CategoryFields["category_id"]) {
		return this.repo.category.delete(categoryID);
	}
}
