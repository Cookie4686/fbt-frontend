<script lang="ts">
	import { DateFormatter, getLocalTimeZone, now } from "@internationalized/date";
	import { ChevronDownIcon } from "@lucide/svelte";
	import { untrack } from "svelte";
	import { type Infer, superForm, type SuperValidated } from "sveltekit-superforms";

	import type { AccountFields } from "#lib/types/account.js";
	import type { EntryFieldsCreation } from "#lib/types/transaction.js";

	import { Button } from "#lib/components/ui/button/index.js";
	import { Calendar } from "#lib/components/ui/calendar/index.js";
	import * as Field from "#lib/components/ui/field/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import * as Popover from "#lib/components/ui/popover/index.js";
	import * as Select from "#lib/components/ui/select/index.js";

	import type { TransactionCreateSchema } from "./schema";

	let {
		form: createForm,
		onSuccess,
		accounts,
	}: {
		form: SuperValidated<Infer<typeof TransactionCreateSchema>>;
		onSuccess?: () => void;
		accounts: AccountFields[];
	} = $props();

	const { form, errors, constraints, enhance } = superForm(
		untrack(() => createForm),
		{
			dataType: "json",
			onUpdate: ({ form }) => {
				if (form.valid && onSuccess) {
					onSuccess();
				}
			},
		}
	);

	const timezone = getLocalTimeZone();
	let datetime = $state(now(timezone));

	let calendarOpen = $state(false);
	const df = new DateFormatter("en-US", {
		dateStyle: "long",
	});

	let entriesLength = $state($form.entries.length);

	const setEntriesLength = (length: number) => {
		entriesLength = length;

		form.update(($form) => {
			if ($form.entries.length < length) {
				$form.entries = [
					...$form.entries,
					...new Array<EntryFieldsCreation>(entriesLength - $form.entries.length).fill({
						account_id: 0,
						amount: 0,
						is_debit: true,
					}),
				];
			} else if ($form.entries.length > length) {
				$form.entries = $form.entries.slice(0, entriesLength);
			}

			return $form;
		});
	};

	form.update(
		($form) => {
			$form.datetime = datetime.toDate().toISOString();
			$form.entries = new Array<EntryFieldsCreation>(entriesLength).fill({
				account_id: 0,
				amount: 0,
				is_debit: true,
			});
			return $form;
		},
		{ taint: false }
	);

	$effect(() => {
		form.update(
			($form) => {
				$form.datetime = datetime.toDate().toISOString();

				return $form;
			},
			{ taint: true }
		);
	});
</script>

<form method="POST" action="?/createTransaction" use:enhance>
	<Field.Set>
		<!-- DateTime -->
		<Field.Group class="flex-row">
			<Field.Field>
				<Field.Label for="date-picker">Date</Field.Label>
				<Popover.Root bind:open={calendarOpen}>
					<Popover.Trigger id="date-picker">
						{#snippet child({ props })}
							<Button {...props} variant="outline" class="w-32 justify-between font-normal">
								{df.format(datetime.toDate())}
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
									datetime = datetime.set({ day: date.day, month: date.month, year: date.year });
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
					value={`${String(datetime.hour).padStart(2, "0")}:${String(datetime.minute).padStart(2, "0")}:${String(datetime.second).padStart(2, "0")}`}
					class="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
					onchange={(e) => {
						const [hour, minute, second] = e.currentTarget.value.split(":");
						datetime = datetime.set({
							hour: Number(hour),
							minute: Number(minute),
							second: Number(second),
						});
					}}
				/>
			</Field.Field>
			<input type="text" name="datetime" bind:value={$form.datetime} hidden />
		</Field.Group>

		<!-- Transaction Info -->
		<Field.Group>
			<Field.Field data-invalid={$errors.description ? "true" : undefined}>
				<Field.Label for="create-transaction-description">Description</Field.Label>
				<Input
					id="create-transaction-description"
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
			{#each $form.entries as _, i (i)}
				<div>
					<Field.Field data-invalid={$errors.entries?.[i].account_id ? "true" : undefined}>
						<Field.Label>Account</Field.Label>
						<Select.Root
							type="single"
							onValueChange={(value) => {
								form.update(($form) => {
									$form.entries[i].account_id = Number(value);
									return $form;
								});
							}}
						>
							<Select.Trigger class="w-45">
								<Select.Value placeholder="Select account" />
							</Select.Trigger>
							<Select.Content>
								{#each accounts as account (account.account_id)}
									<Select.Item value={`${account.account_id}`} label={account.name}>
										{account.name}
									</Select.Item>
								{/each}
							</Select.Content>
						</Select.Root>
						<Field.Error>{$errors.entries?.[i].account_id}</Field.Error>
					</Field.Field>

					<Field.Field data-invalid={$errors.entries?.[i]?.amount ? "true" : undefined}>
						<Field.Label for="create-transaction-description">Amount</Field.Label>
						<Input
							id="create-transaction-description"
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

					<input
						type="number"
						bind:value={$form.entries[i].account_id}
						data-invalid={$errors.entries?.[i]?.account_id}
						hidden
					/>
				</div>
			{/each}
			<Field.Field orientation="horizontal">
				<Button
					type="button"
					onclick={() => {
						setEntriesLength(entriesLength + 1);
					}}
				>
					Add Entry
				</Button>
			</Field.Field>
		</Field.Group>

		<Field.Field orientation="horizontal">
			<Button type="submit">Submit</Button>
		</Field.Field>
	</Field.Set>
</form>
