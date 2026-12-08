<script lang="ts">
	import { ChevronDownIcon } from "@lucide/svelte";

	import type { AccountFields } from "#lib/types/account.js";
	import type { TransactionWithEntry } from "#lib/types/transaction.js";

	import { Button } from "#lib/components/ui/button/index.js";
	import * as Card from "#lib/components/ui/card/index.js";
	import * as Collapsible from "#lib/components/ui/collapsible/index.js";

	import type { PageServerData } from "./$types";

	import TransactionCreateFormDialog from "./transactionCreateFormDialog.svelte";
	import TransactionUpdateFormDialog from "./transactionUpdateFormDialog.svelte";

	let { data }: { data: PageServerData } = $props();

	let { accounts, transactions } = $derived(data);

	let createTransactionDialogOpen = $state(false);
	let updateTransactionDialogOpen = $state(false);

	let selectedTransaction = $state<TransactionWithEntry | null>(null);

	let handleCreateTransaction = () => {
		createTransactionDialogOpen = true;
		updateTransactionDialogOpen = false;
	};
	let handleUpdateTransaction = (transaction: TransactionWithEntry) => {
		selectedTransaction = transaction;

		createTransactionDialogOpen = false;
		updateTransactionDialogOpen = true;
	};

	let groupedTransaction = $derived(
		transactions.reduce<Record<string, TransactionWithEntry[]>>((group, transaction) => {
			(group[new Date(transaction.datetime).toDateString()] ??= []).push(transaction);
			return group;
		}, {})
	);

	let accountMap = $derived(
		accounts.reduce<Record<number, AccountFields>>((map, account) => {
			map[account.account_id] = account;
			return map;
		}, {})
	);
</script>

<div class="flex flex-col items-center">
	<Card.Root class="mx-auto w-full max-w-3xl gap-2" size="sm">
		<Card.Header>
			<div class="flex justify-between gap-2">
				<h1 class="text-center font-bold">Transactions</h1>
				<Button variant="default" onclick={handleCreateTransaction}>Add Transaction</Button>
			</div>
		</Card.Header>
		<Card.Content>
			<div class="flex flex-col gap-2">
				{#each Object.entries(groupedTransaction) as [date, transactions] (date)}
					<Collapsible.Root class="rounded-md ">
						<Collapsible.Trigger>
							{#snippet child({ props })}
								<Button {...props} variant="ghost" class="group w-full">
									{date}
									<ChevronDownIcon class="ml-auto group-data-[state=open]:rotate-180" />
								</Button>
							{/snippet}
						</Collapsible.Trigger>
						<Collapsible.Content class="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
							{#each transactions as transaction (transaction.transaction_id)}
								<Card.Root
									class="w-full"
									size="sm"
									onclick={() => {
										handleUpdateTransaction(transaction);
									}}
								>
									<Card.Header>
										<div class="flex w-full items-start justify-between gap-2">
											<span>{transaction.description}</span>
											<span>{new Date(transaction.datetime).toLocaleTimeString()}</span>
										</div>
									</Card.Header>
									<Card.Content>
										{#each transaction.entries as entry (entry.account_id)}
											<div class="flex w-full items-start justify-between gap-2">
												<span>
													<span class={entry.is_debit ? "text-green-300" : "text-red-300"}>
														{entry.is_debit ? "DR" : "CR"}
													</span>
													{accountMap[entry.account_id].name}
												</span>
												<span>{entry.amount}</span>
											</div>
										{/each}
									</Card.Content>
								</Card.Root>
							{/each}
						</Collapsible.Content>
					</Collapsible.Root>
				{/each}
			</div>
		</Card.Content>
	</Card.Root>

	<TransactionCreateFormDialog
		bind:open={createTransactionDialogOpen}
		form={data.transactionCreateForm}
		{accounts}
	/>

	{#if selectedTransaction}
		<TransactionUpdateFormDialog
			bind:open={updateTransactionDialogOpen}
			form={data.transactionUpdateForm}
			transaction={selectedTransaction}
			{accounts}
		/>
	{/if}
</div>
