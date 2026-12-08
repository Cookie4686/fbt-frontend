<script lang="ts">
	import type { ComponentProps } from "svelte";

	import type { AccountFields } from "#lib/types/account.js";
	import type { TransactionWithEntry } from "#lib/types/transaction.js";

	import * as Dialog from "#lib/components/ui/dialog/index.js";

	import TransactionUpdateForm from "./transactionUpdateForm.svelte";

	let {
		open = $bindable(),
		form,
		transaction,
		accounts,
	}: {
		open: boolean;
		form: ComponentProps<typeof TransactionUpdateForm>["form"];
		transaction: TransactionWithEntry;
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
			<Dialog.Title>Edit Transaction</Dialog.Title>
		</Dialog.Header>

		<div class="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
			<TransactionUpdateForm
				{form}
				{transaction}
				{accounts}
				onSuccess={() => {
					open = false;
				}}
			/>
		</div>
	</Dialog.Content>
</Dialog.Root>
