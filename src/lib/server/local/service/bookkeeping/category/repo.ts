import z from "zod";

import {
	type CategoryFields,
	type CategoryFieldsCreation,
	CategoryFieldsCreationSchema,
	type CategoryFieldsUpdate,
	CategoryFieldsSchema,
} from "#lib/types/category.js";

import type { BaseRepo } from "../../repo";

interface CategoryRepoInterface {
	getAll(): CategoryFields[];
	create(payload: CategoryFieldsCreation): number;
	update(payload: CategoryFieldsUpdate): void;
	updateParentID(payload: Pick<CategoryFields, "category_id" | "parent_id">): void;
	delete(categoryID: CategoryFields["category_id"]): void;
}

export class CategoryRepo implements CategoryRepoInterface {
	private repo: BaseRepo;

	constructor(repo: BaseRepo) {
		this.repo = repo;
	}

	public getAll() {
		const categories = this.repo.db
			.prepare(
				`
          SELECT * FROM category
          ORDER BY code_prefix ASC, sequence ASC
        `
			)
			.all();

		const result = z.array(CategoryFieldsSchema).safeParse(categories);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data;
	}

	public create(payload: CategoryFieldsCreation) {
		const validator = CategoryFieldsCreationSchema.safeParse(payload);
		if (!validator.success) throw Error("validation error");

		const {
			parent_id = null,
			category_type = null,
			name,
			description = null,
			code_prefix = null,
			sequence = null,
		} = validator.data;

		const categoryID = this.repo.db
			.prepare(
				`
          INSERT INTO category (parent_id, category_type, name, description, code_prefix, sequence)
          VALUES (?, ?, ?, ?, ?, ?)
          RETURNING category_id
        `
			)
			.get(parent_id, category_type, name, description, code_prefix, sequence);

		const result = CategoryFieldsSchema.pick({ category_id: true }).safeParse(categoryID);
		if (!result.success) throw Error("database schema is not synced with code type");

		return result.data.category_id;
	}

	public update(payload: CategoryFieldsUpdate): void {
		const {
			category_id,
			name,
			description = null,
			category_type = null,
			code_prefix = null,
		} = payload;

		this.repo.db
			.prepare(
				`
          UPDATE category
          SET
            name = ?,
            description = ?,
            category_type = ?,
            code_prefix = ?
          WHERE category_id = ?
        `
			)
			.run(name, description, category_type, code_prefix, category_id);
	}

	public updateParentID(payload: Pick<CategoryFields, "category_id" | "parent_id">) {
		const { category_id, parent_id = null } = payload;

		this.repo.db
			.prepare(
				`
          UPDATE category
          SET parent_id = ?
          WHERE category_id = ?
        `
			)
			.run(parent_id, category_id);
	}

	public delete(categoryID: CategoryFields["category_id"]) {
		this.repo.db
			.prepare(
				`
          DELETE FROM category
          WHERE category_id = ?
        `
			)
			.run(categoryID);
	}
}
