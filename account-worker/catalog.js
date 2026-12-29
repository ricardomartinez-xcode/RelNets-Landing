const apps = new Map([
  [
    "relnets-mail-web",
    ["RelNets Mail", "https://mail.relnets.com/api/auth/oidc/start"],
  ],
  [
    "relnets-commercial-web",
    ["Gestión Comercial", "https://relnets.com/gestion-comercial"],
  ],
  ["relnets-aeris-web", ["Aeris", "https://aeris.relnets.com/admin/"]],
]);
export function catalog(rows, escape) {
  const spaces = new Map(),
    links = new Set();
  for (const row of rows) {
    spaces.set(
      row.workspace,
      [row.organization, row.name].filter(Boolean).map(escape).join(" · "),
    );
    if (apps.has(row.app)) links.add(row.app);
  }
  return (
    "<h2>Mis espacios</h2>" +
    ([...spaces.values()]
      .map((name) => "<article>" + name + "</article>")
      .join("") || "Aún no tienes espacios.") +
    (links.size
      ? "<h2>Mis aplicaciones</h2><nav>" +
        [...links]
          .map((id) => {
            const [label, href] = apps.get(id);
            return '<a href="' + href + '"><b>' + label + " ↗</b></a>";
          })
          .join("") +
        "</nav>"
      : "")
  );
}
