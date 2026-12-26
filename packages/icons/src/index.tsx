/*
 * @pixoui/icons — 120 original line icons on a 24px grid, 1.5 stroke,
 * round caps/joins, currentColor.
 *
 * Import a named component (ArrowRightIcon) to tree-shake to one icon, or
 * the generic Icon + iconNames/iconCategories/iconDefinitions for
 * data-driven UIs. Animated icons move subtly on hover (their own, a
 * parent button/link, or a data-icon-hover ancestor); `still` freezes an
 * instance and prefers-reduced-motion disables motion globally.
 */

export {
  BookmarkIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  EditIcon,
  EyeIcon,
  FilterIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  SettingsIcon,
  ShareIcon,
  SlidersIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "./definitions/actions";
export {
  BotIcon,
  BranchIcon,
  CommandIcon,
  CpuIcon,
  LightbulbIcon,
  NetworkIcon,
  RocketIcon,
  SparkIcon,
  SparklesIcon,
  TargetIcon,
  TerminalIcon,
  WandIcon,
} from "./definitions/ai";
export {
  ArrowDownIcon,
  ArrowDownRightIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronUpIcon,
  ExpandIcon,
  ExternalLinkIcon,
  MoveIcon,
  ShrinkIcon,
} from "./definitions/arrows";
export {
  BriefcaseIcon,
  CoffeeIcon,
  CreditCardIcon,
  GiftIcon,
  GraduationCapIcon,
  KeyIcon,
  MapIcon,
  PaletteIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  TagIcon,
  WalletIcon,
} from "./definitions/commerce";
export {
  AtSignIcon,
  BellIcon,
  CalendarIcon,
  ClockIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  MessageIcon,
  PhoneIcon,
  SendIcon,
  UserIcon,
  UsersIcon,
} from "./definitions/communication";
export {
  ArchiveIcon,
  CodeIcon,
  DatabaseIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  LinkIcon,
  PaperclipIcon,
  PrinterIcon,
  SaveIcon,
} from "./definitions/files";
export {
  BookIcon,
  CompassIcon,
  GridIcon,
  HomeIcon,
  LayersIcon,
  LayoutRowsIcon,
  LayoutSidebarIcon,
  ListIcon,
  MenuIcon,
  MoonIcon,
  MoreHorizontalIcon,
  MoreVerticalIcon,
  SunIcon,
  ZapIcon,
} from "./definitions/layout";
export {
  CameraIcon,
  HeadphonesIcon,
  MicIcon,
  MonitorIcon,
  MusicIcon,
  PauseIcon,
  PlayIcon,
  SmartphoneIcon,
  StopIcon,
  VideoIcon,
  VolumeIcon,
  VolumeXIcon,
} from "./definitions/media";
export {
  AlertTriangleIcon,
  BanIcon,
  CheckCircleIcon,
  FlagIcon,
  HeartIcon,
  HelpCircleIcon,
  InfoIcon,
  LoaderIcon,
  ShieldIcon,
  StarIcon,
  ThumbsUpIcon,
  XCircleIcon,
} from "./definitions/status";
export { iconMotionCss } from "./motion";
export {
  animatedIconNames,
  type GenericIconProps,
  Icon,
  type IconCategory,
  type IconName,
  iconCategories,
  iconDefinitions,
  iconNames,
} from "./registry";
export type {
  IconAnimation,
  IconCategoryId,
  IconDefinition,
  IconElement,
  IconProps,
} from "./types";
