
import { CategoryType, CategoryInfo } from './types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: CategoryType.MATH,
    title: 'سوال ریاضی',
    icon: '📐',
    description: 'حل مسائل دشوار ریاضی با گام‌های دقیق',
    gradient: 'from-amber-100 to-orange-100',
    elements: ['✏️', '📏', '📐', '📓', '🧹']
  },
  {
    id: CategoryType.SCIENCE,
    title: 'سوال علوم',
    icon: '🔬',
    description: 'کشف دنیای پیرامون، زیست‌شناسی و فیزیک',
    gradient: 'from-green-100 to-emerald-100',
    elements: ['🌿', '🔬', '🫀', '🧬', '🧪']
  },
  {
    id: CategoryType.MATRIX,
    title: 'سوال ماتریکسی',
    icon: '🚀',
    description: 'سفر به اعماق فضا و دنیای ناشناخته‌ها',
    gradient: 'from-indigo-100 to-purple-100',
    elements: ['👽', '🚀', '🪐', '🌌', '☄️']
  },
  {
    id: CategoryType.LIFE,
    title: 'زندگی بهتر',
    icon: '🏠',
    description: 'مشاوره برای سبک زندگی، خانه و خودرو',
    gradient: 'from-pink-100 to-rose-100',
    elements: ['🌸', '📚', '🏠', '🚗', '🌱']
  },
  {
    id: CategoryType.TECH,
    title: 'تکنولوژی و دیجیتال',
    icon: '💻',
    description: 'رفع مشکلات نرم‌افزاری و دنیای سخت‌افزار',
    gradient: 'from-blue-100 to-cyan-100',
    elements: ['📱', '💻', '🖱️', '⌨️', '🖥️']
  },
  {
    id: CategoryType.DAILY,
    title: 'سوال روزمره',
    icon: '☕',
    description: 'هر چیزی که در طول روز به ذهنت می‌رسه',
    gradient: 'from-slate-100 to-zinc-200',
    elements: ['🍎', '🕒', '🔑', '🍳', '🛒']
  }
];
