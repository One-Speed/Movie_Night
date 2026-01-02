
import { HolidayTheme } from '../types';

interface Holiday {
  name: string;
  month: number; // 0-indexed
  day: number;
}

const HOLIDAYS: Holiday[] = [
  { name: 'New Year', month: 0, day: 1 },
  { name: "Valentine's Day", month: 1, day: 14 },
  { name: "St. Patrick's Day", month: 2, day: 17 },
  { name: 'Easter', month: 3, day: 20 }, // Simplified to static for 2025 approx
  { name: 'Independence Day', month: 6, day: 4 },
  { name: 'Halloween', month: 9, day: 31 },
  { name: 'Thanksgiving', month: 10, day: 27 }, // Simplified for 2025
  { name: 'Christmas', month: 11, day: 25 },
];

export function getClosestHolidayTheme(): HolidayTheme {
  const now = new Date();
  const currentYear = now.getFullYear();

  let closest: Holiday = HOLIDAYS[0];
  let minDiff = Infinity;

  HOLIDAYS.forEach(h => {
    let holidayDate = new Date(currentYear, h.month, h.day);
    let diff = Math.abs(holidayDate.getTime() - now.getTime());
    
    // Check next year's occurrence too if this year's has passed
    let nextYearDate = new Date(currentYear + 1, h.month, h.day);
    let nextDiff = Math.abs(nextYearDate.getTime() - now.getTime());

    if (diff < minDiff) {
      minDiff = diff;
      closest = h;
    }
    if (nextDiff < minDiff) {
      minDiff = nextDiff;
      closest = h;
    }
  });

  switch (closest.name) {
    case 'Christmas':
      return { name: 'Christmas', primary: 'bg-red-600', secondary: 'bg-green-700', accent: 'text-yellow-400', bg: 'bg-green-50', text: 'text-red-900' };
    case 'Halloween':
      return { name: 'Halloween', primary: 'bg-orange-600', secondary: 'bg-gray-900', accent: 'text-purple-500', bg: 'bg-orange-50', text: 'text-orange-950' };
    case 'St. Patrick\'s Day':
      return { name: 'St. Patrick\'s Day', primary: 'bg-green-600', secondary: 'bg-yellow-500', accent: 'text-white', bg: 'bg-green-50', text: 'text-green-900' };
    case 'Independence Day':
      return { name: 'Independence Day', primary: 'bg-blue-800', secondary: 'bg-red-600', accent: 'text-white', bg: 'bg-blue-50', text: 'text-blue-900' };
    case 'Valentine\'s Day':
      return { name: 'Valentine\'s Day', primary: 'bg-pink-600', secondary: 'bg-red-400', accent: 'text-white', bg: 'bg-pink-50', text: 'text-pink-900' };
    case 'Thanksgiving':
      return { name: 'Thanksgiving', primary: 'bg-amber-700', secondary: 'bg-orange-800', accent: 'text-yellow-200', bg: 'bg-orange-50', text: 'text-amber-900' };
    case 'Easter':
      return { name: 'Easter', primary: 'bg-purple-300', secondary: 'bg-yellow-200', accent: 'text-pink-400', bg: 'bg-purple-50', text: 'text-purple-900' };
    default:
      return { name: 'New Year', primary: 'bg-indigo-700', secondary: 'bg-slate-800', accent: 'text-gold-400', bg: 'bg-indigo-50', text: 'text-indigo-900' };
  }
}
