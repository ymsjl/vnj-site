interface WardNames {
  ja: string;
  zh: string;
}

export const matchesOsakaWard = (location: string, ward: WardNames) => {
  const compact = location.replace(/\s+/g, '');
  return [ward.ja, ward.zh].some((name) =>
    compact.includes(`大阪市${name}`) || compact.includes(`大阪${name}`),
  );
};
