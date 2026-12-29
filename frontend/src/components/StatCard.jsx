function StatCard({ title, value, subtitle, icon, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {title}
          </p>

          <h3 className={`text-3xl font-bold mt-2 ${color}`}>
            {value}
          </h3>

          <p className="text-xs text-slate-500 mt-2">
            {subtitle}
          </p>
        </div>

        <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default StatCard;