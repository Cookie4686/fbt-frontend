<script lang="ts">
	import { untrack } from "svelte";
	import { type Infer, superForm, type SuperValidated } from "sveltekit-superforms";

	import type { AccountFieldsUpdate, AccountFieldsUpdateSchema } from "#lib/types/account.js";

	import { Button } from "#lib/components/ui/button/index.js";
	import * as Field from "#lib/components/ui/field/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import * as Select from "#lib/components/ui/select/index.js";

	let {
		form: createForm,
		onSuccess,
		account,
	}: {
		form: SuperValidated<Infer<typeof AccountFieldsUpdateSchema>>;
		onSuccess?: () => void;
		account: AccountFieldsUpdate;
	} = $props();

	const { form, errors, constraints, enhance } = superForm(
		untrack(() => createForm),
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
			$form = account;
			return $form;
		},
		{ taint: false }
	);
</script>

<form method="POST" action="?/updateAccount" use:enhance>
	<Field.Set>
		<Field.Group>
			<Field.Field data-invalid={$errors.code ? "true" : undefined}>
				<Field.Label for="create-category-name">Account Code</Field.Label>
				<Input
					id="create-category-code"
					type="text"
					name="code"
					autocomplete="off"
					aria-invalid={$errors.code ? "true" : undefined}
					bind:value={$form.code}
					{...$constraints.code}
				/>
				<Field.Error>{$errors.code}</Field.Error>
			</Field.Field>
			<Field.Field data-invalid={$errors.name ? "true" : undefined}>
				<Field.Label for="create-category-name">Account Name</Field.Label>
				<Input
					id="create-category-name"
					type="text"
					name="name"
					autocomplete="off"
					aria-invalid={$errors.name ? "true" : undefined}
					bind:value={$form.name}
					{...$constraints.name}
				/>
				<Field.Error>{$errors.name}</Field.Error>
			</Field.Field>
			<Field.Field data-invalid={$errors.is_debit ? "true" : undefined}>
				<Field.Label>Account Side</Field.Label>
				<Select.Root
					type="single"
					value={$form.is_debit ? "debit" : "credit"}
					onValueChange={(value) => {
						form.update(($form) => {
							$form.is_debit = value === "debit";
							return $form;
						});
					}}
				>
					<Select.Trigger class="w-45">
						<Select.Value placeholder="Select account side" />
					</Select.Trigger>
					<Select.Content>
						<Select.Item value="debit" label="Debit">Debit</Select.Item>
						<Select.Item value="credit" label="Credit">Credit</Select.Item>
					</Select.Content>
				</Select.Root>
				<Field.Error>{$errors.is_debit}</Field.Error>
			</Field.Field>
			<input type="text" name="account_id" bind:value={$form.account_id} hidden />
			<input type="text" name="is_debit" bind:value={$form.is_debit} hidden />
		</Field.Group>
		<Field.Field orientation="horizontal">
			<Button type="submit">Submit</Button>
		</Field.Field>
	</Field.Set>
</form>
