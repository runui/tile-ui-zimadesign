import { defineComponent, h } from 'vue';
import { iconsByName } from '../index.js';

function createVueIcon(name, displayName, nodes) {
	return defineComponent({
		name: displayName,
		props: {
			size: { type: [Number, String], default: 20 },
			strokeWidth: { type: [Number, String], default: 1.75 },
			color: { type: String, default: 'currentColor' },
			title: { type: String, default: undefined },
		},
		setup(props, { attrs }) {
			return () => {
				const children = [];
				if (props.title) children.push(h('title', props.title));
				for (const [tag, nodeAttrs] of nodes) {
					children.push(h(tag, nodeAttrs));
				}
				return h(
					'svg',
					{
						xmlns: 'http://www.w3.org/2000/svg',
						width: props.size,
						height: props.size,
						viewBox: '0 0 24 24',
						fill: 'none',
						stroke: props.color,
						'stroke-width': props.strokeWidth,
						'stroke-linecap': 'round',
						'stroke-linejoin': 'round',
						'data-zima-icon': name,
						...(props.title ? { role: 'img', 'aria-label': props.title } : { 'aria-hidden': 'true' }),
						...attrs,
					},
					children,
				);
			};
		},
	});
}

export const AgentIcon = /*#__PURE__*/ createVueIcon('agent', 'AgentIcon', [["path",{"d":"M12 3.5l2.2 5.3 5.3 2.2-5.3 2.2L12 18.5l-2.2-5.3-5.3-2.2 5.3-2.2L12 3.5z"}],["circle",{"cx":"18.5","cy":"18.5","r":"1.2"}]]);
export const AlertTriangleIcon = /*#__PURE__*/ createVueIcon('alert-triangle', 'AlertTriangleIcon', [["path",{"d":"M10.5 4.5L3.3 17a1.7 1.7 0 0 0 1.5 2.5h14.4a1.7 1.7 0 0 0 1.5-2.5L13.5 4.5a1.7 1.7 0 0 0-3 0z"}],["path",{"d":"M12 9.5v4"}],["circle",{"cx":"12","cy":"16.5","r":"0.6"}]]);
export const AppStoreIcon = /*#__PURE__*/ createVueIcon('app-store', 'AppStoreIcon', [["rect",{"x":"4","y":"4","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"10","y":"4","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"16","y":"4","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"4","y":"10","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"10","y":"10","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"16","y":"10","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"4","y":"16","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"10","y":"16","width":"4","height":"4","rx":"1.2"}],["rect",{"x":"16","y":"16","width":"4","height":"4","rx":"1.2"}]]);
export const ArrowDownIcon = /*#__PURE__*/ createVueIcon('arrow-down', 'ArrowDownIcon', [["path",{"d":"M12 5v14"}],["path",{"d":"M6 13l6 6 6-6"}]]);
export const ArrowLeftIcon = /*#__PURE__*/ createVueIcon('arrow-left', 'ArrowLeftIcon', [["path",{"d":"M19 12H5"}],["path",{"d":"M11 6l-6 6 6 6"}]]);
export const ArrowRightIcon = /*#__PURE__*/ createVueIcon('arrow-right', 'ArrowRightIcon', [["path",{"d":"M5 12h14"}],["path",{"d":"M13 6l6 6-6 6"}]]);
export const ArrowUpIcon = /*#__PURE__*/ createVueIcon('arrow-up', 'ArrowUpIcon', [["path",{"d":"M12 19V5"}],["path",{"d":"M6 11l6-6 6 6"}]]);
export const ArrowUpRightIcon = /*#__PURE__*/ createVueIcon('arrow-up-right', 'ArrowUpRightIcon', [["path",{"d":"M7 17L17 7"}],["path",{"d":"M9 7h8v8"}]]);
export const BackupIcon = /*#__PURE__*/ createVueIcon('backup', 'BackupIcon', [["path",{"d":"M12 4.2L19 7v5.2c0 4.2-2.9 7-7 8.3-4.1-1.3-7-4.1-7-8.3V7l7-2.8z"}],["path",{"d":"M9.2 12.2l2 2 3.8-4"}]]);
export const BellIcon = /*#__PURE__*/ createVueIcon('bell', 'BellIcon', [["path",{"d":"M18 9a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5z"}],["path",{"d":"M10 19a2.2 2.2 0 0 0 4 0"}]]);
export const CheckIcon = /*#__PURE__*/ createVueIcon('check', 'CheckIcon', [["path",{"d":"M5 12.5l4.5 4.5L19 7.5"}]]);
export const CheckCircleIcon = /*#__PURE__*/ createVueIcon('check-circle', 'CheckCircleIcon', [["circle",{"cx":"12","cy":"12","r":"8.5"}],["path",{"d":"M8.5 12.3l2.3 2.3 4.8-5"}]]);
export const ChevronDownIcon = /*#__PURE__*/ createVueIcon('chevron-down', 'ChevronDownIcon', [["path",{"d":"M6 9l6 6 6-6"}]]);
export const ChevronLeftIcon = /*#__PURE__*/ createVueIcon('chevron-left', 'ChevronLeftIcon', [["path",{"d":"M15 6l-6 6 6 6"}]]);
export const ChevronRightIcon = /*#__PURE__*/ createVueIcon('chevron-right', 'ChevronRightIcon', [["path",{"d":"M9 6l6 6-6 6"}]]);
export const ChevronUpIcon = /*#__PURE__*/ createVueIcon('chevron-up', 'ChevronUpIcon', [["path",{"d":"M6 15l6-6 6 6"}]]);
export const CloseIcon = /*#__PURE__*/ createVueIcon('close', 'CloseIcon', [["path",{"d":"M6 6l12 12"}],["path",{"d":"M18 6L6 18"}]]);
export const CloudIcon = /*#__PURE__*/ createVueIcon('cloud', 'CloudIcon', [["path",{"d":"M7.5 18.5h9.5a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 7 9.5a4.5 4.5 0 0 0 .5 9z"}]]);
export const CollectionIcon = /*#__PURE__*/ createVueIcon('collection', 'CollectionIcon', [["rect",{"x":"4","y":"8","width":"16","height":"12","rx":"2.4"}],["path",{"d":"M7 5.5h10"}],["path",{"d":"M9.5 3.5h5"}]]);
export const ContainerIcon = /*#__PURE__*/ createVueIcon('container', 'ContainerIcon', [["path",{"d":"M12 3.5l7.5 4.3v8.4L12 20.5l-7.5-4.3V7.8L12 3.5z"}],["path",{"d":"M12 12l7.5-4.2"}],["path",{"d":"M12 12L4.5 7.8"}],["path",{"d":"M12 12v8.5"}]]);
export const CopyIcon = /*#__PURE__*/ createVueIcon('copy', 'CopyIcon', [["rect",{"x":"9","y":"9","width":"11","height":"11","rx":"2.2"}],["path",{"d":"M6 15H5.5A1.5 1.5 0 0 1 4 13.5v-8A1.5 1.5 0 0 1 5.5 4h8A1.5 1.5 0 0 1 15 5.5V6"}]]);
export const CpuIcon = /*#__PURE__*/ createVueIcon('cpu', 'CpuIcon', [["rect",{"x":"7","y":"7","width":"10","height":"10","rx":"2"}],["rect",{"x":"10","y":"10","width":"4","height":"4","rx":"0.8"}],["path",{"d":"M9.5 3.5V7M14.5 3.5V7M9.5 17v3.5M14.5 17v3.5M3.5 9.5H7M3.5 14.5H7M17 9.5h3.5M17 14.5h3.5"}]]);
export const DownloadIcon = /*#__PURE__*/ createVueIcon('download', 'DownloadIcon', [["path",{"d":"M12 4v11"}],["path",{"d":"M7.5 10.5L12 15l4.5-4.5"}],["path",{"d":"M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"}]]);
export const EditIcon = /*#__PURE__*/ createVueIcon('edit', 'EditIcon', [["path",{"d":"M4 20h4.2L19 9.2a2.1 2.1 0 0 0-3-3L5.2 17 4 20z"}],["path",{"d":"M14.5 7.5l3 3"}]]);
export const EthernetIcon = /*#__PURE__*/ createVueIcon('ethernet', 'EthernetIcon', [["rect",{"x":"4","y":"5","width":"16","height":"14","rx":"2.4"}],["path",{"d":"M8 9h8v5h-2v2h-4v-2H8V9z"}],["path",{"d":"M10 9v2M14 9v2"}]]);
export const ExternalLinkIcon = /*#__PURE__*/ createVueIcon('external-link', 'ExternalLinkIcon', [["path",{"d":"M14 4h6v6"}],["path",{"d":"M10 14L20 4"}],["path",{"d":"M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"}]]);
export const EyeIcon = /*#__PURE__*/ createVueIcon('eye', 'EyeIcon', [["path",{"d":"M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"}],["circle",{"cx":"12","cy":"12","r":"2.75"}]]);
export const EyeOffIcon = /*#__PURE__*/ createVueIcon('eye-off', 'EyeOffIcon', [["path",{"d":"M3 3l18 18"}],["path",{"d":"M10.5 6.2A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3.3 4.1"}],["path",{"d":"M6.4 6.7C4 8.5 2.5 12 2.5 12s3.5 6 9.5 6c1.8 0 3.4-.5 4.8-1.3"}],["path",{"d":"M10 10a2.8 2.8 0 0 0 4 4"}]]);
export const FilesIcon = /*#__PURE__*/ createVueIcon('files', 'FilesIcon', [["path",{"d":"M3.5 7.5A2 2 0 0 1 5.5 5.5h4.2l2 2h6.8a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9.5z"}],["path",{"d":"M3.5 10.5h17"}]]);
export const FilterIcon = /*#__PURE__*/ createVueIcon('filter', 'FilterIcon', [["path",{"d":"M4 6h16l-6 7.2V19l-4-2v-3.8L4 6z"}]]);
export const FolderIcon = /*#__PURE__*/ createVueIcon('folder', 'FolderIcon', [["path",{"d":"M3.5 7.5A2 2 0 0 1 5.5 5.5h4.2l2 2h6.8a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9.5z"}]]);
export const GpuIcon = /*#__PURE__*/ createVueIcon('gpu', 'GpuIcon', [["rect",{"x":"3.5","y":"6.5","width":"17","height":"11","rx":"2.2"}],["circle",{"cx":"8.4","cy":"12","r":"2.2"}],["circle",{"cx":"15.6","cy":"12","r":"2.2"}],["path",{"d":"M3.5 10H2M3.5 14H2"}]]);
export const HardDriveIcon = /*#__PURE__*/ createVueIcon('hard-drive', 'HardDriveIcon', [["rect",{"x":"4","y":"4.5","width":"16","height":"15","rx":"2.5"}],["path",{"d":"M4 14.5h16"}],["circle",{"cx":"8","cy":"17","r":"0.7"}],["path",{"d":"M13 17h3.5"}],["circle",{"cx":"12","cy":"9.5","r":"2.2"}]]);
export const HomeIcon = /*#__PURE__*/ createVueIcon('home', 'HomeIcon', [["path",{"d":"M4 10.5L12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19v-8.5z"}],["path",{"d":"M9.5 20.5V14a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v6.5"}]]);
export const InfoIcon = /*#__PURE__*/ createVueIcon('info', 'InfoIcon', [["circle",{"cx":"12","cy":"12","r":"8.5"}],["path",{"d":"M12 11v5"}],["circle",{"cx":"12","cy":"8","r":"0.6"}]]);
export const InsightsIcon = /*#__PURE__*/ createVueIcon('insights', 'InsightsIcon', [["rect",{"x":"3.5","y":"4.5","width":"17","height":"15","rx":"3"}],["path",{"d":"M6.5 13h2.4l1.8-4 2.4 6 1.7-3h2.7"}]]);
export const LinkIcon = /*#__PURE__*/ createVueIcon('link', 'LinkIcon', [["path",{"d":"M9.5 14.5l5-5"}],["path",{"d":"M11 7l1.8-1.8a3.6 3.6 0 1 1 5.1 5.1L16 12"}],["path",{"d":"M13 17l-1.8 1.8a3.6 3.6 0 1 1-5.1-5.1L8 12"}]]);
export const LockIcon = /*#__PURE__*/ createVueIcon('lock', 'LockIcon', [["rect",{"x":"5","y":"10.5","width":"14","height":"9.5","rx":"2.2"}],["path",{"d":"M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"}],["circle",{"cx":"12","cy":"15.2","r":"1"}]]);
export const MemoryIcon = /*#__PURE__*/ createVueIcon('memory', 'MemoryIcon', [["rect",{"x":"3.5","y":"7","width":"17","height":"8","rx":"1.8"}],["path",{"d":"M7.5 10v2M12 10v2M16.5 10v2"}],["path",{"d":"M6.5 15v3M10 15v3M14 15v3M17.5 15v3"}]]);
export const MenuIcon = /*#__PURE__*/ createVueIcon('menu', 'MenuIcon', [["path",{"d":"M4 7h16"}],["path",{"d":"M4 12h16"}],["path",{"d":"M4 17h16"}]]);
export const MinusIcon = /*#__PURE__*/ createVueIcon('minus', 'MinusIcon', [["path",{"d":"M5 12h14"}]]);
export const MonitorIcon = /*#__PURE__*/ createVueIcon('monitor', 'MonitorIcon', [["rect",{"x":"3","y":"4.5","width":"18","height":"12","rx":"2.2"}],["path",{"d":"M8.5 20h7"}],["path",{"d":"M12 16.5V20"}]]);
export const MoonIcon = /*#__PURE__*/ createVueIcon('moon', 'MoonIcon', [["path",{"d":"M19.5 14.2A7.5 7.5 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7z"}]]);
export const MoreHorizontalIcon = /*#__PURE__*/ createVueIcon('more-horizontal', 'MoreHorizontalIcon', [["circle",{"cx":"6","cy":"12","r":"1.25"}],["circle",{"cx":"12","cy":"12","r":"1.25"}],["circle",{"cx":"18","cy":"12","r":"1.25"}]]);
export const MoreVerticalIcon = /*#__PURE__*/ createVueIcon('more-vertical', 'MoreVerticalIcon', [["circle",{"cx":"12","cy":"6","r":"1.25"}],["circle",{"cx":"12","cy":"12","r":"1.25"}],["circle",{"cx":"12","cy":"18","r":"1.25"}]]);
export const MountIcon = /*#__PURE__*/ createVueIcon('mount', 'MountIcon', [["path",{"d":"M12 4v8"}],["path",{"d":"M8.5 8.5L12 12l3.5-3.5"}],["rect",{"x":"4","y":"14.5","width":"16","height":"5","rx":"2"}],["circle",{"cx":"8","cy":"17","r":"0.7"}]]);
export const MovieIcon = /*#__PURE__*/ createVueIcon('movie', 'MovieIcon', [["rect",{"x":"3.5","y":"5","width":"17","height":"14","rx":"2.4"}],["path",{"d":"M10 9.5l5 2.5-5 2.5v-5z"}]]);
export const NasDeviceIcon = /*#__PURE__*/ createVueIcon('nas-device', 'NasDeviceIcon', [["rect",{"x":"4","y":"3.5","width":"16","height":"17","rx":"2.8"}],["path",{"d":"M8 6.5v7"}],["path",{"d":"M12 6.5v7"}],["path",{"d":"M16 6.5v7"}],["circle",{"cx":"8","cy":"17","r":"0.5"}],["circle",{"cx":"12","cy":"17","r":"0.5"}],["circle",{"cx":"16","cy":"17","r":"0.5"}]]);
export const NetworkIcon = /*#__PURE__*/ createVueIcon('network', 'NetworkIcon', [["rect",{"x":"9.5","y":"3.5","width":"5","height":"4.5","rx":"1.2"}],["rect",{"x":"3.5","y":"16","width":"5","height":"4.5","rx":"1.2"}],["rect",{"x":"15.5","y":"16","width":"5","height":"4.5","rx":"1.2"}],["path",{"d":"M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"}]]);
export const PeerDropIcon = /*#__PURE__*/ createVueIcon('peer-drop', 'PeerDropIcon', [["circle",{"cx":"12","cy":"12","r":"2"}],["path",{"d":"M8.5 15.5a5 5 0 1 1 7 0"}],["path",{"d":"M5.6 18.4a9 9 0 1 1 12.8 0"}],["path",{"d":"M12 14v6"}]]);
export const PhotosIcon = /*#__PURE__*/ createVueIcon('photos', 'PhotosIcon', [["rect",{"x":"3.5","y":"4.5","width":"17","height":"15","rx":"2.5"}],["circle",{"cx":"9","cy":"9.5","r":"1.5"}],["path",{"d":"M5.5 17.5l4.2-4.2a1.2 1.2 0 0 1 1.7 0l1.8 1.8 2.4-2.4a1.2 1.2 0 0 1 1.7 0l2.2 2.3"}]]);
export const PlusIcon = /*#__PURE__*/ createVueIcon('plus', 'PlusIcon', [["path",{"d":"M12 5v14"}],["path",{"d":"M5 12h14"}]]);
export const PowerIcon = /*#__PURE__*/ createVueIcon('power', 'PowerIcon', [["path",{"d":"M12 4v7"}],["path",{"d":"M7.2 6.8a7.5 7.5 0 1 0 9.6 0"}]]);
export const RaidIcon = /*#__PURE__*/ createVueIcon('raid', 'RaidIcon', [["ellipse",{"cx":"12","cy":"6.5","rx":"7.5","ry":"2.5"}],["path",{"d":"M4.5 6.5v11c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-11"}],["path",{"d":"M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5"}]]);
export const RefreshIcon = /*#__PURE__*/ createVueIcon('refresh', 'RefreshIcon', [["path",{"d":"M20 11a8 8 0 0 0-14.2-4.8L4 8"}],["path",{"d":"M4 4v4h4"}],["path",{"d":"M4 13a8 8 0 0 0 14.2 4.8L20 16"}],["path",{"d":"M20 20v-4h-4"}]]);
export const SearchIcon = /*#__PURE__*/ createVueIcon('search', 'SearchIcon', [["circle",{"cx":"11","cy":"11","r":"6.5"}],["path",{"d":"M16 16l4 4"}]]);
export const ServerIcon = /*#__PURE__*/ createVueIcon('server', 'ServerIcon', [["rect",{"x":"3.5","y":"4","width":"17","height":"6.5","rx":"2"}],["rect",{"x":"3.5","y":"13.5","width":"17","height":"6.5","rx":"2"}],["circle",{"cx":"7.5","cy":"7.25","r":"0.8"}],["circle",{"cx":"7.5","cy":"16.75","r":"0.8"}],["path",{"d":"M12 7.25h4.5"}],["path",{"d":"M12 16.75h4.5"}]]);
export const SettingsIcon = /*#__PURE__*/ createVueIcon('settings', 'SettingsIcon', [["circle",{"cx":"12","cy":"12","r":"2.75"}],["circle",{"cx":"12","cy":"12","r":"6.5"}],["path",{"d":"M12 3v2.5M12 18.5v2.5M3 12h2.5M18.5 12h2.5M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"}]]);
export const ShareIcon = /*#__PURE__*/ createVueIcon('share', 'ShareIcon', [["circle",{"cx":"17.5","cy":"5.5","r":"2.5"}],["circle",{"cx":"6.5","cy":"12","r":"2.5"}],["circle",{"cx":"17.5","cy":"18.5","r":"2.5"}],["path",{"d":"M8.7 10.7l6.6-3.9"}],["path",{"d":"M8.7 13.3l6.6 3.9"}]]);
export const SlidersIcon = /*#__PURE__*/ createVueIcon('sliders', 'SlidersIcon', [["path",{"d":"M4 7h4"}],["path",{"d":"M12 7h8"}],["circle",{"cx":"10","cy":"7","r":"2"}],["path",{"d":"M4 17h10"}],["path",{"d":"M18 17h2"}],["circle",{"cx":"16","cy":"17","r":"2"}]]);
export const SsdIcon = /*#__PURE__*/ createVueIcon('ssd', 'SsdIcon', [["rect",{"x":"3.5","y":"7","width":"17","height":"10","rx":"2"}],["rect",{"x":"7","y":"9.8","width":"4.5","height":"4.4","rx":"0.8"}],["path",{"d":"M14.5 10h2.5M14.5 14h2.5M20.5 10.5h-1.5v3h1.5"}]]);
export const SunIcon = /*#__PURE__*/ createVueIcon('sun', 'SunIcon', [["circle",{"cx":"12","cy":"12","r":"4"}],["path",{"d":"M12 3v2"}],["path",{"d":"M12 19v2"}],["path",{"d":"M3 12h2"}],["path",{"d":"M19 12h2"}],["path",{"d":"M5.6 5.6l1.4 1.4"}],["path",{"d":"M17 17l1.4 1.4"}],["path",{"d":"M18.4 5.6L17 7"}],["path",{"d":"M7 17l-1.4 1.4"}]]);
export const TerminalIcon = /*#__PURE__*/ createVueIcon('terminal', 'TerminalIcon', [["rect",{"x":"3.5","y":"4.5","width":"17","height":"15","rx":"2.6"}],["path",{"d":"M7.5 9.5l3 2.5-3 2.5"}],["path",{"d":"M12.5 14.5h4"}]]);
export const TrashIcon = /*#__PURE__*/ createVueIcon('trash', 'TrashIcon', [["path",{"d":"M4 7h16"}],["path",{"d":"M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2"}],["path",{"d":"M6.5 7l.8 11.5A2 2 0 0 0 9.3 20.5h5.4a2 2 0 0 0 2-2L17.5 7"}],["path",{"d":"M10 11v5"}],["path",{"d":"M14 11v5"}]]);
export const UnlockIcon = /*#__PURE__*/ createVueIcon('unlock', 'UnlockIcon', [["rect",{"x":"5","y":"10.5","width":"14","height":"9.5","rx":"2.2"}],["path",{"d":"M8.5 10.5V7.5a3.5 3.5 0 0 1 6.7-1.4"}],["circle",{"cx":"12","cy":"15.2","r":"1"}]]);
export const UploadIcon = /*#__PURE__*/ createVueIcon('upload', 'UploadIcon', [["path",{"d":"M12 15V4"}],["path",{"d":"M7.5 8.5L12 4l4.5 4.5"}],["path",{"d":"M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"}]]);
export const UsbIcon = /*#__PURE__*/ createVueIcon('usb', 'UsbIcon', [["path",{"d":"M12 4v14"}],["path",{"d":"M10 6L12 4l2 2"}],["path",{"d":"M12 15.2l-5.5-3V10.4"}],["path",{"d":"M12 13.5l5.5-3V9.2"}],["circle",{"cx":"6.5","cy":"9.2","r":"1.2"}],["rect",{"x":"16.3","y":"6.8","width":"2.4","height":"2.4","rx":"0.4"}],["circle",{"cx":"12","cy":"19.5","r":"1.5"}]]);
export const UserIcon = /*#__PURE__*/ createVueIcon('user', 'UserIcon', [["circle",{"cx":"12","cy":"8.5","r":"3.5"}],["path",{"d":"M5 19.5c1.3-3.2 4-4.8 7-4.8s5.7 1.6 7 4.8"}]]);
export const VirtualMachineIcon = /*#__PURE__*/ createVueIcon('virtual-machine', 'VirtualMachineIcon', [["rect",{"x":"3.5","y":"4","width":"17","height":"11.5","rx":"2.2"}],["path",{"d":"M12 7.5l3 1.7v3.4l-3 1.7-3-1.7V9.2l3-1.7z"}],["path",{"d":"M8 19.5h8"}],["path",{"d":"M12 15.5v4"}]]);
export const WifiIcon = /*#__PURE__*/ createVueIcon('wifi', 'WifiIcon', [["path",{"d":"M4 9.5a11.5 11.5 0 0 1 16 0"}],["path",{"d":"M7.2 13a7.2 7.2 0 0 1 9.6 0"}],["path",{"d":"M10.2 16.4a2.8 2.8 0 0 1 3.6 0"}],["circle",{"cx":"12","cy":"19","r":"0.9"}]]);
export const XCircleIcon = /*#__PURE__*/ createVueIcon('x-circle', 'XCircleIcon', [["circle",{"cx":"12","cy":"12","r":"8.5"}],["path",{"d":"M9.2 9.2l5.6 5.6"}],["path",{"d":"M14.8 9.2l-5.6 5.6"}]]);
export const ZimaMarkIcon = /*#__PURE__*/ createVueIcon('zima-mark', 'ZimaMarkIcon', [["rect",{"x":"3.5","y":"3.5","width":"17","height":"17","rx":"4.5"}],["path",{"d":"M7.5 8.5h4l-4 4h4"}],["path",{"d":"M14.5 8.5h2"}],["path",{"d":"M15.5 8.5v4"}],["path",{"d":"M7.5 16v-2l2 1.4 2-1.4v2"}],["path",{"d":"M13.8 16l1.7-3 1.7 3"}]]);

export const ZimaIcon = defineComponent({
	name: 'ZimaIcon',
	props: {
		name: { type: String, required: true },
		size: { type: [Number, String], default: 20 },
		strokeWidth: { type: [Number, String], default: 1.75 },
		color: { type: String, default: 'currentColor' },
		title: { type: String, default: undefined },
	},
	setup(props, { attrs }) {
		return () => {
			const entry = iconsByName[props.name];
			if (!entry) return null;
			const children = [];
			if (props.title) children.push(h('title', props.title));
			for (const [tag, nodeAttrs] of entry.nodes) children.push(h(tag, nodeAttrs));
			return h(
				'svg',
				{
					xmlns: 'http://www.w3.org/2000/svg',
					width: props.size,
					height: props.size,
					viewBox: '0 0 24 24',
					fill: 'none',
					stroke: props.color,
					'stroke-width': props.strokeWidth,
					'stroke-linecap': 'round',
					'stroke-linejoin': 'round',
					'data-zima-icon': entry.name,
					...(props.title ? { role: 'img', 'aria-label': props.title } : { 'aria-hidden': 'true' }),
					...attrs,
				},
				children,
			);
		};
	},
});

export { iconCatalog, iconNames } from '../index.js';
