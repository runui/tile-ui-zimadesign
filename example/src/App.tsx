import { useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	Alert,
	AlertDescription,
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
	AlertTitle,
	Avatar,
	AvatarFallback,
	Badge,
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
	Button,
	ButtonGroup,
	Calendar,
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
	ChartContainer,
	Checkbox,
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	Combobox,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
	Input,
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputOTP,
	InputOTPGroup,
	InputOTPSlot,
	Kbd,
	Label,
	Liveline,
	NativeSelect,
	NativeSelectOption,
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationLink,
	Popover,
	PopoverContent,
	PopoverTrigger,
	Progress,
	RadioGroup,
	RadioGroupItem,
	ScrollArea,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Separator,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
	Skeleton,
	Slider,
	SliderRange,
	SliderThumb,
	SliderTrack,
	Spinner,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Textarea,
	Toaster,
	Toggle,
	ToggleGroup,
	ToggleGroupItem,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	toast,
} from '@tile-ui/react';
import type { IconCategory } from '@tile-ui/theme-zimadesign-icons';
import {
	AppStoreIcon,
	BackupIcon,
	CpuIcon,
	FilesIcon,
	HardDriveIcon,
	MoonIcon,
	PlusIcon,
	RefreshIcon,
	SearchIcon,
	SettingsIcon,
	SunIcon,
	UploadIcon,
	VirtualMachineIcon,
	ZimaIcon,
	ZimaMarkIcon,
	iconCatalog,
	type IconName,
} from '@tile-ui/theme-zimadesign-icons/react';

const REPO_URL = 'https://github.com/runui/tile-ui-zimadesign';

const NAV_SECTIONS = [
	{ id: 'basics', label: 'Basics & Actions', icon: 'app-store' as IconName },
	{ id: 'forms', label: 'Settings & Forms', icon: 'settings' as IconName },
	{ id: 'telemetry', label: 'Insights & Data', icon: 'insights' as IconName },
	{ id: 'overlays', label: 'Overlays & Feedback', icon: 'peer-drop' as IconName },
	{ id: 'fonts', label: 'Offline Fonts', icon: 'terminal' as IconName },
	{ id: 'icons', label: 'Icon Explorer (72)', icon: 'zima-mark' as IconName },
	{ id: 'setup', label: 'Quick Start', icon: 'files' as IconName },
];

const SERVICES = [
	{ name: 'zimaos-gateway', role: 'Reverse proxy & auth', status: 'Running', throughput: '221.5 KB/s' },
	{ name: 'zimaos-local-storage', role: 'RAID & volume manager', status: 'Running', throughput: '9.1 MB/s' },
	{ name: 'zimaos-insights', role: 'eBPF & telemetry monitor', status: 'Running', throughput: '686 KB/s' },
	{ name: 'zimaos-app-management', role: 'Docker compose runtime', status: 'Running', throughput: '1.4 MB/s' },
	{ name: 'zimaos-peer-drop', role: 'LAN peer transfer relay', status: 'Running', throughput: '3.2 MB/s' },
	{ name: 'zimaos-files', role: 'SMB & WebDAV indexer', status: 'Running', throughput: '412 KB/s' },
	{ name: 'zimaos-photos', role: 'Media thumbnail worker', status: 'Running', throughput: '128 KB/s' },
	{ name: 'zimaos-virt-manager', role: 'KVM / QEMU hypervisor', status: 'Standby', throughput: '0 KB/s' },
];

const CHART_CONFIG = {
	cpu: { label: 'CPU %', color: 'var(--chart-1)' },
	memory: { label: 'Memory %', color: 'var(--chart-2)' },
	disk: { label: 'Disk I/O', color: 'var(--chart-3)' },
};

const CHART_DATA = [
	{ time: '12:00', cpu: 34, memory: 61, disk: 18 },
	{ time: '12:10', cpu: 46, memory: 64, disk: 26 },
	{ time: '12:20', cpu: 39, memory: 63, disk: 21 },
	{ time: '12:30', cpu: 52, memory: 67, disk: 34 },
	{ time: '12:40', cpu: 43, memory: 66, disk: 24 },
	{ time: '12:50', cpu: 48, memory: 68, disk: 29 },
];

const CHART_SERIES = [{ key: 'cpu' }, { key: 'memory' }, { key: 'disk' }];

const BASE_TIME = Math.floor(Date.now() / 1000) - 60;
const LIVELINE_POINTS = Array.from({ length: 61 }, (_, i) => ({
	time: BASE_TIME + i,
	value: Number((42 + Math.sin(i / 5) * 9 + Math.cos(i / 11) * 4).toFixed(1)),
}));

const OTP_SLOTS = [0, 1, 2, 3, 4, 5];
const SNAPSHOT_IDS = [2048, 2047, 2046, 2045, 2044, 2043];

