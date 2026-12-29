function Performance() {
  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-white">
          Performance Analytics
        </h1>

        <p className="text-slate-500 mt-1">
          Analyze your subject-wise academic performance.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <p className="text-slate-500">Overall Score</p>
          <h2 className="text-4xl font-bold text-blue-400 mt-2">
            82%
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <p className="text-slate-500">Class Average</p>
          <h2 className="text-4xl font-bold text-purple-400 mt-2">
            74%
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <p className="text-slate-500">Improvement</p>
          <h2 className="text-4xl font-bold text-green-400 mt-2">
            +8%
          </h2>
        </div>

      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

        <h2 className="text-lg font-semibold text-white mb-6">
          Subject Performance
        </h2>

        {[
          ["Data Structures", 88],
          ["DBMS", 82],
          ["Operating Systems", 76],
          ["Advanced Java", 84],
          ["Deep Learning", 68],
        ].map(([subject, score]) => (

          <div key={subject} className="mb-5">

            <div className="flex justify-between text-sm mb-2">

              <span className="text-slate-300">
                {subject}
              </span>

              <span className="text-white">
                {score}%
              </span>

            </div>

            <div className="h-2 bg-slate-800 rounded-full">

              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${score}%` }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Performance;