export function normalizeConsumptiveProductTypes(
  products: unknown
): { fkProductType: number | string }[] {
  if (!Array.isArray(products)) return [];

  return products.flatMap((product) => {
    const fkProductType = product?.fkProductType ?? product?.id;
    if (
      typeof fkProductType === 'number' ||
      (typeof fkProductType === 'string' && fkProductType !== '' && fkProductType !== 'other')
    ) {
      return [{ fkProductType }];
    }
    return [];
  });
}
