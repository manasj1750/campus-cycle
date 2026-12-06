import React from "react";
import { Link } from "react-router-dom";
import {
  Laptop,
  BookOpen,
  Shirt,
  Armchair,
  Bike,
  Home,
  Activity,
  Music,
  Tv,
  Gamepad2,
  Briefcase,
  Package
} from "lucide-react";

const iconMap = {
  Laptop,
  BookOpen,
  Shirt,
  Armchair,
  Bike,
  Home,
  Activity,
  Music,
  Tv,
  Gamepad2,
  Briefcase,
  Package
};

export default function CategoryCard({ category }) {
  const IconComponent = iconMap[category.icon] || Package;

  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.name)}`}
      className="group relative bg-white dark:bg-slate-900 hover:bg-emerald-50/40 dark:hover:bg-slate-800/80 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 shadow-sm hover:shadow-card transition-all duration-300 flex flex-col items-center text-center"
    >
      <div className="w-14 h-14 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
        <IconComponent className="w-7 h-7" />
      </div>
      <h3 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
        {category.name}
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        {category.productCount || 0} {category.productCount === 1 ? "item" : "items"}
      </p>
    </Link>
  );
}