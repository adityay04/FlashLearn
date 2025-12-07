// components/StatsCard.tsx
"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface StatsCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  color: string;
  change: string;
}

export default function StatsCard({ title, value, icon, color, change }: StatsCardProps) {
  return (
    <motion.div 
      whileHover={{ scale: 1.03, y: -5 }}
      className="glass rounded-2xl p-6 card-hover"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
          {icon}
        </div>
        <span className={`text-sm font-medium px-3 py-1 rounded-full ${
          change.includes("+") ? "bg-green-100 text-green-700" :
          change === "Urgent" ? "bg-red-100 text-red-700" :
          "bg-blue-100 text-blue-700"
        }`}>
          {change}
        </span>
      </div>
      
      <div className="mb-2">
        <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
        <p className="text-gray-600 text-sm mt-1">{title}</p>
      </div>
      
      <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value * 10, 100)}%` }}
          transition={{ duration: 1, delay: 0.2 }}
          className={`h-full bg-gradient-to-r ${color}`}
        />
      </div>
    </motion.div>
  );
}