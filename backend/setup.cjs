const db = require("./db.js");
const { execFileSync } = require("node:child_process");
async function main() {
  const [tables] = await db.query(
    "SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='ev_users'",
  );
  if (
    !tables.length ||
    !(await db.query("SELECT COUNT(*) n FROM ev_users"))[0][0].n
  )
    execFileSync(process.execPath, ["seed.cjs"], { stdio: "inherit" });
  execFileSync(process.execPath, ["allocate.cjs"], { stdio: "inherit" });
}
main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
