import React, { useState } from "react";
export default function FacultyRoster() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState(false);
  return (
    <section className="my-6 rounded-2xl border border-slate-700 bg-slate-900 p-4 text-white">
      <h2 className="text-lg font-semibold">CSE sections · Local demo</h2>
      {url ? (
        <>
          <button
            type="button"
            className="my-2 text-blue-300"
            onClick={() => setUrl("")}
          >
            Disconnect / change link
          </button>
          <iframe
            title="CSE student directory and register"
            src={url}
            className="w-full rounded-xl"
            style={{ height: "78vh" }}
            referrerPolicy="no-referrer"
          />
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = e.currentTarget.elements.link.value.trim();
            if (!/^http:\/\/127\.0\.0\.1:5055\/#[a-f0-9]{48}$/.test(value)) {
              setError(true);
              return;
            }
            setError(false);
            setUrl(value);
          }}
        >
          <p className="my-3 text-slate-300">
            Paste the private Faculty demo link printed by node server.mjs. Use
            a new link after each restart.
          </p>
          <input
            name="link"
            type="password"
            autoComplete="off"
            required
            aria-label="Faculty demo link"
            className="rounded-lg bg-slate-950 p-3"
            placeholder="Faculty demo link"
          />
          <button className="m-2 rounded-lg bg-indigo-600 p-3">
            Open register
          </button>
          {error && (
            <p role="alert">
              Copy the full local link including the part after #.
            </p>
          )}
        </form>
      )}
    </section>
  );
}
