<script lang="ts" module>
	import {
		ArrowRightLeftIcon,
		HouseIcon,
		type LucideIcon,
		SettingsIcon,
		UserIcon,
		WalletIcon,
	} from "@lucide/svelte";

	export interface NavItem {
		title: string;
		icon: LucideIcon;
		href: "" | "accounts" | "transactions";
	}

	const navItems: NavItem[] = [
		{ title: "Home", icon: HouseIcon, href: "" },
		{ title: "Accounts", icon: WalletIcon, href: "accounts" },
		{ title: "Transactions", icon: ArrowRightLeftIcon, href: "transactions" },
		{ title: "Profile", icon: UserIcon, href: "" },
		{ title: "Settings", icon: SettingsIcon, href: "" },
	];
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";

	import * as Sidebar from "#lib/components/ui/sidebar/index.js";

	import NavMain from "./nav-main.svelte";
	import NavUser from "./nav-user.svelte";
	import WorkspaceSwitcher from "./workspace-switcher.svelte";

	let {
		ref = $bindable(null),
		collapsible = "icon",
		workspaces,
		currentWorkspace,
		workspaceCreatePageProps,
		...restProps
	}: ComponentProps<typeof Sidebar.Root> & ComponentProps<typeof WorkspaceSwitcher> = $props();
</script>

<Sidebar.Root bind:ref {collapsible} {...restProps}>
	<Sidebar.Header>
		<WorkspaceSwitcher {workspaces} {currentWorkspace} {workspaceCreatePageProps} />
	</Sidebar.Header>
	<Sidebar.Content>
		<NavMain items={navItems} />
	</Sidebar.Content>
	<Sidebar.Footer>
		<NavUser user={{ name: "User", email: "user@mail.com" }} />
	</Sidebar.Footer>
	<Sidebar.Rail />
</Sidebar.Root>
