// src/admin/components/shared/AdminIcons.jsx
// Icônes standardisées pour l'interface admin
import {
  // Navigation & Layout
  LayoutDashboard,
  Settings,
  Users,
  ShoppingBag,
  Package,
  Tag,
  FileText,
  BarChart3,
  Bell,
  Shield,
  LogOut,
  
  // Actions
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Search,
  Filter,
  Download,
  Upload,
  RefreshCw,
  Save,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  
  // Status
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Clock,
  Archive,
  Lock,
  Unlock,
  
  // Communication
  Mail,
  Phone,
  MapPin,
  MessageSquare,
  
  // Data
  Database,
  Calendar,
  TrendingUp,
  TrendingDown,
  
  // Files
  File,
  Image,
  Link,
  Copy,
  
  // User
  UserPlus,
  UserCheck,
  UserX,
  
  // Shopping
  ShoppingCart,
  CreditCard,
  Truck,
  Percent,
  Gift,
  
  // Misc
  HelpCircle,
  Zap,
  Star,
  Heart,
  Share2
} from 'lucide-react';

export const AdminIcons = {
  // Navigation
  dashboard: LayoutDashboard,
  settings: Settings,
  users: Users,
  orders: ShoppingBag,
  products: Package,
  categories: Tag,
  coupons: FileText,
  analytics: BarChart3,
  notifications: Bell,
  security: Shield,
  logout: LogOut,
  
  // Actions
  add: Plus,
  edit: Edit,
  delete: Trash2,
  view: Eye,
  hide: EyeOff,
  search: Search,
  filter: Filter,
  download: Download,
  upload: Upload,
  refresh: RefreshCw,
  save: Save,
  close: X,
  check: Check,
  previous: ChevronLeft,
  next: ChevronRight,
  expand: ChevronDown,
  collapse: ChevronUp,
  more: MoreVertical,
  
  // Status
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
  pending: Clock,
  archived: Archive,
  locked: Lock,
  unlocked: Unlock,
  
  // Communication
  email: Mail,
  phone: Phone,
  address: MapPin,
  message: MessageSquare,
  
  // Data
  database: Database,
  date: Calendar,
  trendingUp: TrendingUp,
  trendingDown: TrendingDown,
  
  // Files
  file: File,
  image: Image,
  link: Link,
  copy: Copy,
  
  // User
  userAdd: UserPlus,
  userCheck: UserCheck,
  userRemove: UserX,
  
  // Shopping
  cart: ShoppingCart,
  payment: CreditCard,
  shipping: Truck,
  discount: Percent,
  gift: Gift,
  
  // Misc
  help: HelpCircle,
  quick: Zap,
  favorite: Star,
  like: Heart,
  share: Share2
};

// Hook pour utiliser les icônes standardisées
export const useAdminIcon = (iconName) => {
  return AdminIcons[iconName] || Info;
};
