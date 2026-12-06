import z from "zod";

import {
	CategoryTypeCreationSchema,
	type CategoryTypeFields,
	type CategoryTypeFieldsCreation,
	CategoryTypeSchema,
} from "#lib/types/category.js";

import { BaseRepo } from "../../repo";

interface CategoryTypeRepoInterface {
	getAll(): CategoryTypeFields[];
	create(payload: CategoryTypeFieldsCreation): void;
}

export class CategoryTypeRepo implements CategoryTypeRepoInterface {
	private repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll() {
		const categoryTypes = this.repo.db.prepare(`SELECT * FROM category_type`).all();

		const result = z.array(CategoryTypeSchema).safeParse(categoryTypes);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data;
	}

	public create(payload: CategoryTypeFieldsCreation) {
		const validator = CategoryTypeCreationSchema.safeParse(payload);
		if (!validator.success) throw Error("validation error");

		const { category_type, is_deletable } = validator.data;

		this.repo.db
			.prepare(
				`
        INSERT INTO category_type(category_type, is_deletable)
        VALUES (?, ?);
      `
			)
			.run(category_type, +is_deletable);
	}
}
