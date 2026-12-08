<script lang="ts">
	import { untrack } from "svelte";
	import { type Infer, superForm, type SuperValidated } from "sveltekit-superforms";

	import type { CategoryFieldsUpdateSchema, CategoryWithAccount } from "#lib/types/category.js";

	import { Button } from "#lib/components/ui/button/index.js";
	import * as Field from "#lib/components/ui/field/index.js";
	import { Input } from "#lib/components/ui/input/index.js";

	let {
		form: updateForm,
		category,
		onSuccess,
	}: {
		form: SuperValidated<Infer<typeof CategoryFieldsUpdateSchema>>;
		category: CategoryWithAccount;
		onSuccess?: () => void;
	} = $props();

	const { form, errors, constraints, enhance } = superForm(
		untrack(() => updateForm),
		{
			onUpdate: ({ form }) => {
				if (form.valid && onSuccess) {
					onSuccess();
				}
			},
		}
	);

	form.update(
		($form) => {
			$form = { ...category };
			return $form;
		},
		{ taint: false }
	);
</script>

<form method="POST" action="?/updateCategory" use:enhance>
	<Field.Set>
		<Field.Group>
			<Field.Field data-invalid={$errors.name ? "true" : undefined}>
				<Field.Label for="update-category-name">Category Name</Field.Label>
				<Input
					id="update-category-name"
					type="text"
					name="name"
					autocomplete="off"
					aria-invalid={$errors.name ? "true" : undefined}
					bind:value={$form.name}
					{...$constraints.name}
				/>
				<Field.Error>{$errors.name}</Field.Error>
			</Field.Field>
			<input type="text" name="category_id" bind:value={$form.category_id} hidden />
		</Field.Group>
		<Field.Field orientation="horizontal">
			<Button type="submit">Submit</Button>
		</Field.Field>
	</Field.Set>
</form>
