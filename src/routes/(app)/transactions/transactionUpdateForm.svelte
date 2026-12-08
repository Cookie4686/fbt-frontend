<script lang="ts">
	import { DateFormatter } from "@internationalized/date";
	import { ChevronDownIcon } from "@lucide/svelte";
	import { untrack } from "svelte";
	import { type Infer, superForm, type SuperValidated } from "sveltekit-superforms";

	import type { AccountFields } from "#lib/types/account.js";
	import type { TransactionWithEntry } from "#lib/types/transaction.js";

	import { Button } from "#lib/components/ui/button/index.js";
	import { Calendar } from "#lib/components/ui/calendar/index.js";
	import * as Command from "#lib/components/ui/command/index.js";
	import * as Field from "#lib/components/ui/field/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import * as Popover from "#lib/components/ui/popover/index.js";
	import * as Select from "#lib/components/ui/select/index.js";

	import type { TransactionUpdateSchema } from "./schema";

	let {
		form: updateForm,
		onSuccess,
		accounts,
		transaction,
	}: {
		form: SuperValidated<Infer<typeof TransactionUpdateSchema>>;
		onSuccess?: () => void;
		accounts: AccountFields[];
		transaction: TransactionWithEntry;
	} = $props();

	const { form, errors, constraints, enhance } = superForm(
		untrack(() => updateForm),
		{
			dataType: "json",
			onUpdate: ({ form }) => {
				if (form.valid && onSuccess) {
					onSuccess();
				}
			},
		}
	);

	form.update(($form) => {
		$form = {
			...transaction,
			entries: transaction.entries.map((entry) => ({ ...entry, _id: crypto.randomUUID() })),
		};
		return $form;
	});

	let datetime = $derived(new Date(transaction.datetime));
	let calendarOpen = $state(false);
	const df = new DateFormatter("en-US", {
		dateStyle: "long",
	});

	const addEntry = () => {
		form.update(($form) => {
			$form.entries = [
				...$form.entries,
				{
					_id: crypto.randomUUID(),
					account_id: 0,
					amount: 0,
					is_debit: true,
				},
			];

			return $form;
		});
	};

	const deleteEntry = (index: number) => {
		form.update(($form) => {
			$form.entries = $form.entries.filter((_, i) => i !== index);
			return $form;
		});
	};

	$effect(() => {
		form.update(
			($form) => {
				$form.datetime = datetime.toISOString();

				return $form;
			},
			{ taint: true }
		);
	});
</script>

