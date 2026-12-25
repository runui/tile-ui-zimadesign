export type IconName = 'agent' | 'alert-triangle' | 'app-store' | 'arrow-down' | 'arrow-left' | 'arrow-right' | 'arrow-up' | 'arrow-up-right' | 'backup' | 'bell' | 'check' | 'check-circle' | 'chevron-down' | 'chevron-left' | 'chevron-right' | 'chevron-up' | 'close' | 'cloud' | 'collection' | 'container' | 'copy' | 'cpu' | 'download' | 'edit' | 'ethernet' | 'external-link' | 'eye' | 'eye-off' | 'files' | 'filter' | 'folder' | 'gpu' | 'hard-drive' | 'home' | 'info' | 'insights' | 'link' | 'lock' | 'memory' | 'menu' | 'minus' | 'monitor' | 'moon' | 'more-horizontal' | 'more-vertical' | 'mount' | 'movie' | 'nas-device' | 'network' | 'peer-drop' | 'photos' | 'plus' | 'power' | 'raid' | 'refresh' | 'search' | 'server' | 'settings' | 'share' | 'sliders' | 'ssd' | 'sun' | 'terminal' | 'trash' | 'unlock' | 'upload' | 'usb' | 'user' | 'virtual-machine' | 'wifi' | 'x-circle' | 'zima-mark';
export type IconCategory = 'ui' | 'system';
export type IconNode = [tag: string, attrs: Record<string, string>];

export interface IconMetadata {
	name: IconName;
	pascalName: string;
	category: IconCategory;
	tags: string[];
	nodes: IconNode[];
}

export interface RenderIconOptions {
	size?: number | string;
	strokeWidth?: number | string;
	color?: string;
	className?: string;
	title?: string;
}

export declare const iconCatalog: readonly IconMetadata[];
export declare const iconNames: readonly IconName[];
export declare const iconsByName: Record<IconName, IconMetadata>;
export declare function renderIconSvg(name: IconName, options?: RenderIconOptions): string;
