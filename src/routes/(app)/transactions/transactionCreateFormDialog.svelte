<script lang="ts">
	import type { ComponentProps } from "svelte";

	import type { AccountFields } from "#lib/types/account.js";

	import * as Dialog from "#lib/components/ui/dialog/index.js";

	import TransactionCreateForm from "./transactionCreateForm.svelte";

	let {
		open = $bindable(),
		form,
		accounts,
	}: {
		open: boolean;
		form: ComponentProps<typeof TransactionCreateForm>["form"];
		accounts: AccountFields[];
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
			<Dialog.Title>Create Transaction</Dialog.Title>
		</Dialog.Header>

		<div class="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
			<TransactionCreateForm
				{form}
				{accounts}
				onSuccess={() => {
					open = false;
				}}
			/>
		</div>
	</Dialog.Content>
</Dialog.Root>
