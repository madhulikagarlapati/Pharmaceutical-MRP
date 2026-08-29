export type Role = 'super_admin' | 'planning_manager' | 'qa_manager' | 'stores_manager' | 'production_manager' | 'procurement_officer' | 'viewer';

export interface Permission {
  module: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
  canExport: boolean;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  password: string;
  role: Role;
  department: string;
  plant: string;
  avatar: string;
  active: boolean;
  lastLogin: string;
  passwordCreated: string;
  passwordExpiryDays: number;
  passwordHistory: string[];
  permissions: Permission[];
  modules: string[]; // accessible module page keys
}

const allModules = ['dashboard','material-planning','indent','pending-indent','inventory','batch-stock','material-master','product-master','moq','min-stock','sales-orders','near-expiry','non-moving','reports','notifications','audit','user-management'];

const plannerModules = ['dashboard','material-planning','indent','pending-indent','inventory','batch-stock','min-stock','near-expiry','non-moving','reports','notifications','moq'];
const qaModules = ['dashboard','batch-stock','near-expiry','non-moving','reports','notifications','audit'];
const storesModules = ['dashboard','inventory','batch-stock','grn','min-stock','near-expiry','non-moving','reports','notifications'];
const productionModules = ['dashboard','material-planning','indent','pending-indent','inventory','min-stock','reports','notifications'];
const procurementModules = ['dashboard','indent','pending-indent','inventory','batch-stock','moq','reports','notifications'];
const viewerModules = ['dashboard','inventory','reports','notifications'];

export const users: User[] = [
  {
    id: 'USR-001',
    name: 'Manish Kumar',
    username: 'manish',
    email: 'manish@anaga.in',
    password: 'Admin@1234',
    role: 'super_admin',
    department: 'Administration',
    plant: 'Plant — Hyderabad',
    avatar: 'MK',
    active: true,
    lastLogin: '2026-08-29 09:45',
    passwordCreated: '2026-06-01',
    passwordExpiryDays: 90,
    passwordHistory: ['OldPass@1', 'OldPass@2'],
    modules: allModules,
    permissions: [],
  },
  {
    id: 'USR-002',
    name: 'Priya Sharma',
    username: 'priya',
    email: 'priya@anaga.in',
    password: 'QA@56789',
    role: 'qa_manager',
    department: 'Quality Assurance',
    plant: 'Plant — Hyderabad',
    avatar: 'PS',
    active: true,
    lastLogin: '2026-08-29 09:12',
    passwordCreated: '2026-07-15',
    passwordExpiryDays: 90,
    passwordHistory: [],
    modules: qaModules,
    permissions: [],
  },
  {
    id: 'USR-003',
    name: 'Sunita Rao',
    username: 'sunita',
    email: 'sunita@anaga.in',
    password: 'Stores#321',
    role: 'stores_manager',
    department: 'Stores',
    plant: 'Plant — Hyderabad',
    avatar: 'SR',
    active: true,
    lastLogin: '2026-08-28 16:30',
    passwordCreated: '2026-05-10',
    passwordExpiryDays: 90,
    passwordHistory: [],
    modules: storesModules,
    permissions: [],
  },
  {
    id: 'USR-004',
    name: 'Vikram Singh',
    username: 'vikram',
    email: 'vikram@anaga.in',
    password: 'Prod@9988',
    role: 'production_manager',
    department: 'Production',
    plant: 'Plant — Hyderabad',
    avatar: 'VS',
    active: true,
    lastLogin: '2026-08-28 14:22',
    passwordCreated: '2026-04-20',
    passwordExpiryDays: 90,
    passwordHistory: [],
    modules: productionModules,
    permissions: [],
  },
  {
    id: 'USR-005',
    name: 'Amit Patel',
    username: 'amit',
    email: 'amit@anaga.in',
    password: 'Plan@7654',
    role: 'planning_manager',
    department: 'Planning',
    plant: 'Plant — Hyderabad',
    avatar: 'AP',
    active: true,
    lastLogin: '2026-08-27 11:05',
    passwordCreated: '2026-08-01',
    passwordExpiryDays: 90,
    passwordHistory: [],
    modules: plannerModules,
    permissions: [],
  },
  {
    id: 'USR-006',
    name: 'Meena Desai',
    username: 'meena',
    email: 'meena@anaga.in',
    password: 'Proc@2468',
    role: 'procurement_officer',
    department: 'Procurement',
    plant: 'Plant — Hyderabad',
    avatar: 'MD',
    active: true,
    lastLogin: '2026-08-25 15:44',
    passwordCreated: '2026-03-15',
    passwordExpiryDays: 90,
    passwordHistory: [],
    modules: procurementModules,
    permissions: [],
  },
  {
    id: 'USR-007',
    name: 'Rajan Verma',
    username: 'rajan',
    email: 'rajan@anaga.in',
    password: 'View@1111',
    role: 'viewer',
    department: 'Management',
    plant: 'Plant — Hyderabad',
    avatar: 'RV',
    active: false,
    lastLogin: '2026-08-20 10:00',
    passwordCreated: '2026-02-01',
    passwordExpiryDays: 90,
    passwordHistory: [],
    modules: viewerModules,
    permissions: [],
  },
];

export const roleLabels: Record<Role, string> = {
  super_admin: 'Super Admin',
  planning_manager: 'Planning Manager',
  qa_manager: 'QA Manager',
  stores_manager: 'Stores Manager',
  production_manager: 'Production Manager',
  procurement_officer: 'Procurement Officer',
  viewer: 'Viewer (Read-Only)',
};

export const roleColors: Record<Role, string> = {
  super_admin: '#B91C1C',
  planning_manager: '#1D4ED8',
  qa_manager: '#7C3AED',
  stores_manager: '#0369A1',
  production_manager: '#047857',
  procurement_officer: '#B45309',
  viewer: '#475569',
};

export function getPasswordDaysLeft(user: User): number {
  const created = new Date(user.passwordCreated);
  const expiry = new Date(created);
  expiry.setDate(expiry.getDate() + user.passwordExpiryDays);
  const now = new Date('2026-08-29');
  const diff = Math.ceil((expiry.getTime() - now.getTime()) / 86400000);
  return diff;
}

export function generatePasswordSuggestions(): string[] {
  const words = ['Pharma', 'Anaga', 'Secure', 'India', 'Plant'];
  const nums = ['2026', '786', '100', '007'];
  const syms = ['@', '#', '!', '$'];
  return words.slice(0, 3).map((w, i) => `${w}${nums[i]}${syms[i]}`);
}