function GitHubIcon() {
	return (
		<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
			<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
		</svg>
	);
}

function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
	return (
		<Card className="demo-card">
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				{description ? <CardDescription>{description}</CardDescription> : null}
			</CardHeader>
			<CardContent className="demo-content stack">{children}</CardContent>
		</Card>
	);
}

function HeroSection({ dark, onToggleDarkMode }: { dark: boolean; onToggleDarkMode: (checked: boolean) => void }) {
	return (
		<section className="hero">
			<div className="row">
				<span className="status-dot" />
				<span className="hero-eyebrow">ZimaOS 2.0 / Zima Design System 3.0</span>
				<Badge variant="outline">@tile-ui/theme-zimadesign</Badge>
			</div>
			<h1>
				Calm precision.
				<br />
				<span>Built for Tile UI.</span>
			</h1>
			<p className="hero-description">
				An independent open-source theme, offline variable font suite, and 72-icon geometric kit calibrated to the ZimaOS 2.0 design system. Pure CSS custom properties —
				zero theme runtime, full Light &amp; Dark parity.
			</p>
			<div className="wrap">
				<Button onClick={() => document.getElementById('basics')?.scrollIntoView({ behavior: 'smooth' })}>
					<AppStoreIcon size={16} />
					Explore components
				</Button>
				<Button variant="secondary" onClick={() => document.getElementById('icons')?.scrollIntoView({ behavior: 'smooth' })}>
					<ZimaMarkIcon size={16} />
					Browse 72 icons
				</Button>
				<Button variant="outline" onClick={() => onToggleDarkMode(!dark)}>
					{dark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
					Switch to {dark ? 'Light' : 'Dark'}
				</Button>
			</div>
			<div className="hero-metrics">
				<div className="metric-chip">
					<span>CPU Usage</span>
					<strong>43.5%</strong>
				</div>
				<div className="metric-chip">
					<span>Memory</span>
					<strong>67.1%</strong>
				</div>
				<div className="metric-chip">
					<span>Storage Pool</span>
					<strong>1.4 TB Free</strong>
				</div>
				<div className="metric-chip">
					<span>Component Coverage</span>
					<strong>62 / 62</strong>
				</div>
			</div>
		</section>
	);
}

function BasicsSection({ poolUsage, onPoolUsageChange }: { poolUsage: number; onPoolUsageChange: Dispatch<SetStateAction<number>> }) {
	const [autoBackup, setAutoBackup] = useState<boolean>(true);

	return (
		<section id="basics" className="section">
			<div className="section-heading">
				<span className="section-number">01</span>
				<div>
					<h2>Basics &amp; Actions</h2>
					<p>Signature 9999px capsule buttons, Figma 24 / 32 / 36 / 40px heights, badges, tabs, and disclosure controls.</p>
				</div>
			</div>
			<div className="grid">
				<Panel title="Buttons & Sizes" description="Flat vivid Zima Blue primary, translucent neutral secondary, crisp hairline outline.">
					<div className="wrap" data-test="button-variants">
						<Button onClick={() => toast.info('Primary action clicked')}>
							<PlusIcon size={16} />
							Create
						</Button>
						<Button variant="secondary" onClick={() => toast('Upload queued')}>
							<UploadIcon size={16} />
							Upload
						</Button>
						<Button variant="outline" onClick={() => toast('Refreshing volumes')}>
							<RefreshIcon size={16} />
							Refresh
						</Button>
						<Button variant="ghost">Ghost</Button>
						<Button variant="destructive" onClick={() => toast.error('Destructive action triggered')}>
							Delete
						</Button>
						<Button variant="link">Documentation</Button>
					</div>
					<Separator />
					<div className="wrap" data-test="button-sizes">
						<Button size="xs">XS 24</Button>
						<Button size="sm">SM 32</Button>
						<Button size="default">Default 36</Button>
						<Button size="lg">Large 40</Button>
						<Button size="icon" aria-label="Open settings">
							<SettingsIcon size={16} />
						</Button>
						<Button disabled>Disabled</Button>
					</div>
					<ButtonGroup>
						<Button variant="outline" onClick={() => toast('Draft saved')}>
							Save Draft
						</Button>
						<Button onClick={() => toast.success('Configuration applied')}>Apply Changes</Button>
					</ButtonGroup>
				</Panel>

				<Panel title="Identity, Badges & View Controls" description="Pill badges, keyboard hints, toggles, and breadcrumbs.">
					<div className="wrap">
						<Badge>Running</Badge>
						<Badge variant="secondary">4 items</Badge>
						<Badge variant="outline">RAID-5</Badge>
						<Badge variant="destructive">Degraded</Badge>
					</div>
					<div className="row spread">
						<div className="row">
							<Avatar>
								<AvatarFallback>ZM</AvatarFallback>
							</Avatar>
							<div>
								<strong>ZimaCube Owner</strong>
								<p className="muted">casaos@zima-cube.local</p>
							</div>
						</div>
						<Kbd>⌘ K</Kbd>
					</div>
					<div className="wrap">
						<Toggle variant="outline" aria-label="Pin widget">
							Pin
						</Toggle>
						<ToggleGroup type="single" defaultValue="grid">
							<ToggleGroupItem variant="outline" value="grid">
								Grid
							</ToggleGroupItem>
							<ToggleGroupItem variant="outline" value="list">
								List
							</ToggleGroupItem>
						</ToggleGroup>
					</div>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink href="#basics">Home</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbLink href="#basics">Main-Storage</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbPage>Media</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>
				</Panel>

				<Card className="demo-card">
					<CardHeader>
						<CardTitle>Storage Pool Health</CardTitle>
						<CardDescription>16px rounded surface with ultra-fine hairline border and live controls.</CardDescription>
					</CardHeader>
					<CardContent className="demo-content stack">
						<div className="setting-row">
							<div>
								<strong>Automatic Backup</strong>
								<p className="muted">{autoBackup ? 'Snapshots run daily at 02:00.' : 'Scheduled backups are paused.'}</p>
							</div>
							<Switch aria-label="Automatic backup" checked={autoBackup} onCheckedChange={setAutoBackup} />
						</div>
						<div className="stack">
							<div className="row spread">
								<span className="muted">Main-Storage Capacity</span>
								<strong className="mono-num">{poolUsage}%</strong>
							</div>
							<Progress value={poolUsage} aria-label="Storage pool usage" />
						</div>
					</CardContent>
					<CardFooter>
						<Button
							onClick={() => {
								onPoolUsageChange((prev) => (prev >= 95 ? 45 : prev + 10));
								toast.success('Storage pool scanned');
							}}>
							<HardDriveIcon size={16} />
							Scan Pool
						</Button>
					</CardFooter>
				</Card>

				<Panel title="Segmented Tabs & Disclosure" description="Floating capsule indicator matching ZimaOS Insights & Settings.">
					<Tabs defaultValue="overview">
						<TabsList>
							<TabsTrigger value="overview">Overview</TabsTrigger>
							<TabsTrigger value="monitor">Live Monitor</TabsTrigger>
							<TabsTrigger value="storage">Storage</TabsTrigger>
						</TabsList>
						<TabsContent value="overview">
							<p className="muted">All 4 storage bays healthy. Average temperature 38 °C.</p>
						</TabsContent>
						<TabsContent value="monitor">
							<p className="muted">eBPF network monitor active across eth1 (2.5 Gbps).</p>
						</TabsContent>
						<TabsContent value="storage">
							<p className="muted">Main-Storage RAID-5: 2.6 TB used · 1.4 TB available.</p>
						</TabsContent>
					</Tabs>
					<Accordion type="single" collapsible defaultValue="q1">
						<AccordionItem value="q1">
							<AccordionTrigger>Does this theme require a JS Provider?</AccordionTrigger>
							<AccordionContent>No. Import the CSS once and toggle data-theme or .dark on html.</AccordionContent>
						</AccordionItem>
						<AccordionItem value="q2">
							<AccordionTrigger>Are the bundled fonts safe for offline LAN devices?</AccordionTrigger>
							<AccordionContent>Yes. Inter, Space Grotesk, and JetBrains Mono ship as local .woff2 binaries under SIL OFL 1.1.</AccordionContent>
						</AccordionItem>
					</Accordion>
					<Collapsible>
						<CollapsibleTrigger className="demo-trigger">Toggle technical notes</CollapsibleTrigger>
						<CollapsibleContent>
							<p className="muted" style={{ marginTop: '0.5rem' }}>
								Zero selector specificity leaks — every component override targets @tile-ui/styles CSS custom properties.
							</p>
						</CollapsibleContent>
					</Collapsible>
				</Panel>
			</div>
		</section>
	);
}

function FormsSection({
	hostname,
	onHostnameChange,
	poolUsage,
	onPoolUsageChange,
}: {
	hostname: string;
	onHostnameChange: (value: string) => void;
	poolUsage: number;
	onPoolUsageChange: (value: number) => void;
}) {
	const [backgroundBlur, setBackgroundBlur] = useState<boolean>(true);

	return (
		<section id="forms" className="section">
			<div className="section-heading">
				<span className="section-number">02</span>
				<div>
					<h2>Settings &amp; Forms</h2>
					<p>10px rounded controls with crisp Zima Blue focus halos, aligned to Figma Settings rows.</p>
				</div>
			</div>
			<div className="grid">
				<Panel title="Device Settings" description="Live form preserving focus and value across theme switches.">
					<form
						className="stack"
						onSubmit={(event) => {
							event.preventDefault();
							toast.success(`Saved hostname ${hostname}`);
						}}>
						<Input
							label="Device Hostname"
							value={hostname}
							onChange={(event) => onHostnameChange(event.target.value)}
							helperText={`Accessible at http://${hostname || 'zima-cube.local'}`}
							required
						/>
						<Input label="Recovery Email" type="email" defaultValue="invalid-address" error="Enter a valid recovery email address." />
						<Input label="Hardware Serial" defaultValue="ZM-CUBE-2026-0042" disabled />
						<Textarea label="System Notes" placeholder="Describe rack location, UPS policy, or RAID schedule..." />
						<div className="row">
							<Button type="submit">Save Settings</Button>
							<Button type="button" variant="secondary" onClick={() => onHostnameChange('zima-cube.local')}>
								Reset
							</Button>
						</div>
					</form>
				</Panel>

				<Panel title="Selection & Preferences" description="Select, NativeSelect, Combobox, RadioGroup, Checkbox, and grouped switches.">
					<div className="control-field">
						<Label>Time Zone</Label>
						<Select defaultValue="shanghai">
							<SelectTrigger aria-label="Time zone">
								<SelectValue placeholder="Choose a time zone" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="shanghai">(GMT+8) Asia / Shanghai</SelectItem>
								<SelectItem value="utc">(GMT+0) UTC</SelectItem>
								<SelectItem value="newyork">(GMT-5) America / New York</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="control-field">
						<Label htmlFor="time-format-select">Time Format</Label>
						<NativeSelect id="time-format-select" aria-label="Time format" defaultValue="24h">
							<NativeSelectOption value="24h">24-hour format</NativeSelectOption>
							<NativeSelectOption value="12h">12-hour format</NativeSelectOption>
						</NativeSelect>
					</div>
					<div className="control-field">
						<Label>Target Framework</Label>
						<Combobox
							items={[
								{ value: 'react', label: 'React (@tile-ui/react)' },
								{ value: 'vue', label: 'Vue 3 (@tile-ui/vue)' },
								{ value: 'solid', label: 'SolidJS (@tile-ui/solid)' },
							]}
							placeholder="Search Tile UI frameworks"
						/>
					</div>
					<RadioGroup defaultValue="auto" orientation="horizontal">
						<RadioGroupItem value="auto">Automatic</RadioGroupItem>
						<RadioGroupItem value="manual">Manual</RadioGroupItem>
					</RadioGroup>
					<div className="row">
						<Checkbox id="alerts-check" defaultChecked />
						<Label htmlFor="alerts-check">Enable SMART drive notifications</Label>
					</div>
					<div className="setting-row">
						<span>Background Blur Preference</span>
						<Switch aria-label="Background blur preference" checked={backgroundBlur} onCheckedChange={setBackgroundBlur} />
					</div>
				</Panel>

				<Panel title="Input Groups, OTP & Quota Slider" description="Compact sizes, URL prefixes, two-factor codes, and range control.">
					<InputGroup>
						<InputGroupAddon>smb://</InputGroupAddon>
						<InputGroupInput aria-label="SMB share path" placeholder="10.0.0.63/Main-Storage" />
					</InputGroup>
					<Input label="Compact Input (sm = 32px)" controlSize="sm" placeholder="Filter volumes..." />
					<div className="control-field">
						<Label>Two-Factor Verification Code</Label>
						<InputOTP maxLength={6} aria-label="Six-digit verification code">
							<InputOTPGroup>
								{OTP_SLOTS.map((slot) => (
									<InputOTPSlot key={slot} index={slot} />
								))}
							</InputOTPGroup>
						</InputOTP>
					</div>
					<div className="control-field">
						<Label>Storage Quota Limit: {poolUsage}%</Label>
						<Slider value={poolUsage} onValueChange={onPoolUsageChange} max={100} step={1}>
							<SliderTrack>
								<SliderRange />
							</SliderTrack>
							<SliderThumb aria-label="Storage quota limit" />
						</Slider>
					</div>
				</Panel>

				<Panel title="Backup Schedule Calendar" description="Pill day selection with tabular numerals.">
					<div className="calendar-demo">
						<Calendar
							mode="single"
							onSelect={(value) => {
								if (value instanceof Date) toast.info(`Scheduled check on ${value.toLocaleDateString('en-US')}`);
							}}
						/>
					</div>
				</Panel>
			</div>
		</section>
	);
}

function TelemetrySection() {
	const [page, setPage] = useState<number>(1);

	return (
		<section id="telemetry" className="section">
			<div className="section-heading">
				<span className="section-number">03</span>
				<div>
					<h2>Insights &amp; Data Display</h2>
					<p>Multi-series charts, auto-themed Liveline telemetry canvas, system service table, and empty/loading states.</p>
				</div>
			</div>
			<div className="grid">
				<Panel title="CPU, Memory & Disk Trend" description="5-color ZimaDesign telemetry palette reacting dynamically to mode changes.">
					<ChartContainer
						title="System telemetry trend"
						aria-label="System telemetry chart"
						config={CHART_CONFIG}
						data={CHART_DATA}
						series={CHART_SERIES}
						xKey="time"
						type="line"
						showLegend
						initialDimension={{ width: 520, height: 220 }}
					/>
				</Panel>

				<Panel title="Real-Time Liveline Canvas" description="Omits explicit theme prop — automatically inherits --tile-color-mode.">
					<div style={{ width: '100%', height: 220 }} data-test="liveline-host">
						<Liveline
							data={LIVELINE_POINTS}
							value={LIVELINE_POINTS[LIVELINE_POINTS.length - 1].value}
							window={60}
							grid
							badge
							pulse={false}
							momentum={false}
							paused
							style={{ width: '100%', height: 220 }}
							aria-label="Live CPU utilization canvas"
						/>
					</div>
				</Panel>

				<Panel title="System Services" description={`Page ${page} of 2 · Clean table with recessed header`}>
					<div className="table-scroll">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Service</TableHead>
									<TableHead>State</TableHead>
									<TableHead>Throughput</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{SERVICES.slice((page - 1) * 4, page * 4).map((svc) => (
									<TableRow key={svc.name}>
										<TableCell>
											<strong>{svc.name}</strong>
											<p className="muted">{svc.role}</p>
										</TableCell>
										<TableCell>
											<Badge variant={svc.status === 'Running' ? 'secondary' : 'outline'}>{svc.status}</Badge>
										</TableCell>
										<TableCell className="mono-num">{svc.throughput}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
					<Pagination>
						<PaginationContent>
							{[1, 2].map((n) => (
								<PaginationItem key={n}>
									<PaginationLink
										href="#telemetry"
										isActive={page === n}
										onClick={(event) => {
											event.preventDefault();
											setPage(n);
										}}>
										{n}
									</PaginationLink>
								</PaginationItem>
							))}
						</PaginationContent>
					</Pagination>
				</Panel>

				<Panel title="Empty, Loading & Scroll States" description="ZVM-style centered empty card, skeleton rows, and activity log.">
					<div className="row">
						<Spinner aria-label="Indexing volumes" />
						<span className="muted">Syncing RAID telemetry...</span>
					</div>
					<div className="stack">
						<Skeleton style={{ height: '14px', width: '68%' }} />
						<Skeleton style={{ height: '14px', width: '92%' }} />
					</div>
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<VirtualMachineIcon size={22} />
							</EmptyMedia>
							<EmptyTitle>Your first virtual machine starts here</EmptyTitle>
							<EmptyDescription>Choose an OS image and allocate CPU and storage resources.</EmptyDescription>
						</EmptyHeader>
						<Button onClick={() => toast.info('Demo: Create VM dialog')}>
							<PlusIcon size={16} />
							Create virtual machine
						</Button>
					</Empty>
					<ScrollArea style={{ height: '128px' }}>
						{SNAPSHOT_IDS.map((id) => (
							<div key={id} className="activity">
								<span className="muted">Snapshot #{id} verified</span>
								<Badge variant="outline">OK</Badge>
							</div>
						))}
					</ScrollArea>
				</Panel>
			</div>
		</section>
	);
}

function OverlaysSection({ hostname, onHostnameChange, poolUsage }: { hostname: string; onHostnameChange: (value: string) => void; poolUsage: number }) {
	return (
		<section id="overlays" className="section">
			<div className="section-heading">
				<span className="section-number">04</span>
				<div>
					<h2>Overlays &amp; Feedback</h2>
					<p>20px rounded modal windows, circular close triggers, inverted tooltips, tinted alerts, and status toasts.</p>
				</div>
			</div>
			<div className="grid">
				<Panel title="Dialogs, Sheets & Alerts">
					<div className="wrap">
						<Dialog>
							<DialogTrigger className="demo-trigger" data-test="dialog-trigger">
								Open Dialog
							</DialogTrigger>
							<DialogContent data-test="dialog-content">
								<DialogHeader>
									<DialogTitle>Welcome to PeerDrop</DialogTitle>
									<DialogDescription>Portaled dialogs automatically inherit the document Light or Dark mode.</DialogDescription>
								</DialogHeader>
								<Input label="Device alias" value={hostname} onChange={(event) => onHostnameChange(event.target.value)} />
								<DialogFooter>
									<DialogClose className="demo-trigger">Got it</DialogClose>
								</DialogFooter>
							</DialogContent>
						</Dialog>

						<Sheet>
							<SheetTrigger className="demo-trigger">Open Sheet</SheetTrigger>
							<SheetContent side="right">
								<SheetHeader>
									<SheetTitle>Drive Bay Details</SheetTitle>
									<SheetDescription>Inspect NVMe health, temperature, and RAID status.</SheetDescription>
								</SheetHeader>
								<div className="stack" style={{ padding: '0 1.5rem 1.5rem' }}>
									<Badge>Healthy</Badge>
									<p className="muted">Host: {hostname}</p>
									<Progress value={poolUsage} aria-label="Bay usage" />
								</div>
							</SheetContent>
						</Sheet>

						<AlertDialog>
							<AlertDialogTrigger className="demo-trigger">Delete Pool</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogTitle>Delete storage pool?</AlertDialogTitle>
								<AlertDialogDescription>Local demo only — no real drives or snapshots are modified.</AlertDialogDescription>
								<AlertDialogFooter>
									<AlertDialogCancel>Cancel</AlertDialogCancel>
									<AlertDialogAction onClick={() => toast.success('Demo action confirmed')}>Confirm</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					</div>
					<Alert>
						<AlertTitle>All systems operational</AlertTitle>
						<AlertDescription>ZimaOS 2.0 services, RAID pools, and LAN gateway are healthy.</AlertDescription>
					</Alert>
					<Alert variant="destructive">
						<AlertTitle>High storage utilization</AlertTitle>
						<AlertDescription>Volume /DATA reached 81.4% capacity. Consider expanding the storage pool.</AlertDescription>
					</Alert>
				</Panel>

				<Panel title="Tooltips, Popovers, Menus & Toasts">
					<div className="wrap">
						<Tooltip>
							<TooltipTrigger className="demo-trigger">Hover Tooltip</TooltipTrigger>
							<TooltipContent>Inverted high-contrast ZimaDesign tooltip</TooltipContent>
						</Tooltip>

						<Popover>
							<PopoverTrigger className="demo-trigger">System Info</PopoverTrigger>
							<PopoverContent>
								<div className="stack">
									<strong>ZimaOS 2.0 · Abisko</strong>
									<p className="muted">Uptime 19h 26m · 4 vCPU · 8 GB RAM</p>
									<Badge variant="secondary">LAN Connected</Badge>
								</div>
							</PopoverContent>
						</Popover>

						<DropdownMenu>
							<DropdownMenuTrigger className="demo-trigger">Quick Actions</DropdownMenuTrigger>
							<DropdownMenuContent>
								<DropdownMenuItem onSelect={() => toast.info('Restart scheduled')}>Restart device</DropdownMenuItem>
								<DropdownMenuItem onSelect={() => toast('Opening system logs')}>Inspect logs</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem variant="destructive" onSelect={() => toast.error('Demo: service stopped')}>
									Stop container
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
					<Separator />
					<div className="wrap">
						<Button variant="outline" size="sm" onClick={() => toast.success('Backup synced', { description: '14.2 GB transferred to NAS-Vault' })}>
							<BackupIcon size={15} />
							Success Toast
						</Button>
						<Button variant="outline" size="sm" onClick={() => toast.info('Update available', { description: 'ZimaOS 2.0.1 is ready' })}>
							Info Toast
						</Button>
						<Button variant="outline" size="sm" onClick={() => toast.warning('High CPU load', { description: 'CPU usage exceeded 85%' })}>
							<CpuIcon size={15} />
							Warning Toast
						</Button>
						<Button variant="outline" size="sm" onClick={() => toast.error('Mount failed', { description: 'Check SMB credentials and retry' })}>
							Error Toast
						</Button>
					</div>
				</Panel>
			</div>
		</section>
	);
}

function FontsSection() {
	return (
		<section id="fonts" className="section">
			<div className="section-heading">
				<span className="section-number">05</span>
				<div>
					<h2>Offline Variable Fonts</h2>
					<p>Self-hosted SIL OFL 1.1 .woff2 binaries in @tile-ui/theme-zimadesign-fonts — zero CDN requests.</p>
				</div>
			</div>
			<div className="font-specimen-grid">
				<Panel title="Space Grotesk Variable" description="--font-display · 300–700">
					<p className="font-sample-display">ZimaOS 2.0 Abisko</p>
					<p className="muted">Geometric display voice for hero headings and system numerals (open-source companion for commercial Britti Sans).</p>
				</Panel>
				<Panel title="Inter Variable" description="--font-sans / --tile-font-sans · 100–900">
					<p className="font-sample-sans">Base-strong 14px / Label 12px</p>
					<p className="muted">Clean humanist sans tuned for crisp 12–14px UI density across forms, settings rows, and navigation rails.</p>
				</Panel>
				<Panel title="JetBrains Mono Variable" description="--font-mono / --tile-font-mono · 100–800">
					<p className="font-sample-mono">43.5% · 221.5 KB/s · 1.4 TB</p>
					<p className="muted">Tabular numerals for live telemetry, Liveline indicators, storage capacity, and terminal logs.</p>
				</Panel>
			</div>
		</section>
	);
}

function IconExplorerSection() {
	const [iconQuery, setIconQuery] = useState<string>('');
	const [iconCategory, setIconCategory] = useState<'all' | IconCategory>('all');
	const [iconStroke, setIconStroke] = useState<number>(1.75);

	const filteredIcons = useMemo(() => {
		const q = iconQuery.trim().toLowerCase();
		return iconCatalog.filter((icon) => {
			if (iconCategory !== 'all' && icon.category !== iconCategory) return false;
			if (!q) return true;
			return icon.name.includes(q) || icon.pascalName.toLowerCase().includes(q) || icon.tags.some((t) => t.includes(q));
		});
	}, [iconCategory, iconQuery]);

	async function copyIconSnippet(pascalName: string) {
		const snippet = `<${pascalName} size={20} strokeWidth={${iconStroke}} />`;
		try {
			await navigator.clipboard?.writeText(snippet);
		} catch {
			// Clipboard API may be unavailable in non-HTTPS contexts.
		}
		toast.success(`Copied ${pascalName}`, { description: snippet });
	}

	return (
		<section id="icons" className="section">
			<div className="section-heading">
				<span className="section-number">06</span>
				<div>
					<h2>ZimaDesign Icon Explorer</h2>
					<p>72 clean-room MIT geometric icons (24×24 grid, 1.75px rounded stroke) for React, Vue, Solid, and SVG Sprite. Click any icon to copy JSX.</p>
				</div>
			</div>
			<Card className="demo-card">
				<CardContent className="demo-content stack">
					<div className="icon-toolbar">
						<div style={{ minWidth: '240px', flex: '1 1 240px', maxWidth: '360px' }}>
							<InputGroup>
								<InputGroupAddon>
									<SearchIcon size={15} />
								</InputGroupAddon>
								<InputGroupInput
									aria-label="Search icons"
									placeholder="Search 72 icons (e.g. nas, cpu, raid, sun)..."
									value={iconQuery}
									onChange={(event) => setIconQuery(event.target.value)}
								/>
							</InputGroup>
						</div>
						<div className="wrap">
							{(['all', 'ui', 'system'] as const).map((cat) => (
								<Button key={cat} size="sm" variant={iconCategory === cat ? 'default' : 'secondary'} onClick={() => setIconCategory(cat)}>
									{cat === 'all' ? `All (${iconCatalog.length})` : cat === 'ui' ? 'UI (42)' : 'System & Hardware (30)'}
								</Button>
							))}
						</div>
						<div className="row" style={{ minWidth: '170px' }}>
							<span className="muted mono-num">Stroke {iconStroke.toFixed(2)}</span>
							<div style={{ width: '96px' }}>
								<Slider value={iconStroke} onValueChange={setIconStroke} min={1.25} max={2.25} step={0.25}>
									<SliderTrack>
										<SliderRange />
									</SliderTrack>
									<SliderThumb aria-label="Icon stroke width" />
								</Slider>
							</div>
						</div>
					</div>
					<div className="icon-grid" data-test="icon-grid">
						{filteredIcons.map((icon) => (
							<button key={icon.name} type="button" className="icon-tile" onClick={() => copyIconSnippet(icon.pascalName)}>
								<ZimaIcon name={icon.name} size={22} strokeWidth={iconStroke} />
								<span>{icon.name}</span>
							</button>
						))}
					</div>
					{filteredIcons.length === 0 ? <p className="muted">No icons match &ldquo;{iconQuery}&rdquo;.</p> : null}
				</CardContent>
			</Card>
		</section>
	);
}

function QuickStartSection() {
	return (
		<section id="setup" className="section">
			<div className="section-heading">
				<span className="section-number">07</span>
				<div>
					<h2>Quick Start &amp; Offline Figma Kit</h2>
					<p>Drop into any React, Vue, or Solid Tile UI project — or open the offline Figma kit in docs/figma/.</p>
				</div>
			</div>
			<div className="grid">
				<Panel title="Package Install" description="Install the pure theme alone or combine with offline fonts and icons.">
					<pre className="code-block">
						<code>{`pnpm add @tile-ui/theme-zimadesign \\
  @tile-ui/theme-zimadesign-fonts \\
  @tile-ui/theme-zimadesign-icons \\
  @tile-ui/styles`}</code>
					</pre>
				</Panel>
				<Panel title="Root Entry Imports" description="Two CSS imports replace Tile UI's default palette with zero JS runtime.">
					<pre className="code-block">
						<code>{`import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/theme-zimadesign-fonts/fonts.css';
import '@tile-ui/styles/reset.css';`}</code>
					</pre>
				</Panel>
			</div>
		</section>
	);
}

export default function App() {
	const [dark, setDark] = useState<boolean>(() => document.documentElement.dataset.theme === 'dark' || document.documentElement.classList.contains('dark'));
	const [activeNav, setActiveNav] = useState<string>('basics');
	const [hostname, setHostname] = useState<string>('zima-cube.local');
	const [poolUsage, setPoolUsage] = useState<number>(65);

	useEffect(() => {
		const sections = NAV_SECTIONS.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => el !== null);
		if (sections.length === 0) return;

		function updateActiveSection() {
			if (window.scrollY < 160) {
				setActiveNav(sections[0].id);
				return;
			}
			const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
			if (nearBottom) {
				setActiveNav(sections[sections.length - 1].id);
				return;
			}
			let current = sections[0].id;
			for (const section of sections) {
				if (section.getBoundingClientRect().top <= 140) {
					current = section.id;
				}
			}
			setActiveNav(current);
		}

		updateActiveSection();
		window.addEventListener('scroll', updateActiveSection, { passive: true });
		return () => window.removeEventListener('scroll', updateActiveSection);
	}, []);

	function toggleDarkMode(checked: boolean) {
		setDark(checked);
		document.documentElement.classList.remove('light', 'dark');
		document.documentElement.dataset.theme = checked ? 'dark' : 'light';
		try {
			localStorage.setItem('zimadesign-example-mode', checked ? 'dark' : 'light');
		} catch {
			// Ignore storage failures in private browsing modes.
		}
	}

	return (
		<>
			<a className="skip-link" href="#main">
				Skip to components
			</a>
			<header className="site-header">
				<a className="brand" href="#main">
					<span className="brand-mark" aria-hidden="true">
						<ZimaMarkIcon size={18} />
					</span>
					<span>
						ZimaDesign 2.0<span className="brand-sub"> / Tile UI</span>
					</span>
				</a>
				<div className="header-actions">
					<a className="header-link" href={REPO_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository">
						<GitHubIcon />
						<span className="header-link-label">GitHub</span>
					</a>
					<div className="mode-pill">
						{dark ? <MoonIcon size={16} /> : <SunIcon size={16} />}
						<span className="mode-label">{dark ? 'Dark' : 'Light'}</span>
						<Switch aria-label="Toggle dark mode" checked={dark} onCheckedChange={toggleDarkMode} />
					</div>
				</div>
			</header>

			<div className="page-layout">
				<aside className="sidebar" aria-label="Playground sections">
					<p className="sidebar-label">ZimaDesign 2.0</p>
					<nav>
						{NAV_SECTIONS.map((item) => (
							<a key={item.id} href={`#${item.id}`} data-active={activeNav === item.id} onClick={() => setActiveNav(item.id)}>
								<ZimaIcon name={item.icon} size={16} />
								<span>{item.label}</span>
							</a>
						))}
					</nav>
					<div className="sidebar-note">
						<Badge variant="secondary">3 Modular Packages</Badge>
						<p>Pure CSS theme, offline SIL OFL variable fonts, and 72 MIT icons.</p>
					</div>
				</aside>

				<main id="main">
					<HeroSection dark={dark} onToggleDarkMode={toggleDarkMode} />
					<BasicsSection poolUsage={poolUsage} onPoolUsageChange={setPoolUsage} />
					<FormsSection hostname={hostname} onHostnameChange={setHostname} poolUsage={poolUsage} onPoolUsageChange={setPoolUsage} />
					<TelemetrySection />
					<OverlaysSection hostname={hostname} onHostnameChange={setHostname} poolUsage={poolUsage} />
					<FontsSection />
					<IconExplorerSection />
					<QuickStartSection />

					<footer className="site-footer">
						<span className="row">
							<FilesIcon size={14} />
							@tile-ui/theme-zimadesign · MIT License
						</span>
						<span>Design Spec &amp; Offline Figma Kit included in docs/</span>
						<div className="row">
							<a href={REPO_URL} target="_blank" rel="noopener noreferrer">
								GitHub
							</a>
							<span aria-hidden="true">·</span>
							<a href="#main">Back to top</a>
						</div>
					</footer>
				</main>
			</div>
			<Toaster position="bottom-right" />
		</>
	);
}
