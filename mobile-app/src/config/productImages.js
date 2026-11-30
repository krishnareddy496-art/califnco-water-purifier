// Maps each product's imageKey to locally bundled crisp studio product images
// so Android & Web load every product photo instantaneously with zero broken links.

export const PRODUCT_IMAGES = {
  'pur-copper-ro': require('../../assets/products/pur-copper-ro.jpg'),
  'pur-undersink-ro': require('../../assets/products/pur-undersink-ro.jpg'),
  'pur-commercial-ro': require('../../assets/products/pur-commercial-ro.jpg'),
  'disp-floor-hotcold': require('../../assets/products/disp-floor-hotcold.jpg'),
  'disp-tabletop': require('../../assets/products/disp-tabletop.jpg'),
  'pmp-booster': require('../../assets/products/pmp-booster.jpg'),
  'pmp-smps': require('../../assets/products/pmp-smps.jpg'),
  'flt-membrane': require('../../assets/products/flt-membrane.jpg'),
  'flt-sediment-carbon': require('../../assets/products/flt-sediment-carbon.jpg'),
  'flt-alkaline-uv': require('../../assets/products/flt-alkaline-uv.jpg'),
  'spr-valves-fittings': require('../../assets/products/spr-valves-fittings.jpg')
};

export function getProductImageSource(product) {
  if (product?.imageKey && PRODUCT_IMAGES[product.imageKey]) {
    return PRODUCT_IMAGES[product.imageKey];
  }
  if (product?.imageUrl && product.imageUrl.startsWith('http')) {
    return { uri: product.imageUrl };
  }
  // Fallback lookup by category
  const catFallback = {
    purifiers: 'pur-copper-ro',
    dispensers: 'disp-floor-hotcold',
    pumps: 'pmp-booster',
    filters: 'flt-membrane',
    spares: 'spr-valves-fittings'
  };
  const key = catFallback[product?.category] || 'pur-copper-ro';
  return PRODUCT_IMAGES[key];
}
