function diffSection(baseSection = {}, headSection = {}) {
  const names = new Set([...Object.keys(baseSection), ...Object.keys(headSection)]);
  const changes = [];
  for (const name of names) {
    const from = baseSection[name] ?? "—";
    const to = headSection[name] ?? "—";
    if (from !== to) {
      changes.push({ name, from, to });
    }
  }
  return changes;
}

export function diffPackageVersions(basePkg, headPkg) {
  const changes = [
    ...diffSection(basePkg.dependencies, headPkg.dependencies),
    ...diffSection(basePkg.devDependencies, headPkg.devDependencies),
  ];

  changes.sort((a, b) => a.name.localeCompare(b.name));
  return changes;
}
