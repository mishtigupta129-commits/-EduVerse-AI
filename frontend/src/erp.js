export async function erp(path, body) {
  const response = await fetch((import.meta.env.VITE_ERP_API_URL || "http://127.0.0.1:5055") + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + (sessionStorage.getItem("evtoken") || ""),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401 && path !== "/login") {
      sessionStorage.removeItem("evtoken");
      location.replace("/login");
    }
    throw Error(data);
  }
  return data;
}
