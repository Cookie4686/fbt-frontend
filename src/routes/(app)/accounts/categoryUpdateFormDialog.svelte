<script lang="ts">
	import type { ComponentProps } from "svelte";

	import type { CategoryWithAccount } from "#lib/types/category.js";

	import * as Dialog from "#lib/components/ui/dialog/index.js";

	import CategoryUpdateForm from "./categoryUpdateForm.svelte";

	let {
		open = $bindable(),
		category,
		form,
	}: {
		open: boolean;
		category: CategoryWithAccount;
		form: ComponentProps<typeof CategoryUpdateForm>["form"];
	} = $props();
</script>

<Dialog.Root
	{open}
	onOpenChange={(value) => {
		open = value;
	}}
>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>
				{`Edit ${category.name}`}
			</Dialog.Title>
		</Dialog.Header>

		<CategoryUpdateForm
			{form}
			{category}
			onSuccess={() => {
				open = false;
			}}
		/>
	</Dialog.Content>
</Dialog.Root>
