// src/public/pages/Products/similarProducts.js
import { getMainProductImage } from '../../../shared/utils/imageUtils';

function normalizeTokens(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim().toLowerCase()).filter(Boolean);
  return String(val)
    .split(/[,;]+/)
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

export function getSimilarProducts(currentProduct, candidates = [], options = {}) {
  if (!currentProduct || !Array.isArray(candidates)) return [];
  const { limit = 4 } = options;

  const currCategory = String(currentProduct.category || '').trim().toLowerCase();
  const currBrand = String(currentProduct.brand || '').trim().toLowerCase();
  const currTags = new Set(normalizeTokens(currentProduct.tags));
  const currAttrs = new Set(normalizeTokens(currentProduct.attributes));
  const currFeatures = new Set(normalizeTokens(currentProduct.features));

  const hasSparseMetadata =
    currTags.size <= 1 && currAttrs.size === 0 && currFeatures.size === 0;

  const scored = [];
  for (const cand of candidates) {
    if (!cand || cand.id === currentProduct.id) continue;

    const candCategory = String(cand.category || '').trim().toLowerCase();
    const candBrand = String(cand.brand || '').trim().toLowerCase();
    const candTags = normalizeTokens(cand.tags);
    const candAttrs = normalizeTokens(cand.attributes);
    const candFeatures = normalizeTokens(cand.features);

    const sameCategory = Boolean(currCategory && candCategory && currCategory === candCategory);
    const sameBrand = Boolean(currBrand && candBrand && currBrand === candBrand);
    const sharedTags = candTags.filter((t) => currTags.has(t)).length;
    const sharedAttrs = candAttrs.filter((a) => currAttrs.has(a)).length;
    const sharedFeatures = candFeatures.filter((f) => currFeatures.has(f)).length;

    const candIsSparse =
      !candBrand && candTags.length === 0 && candAttrs.length === 0 && candFeatures.length === 0;

    let score = 0;
    if (sameCategory) score += 3;
    if (sameBrand) score += 3;
    score += sharedTags * 2 + sharedAttrs * 2 + sharedFeatures * 2;

    const hasStrongSignal =
      sameBrand ||
      sharedTags > 0 ||
      sharedAttrs > 0 ||
      sharedFeatures > 0 ||
      (sameCategory && (hasSparseMetadata || candIsSparse));

    if (!hasStrongSignal || score <= 0) continue;

    scored.push({
      ...cand,
      imageUrl: cand.imageUrl || getMainProductImage(cand, null) || cand.images?.[0]?.imageUrl || null,
      _score: score,
    });
  }

  scored.sort((a, b) => b._score - a._score);
  return scored.slice(0, limit).map(({ _score, ...rest }) => rest);
}

export default getSimilarProducts;