<form method="POST" action="?/updateTransaction" use:enhance>
	<Field.Set>
		<!-- DateTime -->
		<Field.Group class="flex-row">
			<Field.Field>
				<Field.Label for="date-picker">Date</Field.Label>
				<Popover.Root bind:open={calendarOpen}>
					<Popover.Trigger id="date-picker">
						{#snippet child({ props })}
							<Button {...props} variant="outline" class="w-32 justify-between font-normal">
								{df.format(datetime)}
								<ChevronDownIcon data-icon="inline-end" />
							</Button>
						{/snippet}
					</Popover.Trigger>
					<Popover.Content class="w-auto overflow-hidden p-0" align="start">
						<Calendar
							type="single"
							captionLayout="dropdown"
							onValueChange={(date) => {
								if (date) {
									datetime.setDate(date.day);
									datetime.setMonth(date.month);
									datetime.setFullYear(date.year);
								}
								calendarOpen = false;
							}}
						/>
					</Popover.Content>
				</Popover.Root>
			</Field.Field>
			<Field.Field class="w-48">
				<Field.Label for="time-picker">Time</Field.Label>
				<Input
					type="time"
					id="time-picker"
					step="1"
					value={`${String(datetime.getHours()).padStart(2, "0")}:${String(datetime.getMinutes()).padStart(2, "0")}:${String(datetime.getSeconds()).padStart(2, "0")}`}
					class="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
					onchange={(e) => {
						const [hour, minute, second] = e.currentTarget.value.split(":");
						datetime.setHours(Number(hour));
						datetime.setMinutes(Number(minute));
						datetime.setSeconds(Number(second));
					}}
				/>
			</Field.Field>
			<input type="text" name="datetime" bind:value={$form.datetime} hidden />
		</Field.Group>

		<!-- Transaction Info -->
		<Field.Group>
			<Field.Field data-invalid={$errors.description ? "true" : undefined}>
				<Field.Label for="update-transaction-description">Description</Field.Label>
				<Input
					id="update-transaction-description"
					type="text"
					name="description"
					autocomplete="off"
					aria-invalid={$errors.description ? "true" : undefined}
					bind:value={$form.description}
					{...$constraints.description}
				/>
				<Field.Error>{$errors.description}</Field.Error>
			</Field.Field>
		</Field.Group>

		<!-- Transaction Entries -->
		<Field.Group>
			{#each $form.entries as { _id }, i (_id)}
				<div>
					<Field.Field data-invalid={$errors.entries?.[i].account_id ? "true" : undefined}>
						<Field.Label>Account</Field.Label>
						<Popover.Root>
							<Popover.Trigger>
								{#snippet child({ props })}
									<Button
										{...props}
										variant="outline"
										class="w-50 justify-between font-normal"
										role="combobox"
									>
										{($form.entries[i].account_id
											&& accounts.find(
												({ account_id }) => account_id === $form.entries[i].account_id
											)?.name)
											|| "Select account"}
										<ChevronDownIcon class="text-muted-foreground" />
									</Button>
								{/snippet}
							</Popover.Trigger>
							<Popover.Content class="w-50 p-0">
								<Command.Root>
									<Command.Input placeholder="Search account..." />
									<Command.List>
										<Command.Empty>No items found.</Command.Empty>
										<Command.Group>
											{#each accounts as account (account.account_id)}
												<Command.Item
													value={account.name}
													data-checked={$form.entries[i].account_id === account.account_id}
													onSelect={() => {
														$form.entries[i].account_id = account.account_id;
													}}
												>
													{account.name}
												</Command.Item>
											{/each}
										</Command.Group>
									</Command.List>
								</Command.Root>
							</Popover.Content>
						</Popover.Root>
						<Field.Error>{$errors.entries?.[i].account_id}</Field.Error>
					</Field.Field>

					<Field.Field data-invalid={$errors.entries?.[i]?.amount ? "true" : undefined}>
						<Field.Label for="update-transaction-description">Amount</Field.Label>
						<Input
							id="update-transaction-description"
							type="number"
							autocomplete="off"
							data-invalid={$errors.entries?.[i]?.amount}
							bind:value={$form.entries[i].amount}
							{...$constraints.entries?.amount}
						/>
						<Field.Error>{$errors.entries?.[i].amount}</Field.Error>
					</Field.Field>

					<Field.Field data-invalid={$errors.entries?.[i].is_debit ? "true" : undefined}>
						<Field.Label>Account Side</Field.Label>
						<Select.Root
							type="single"
							value={$form.entries[i].is_debit ? "Debit" : "Credit"}
							onValueChange={(value) => {
								form.update(($form) => {
									$form.entries[i].is_debit = value === "Debit";
									return $form;
								});
							}}
						>
							<Select.Trigger class="w-45">
								<Select.Value placeholder="Select account side" />
							</Select.Trigger>
							<Select.Content>
								<Select.Item value="Debit">Debit</Select.Item>
								<Select.Item value="Credit">Credit</Select.Item>
							</Select.Content>
						</Select.Root>
						<Field.Error>{$errors.entries?.[i].is_debit}</Field.Error>
					</Field.Field>

					<input type="number" bind:value={$form.entries[i].account_id} hidden />

					<Field.Field orientation="horizontal">
						<Button type="button" onclick={() => deleteEntry(i)}>Delete Entry</Button>
					</Field.Field>
				</div>
			{/each}
			<Field.Field orientation="horizontal">
				<Button type="button" onclick={() => addEntry()}>Add Entry</Button>
			</Field.Field>
		</Field.Group>

		<Field.Field orientation="horizontal">
			<Button type="submit">Submit</Button>
		</Field.Field>
	</Field.Set>
</form>
