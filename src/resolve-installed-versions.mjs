function resolveSection(section = {}, lock) {
  const resolved = {};
  for (const [name, range] of Object.entries(section)) {
    const entry = lock?.packages?.[`node_modules/${name}`];
    resolved[name] = entry?.version ?? range;
  }
  return resolved;
}

export function resolveInstalledVersions(pkg, lock) {
  return {
    dependencies: resolveSection(pkg.dependencies, lock),
    devDependencies: resolveSection(pkg.devDependencies, lock),
  };
}
