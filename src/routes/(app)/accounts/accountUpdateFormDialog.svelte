<script lang="ts">
	import type { ComponentProps } from "svelte";

	import type { AccountFieldsUpdate } from "#lib/types/account.js";

	import * as Dialog from "#lib/components/ui/dialog/index.js";

	import AccountUpdateForm from "./accountUpdateForm.svelte";

	let {
		open = $bindable(),
		form,
		account,
	}: {
		open: boolean;
		form: ComponentProps<typeof AccountUpdateForm>["form"];
		account: AccountFieldsUpdate;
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
			<Dialog.Title>{`Edit ${account.name}`}</Dialog.Title>
		</Dialog.Header>

		<AccountUpdateForm
			{form}
			{account}
			onSuccess={() => {
				open = false;
			}}
		/>
	</Dialog.Content>
</Dialog.Root>
