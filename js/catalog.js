/* ONE list of products, shared by every page (home, products, product,
   search panel, cart, checkout). Edit products here and nowhere else.
   Prices are in pesos. Products with images: [] show an empty placeholder box.
   Optional  color: 'black'  = the colour pre-selected on the product page. */
window.DRAVEN_PRODUCTS = [
  {
    id: 'mourning-rose-blouse',
    name: 'Mourning Rose Blouse',
    category: 'tops',
    price: 1899,
    images: ['assets/top-1.svg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'Wine velvet with a high lace-trimmed collar, ruched bodice and sheer rose-lace bell sleeves.',
    sampleReviews: [{ id: 'sample-sam-mourning-rose', author: 'Sam K.', rating: 5, comment: "The velvet feels so luxurious and the sleeves are dramatic in the best way. It's already my favourite piece." }]
  },
  {
    id: 'rosary-platform-heels',
    name: 'Rosary Platform Heels',
    category: 'footwear',
    price: 3299,
    images: ['assets/shoes-1.svg'],
    sizes: ['36', '37', '38', '39', '40'],
    description: 'Burgundy velvet platforms with wrap-around ankle straps, cross charms and a beaded rosary chain.'
  },
  {
    id: 'skull-buckle-boots',
    name: 'Skull Buckle Boots',
    category: 'footwear',
    price: 3999,
    images: ['assets/shoes-3.svg'],
    sizes: ['36', '37', '38', '39', '40'],
    description: 'Slouchy black leather boots with a stacked heel and skull-and-bone buckle straps.',
    sampleReviews: [{ id: 'sample-lia-skull-buckle', author: 'Lia P.', rating: 5, comment: 'Sturdy, stylish and surprisingly easy to break in. Worth every peso.' }]
  },
  {
    id: 'vesper-velvet-jacket',
    name: 'Vesper Velvet Jacket',
    category: 'outerwear',
    price: 2799,
    images: ['assets/top-3.svg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'Deep wine velvet jacket with puff shoulders, a keyhole neckline and lace-trimmed flared cuffs.',
    sampleReviews: [{ id: 'sample-tess-vesper-jacket', author: 'Tess V.', rating: 4, comment: 'The colour is a deep wine red and the lace cuffs are gorgeous. Sizing was true to the chart.' }]
  },
  {
    id: 'crimson-lace-boots',
    name: 'Crimson Lace Boots',
    category: 'footwear',
    price: 3599,
    images: ['assets/shoes-2.svg'],
    sizes: ['36', '37', '38', '39', '40'],
    description: 'Pointed stiletto ankle boots in sheer crimson lace with a ruffled back panel.'
  },
  {
    id: 'lace-sleeve-velvet-top',
    name: 'Lace Sleeve Velvet Top',
    category: 'tops',
    price: 1999,
    images: ['assets/top-2.svg'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'Cropped wine velvet top with a stand collar, lace-edged hem and dramatic lace bell sleeves.'
  },

  {
    id: 'nocturne-dress',
    name: 'Nocturne Dress',
    category: 'dresses',
    price: 2499,
    images: ['assets/nocturne-dress.svg'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Midnight-black lace over a fitted bodice, with a floor-length skirt that moves like smoke. Corset-style lacing at the back and delicate bell sleeves.',
    color: 'black',
    sampleReviews: [{ id: 'sample-maria-nocturne', author: 'Maria R.', rating: 5, comment: 'The Nocturne Dress fits perfectly and the lace is even better in person. I wore it to a gig and got compliments all night.' }]
  },
  {
    id: 'raven-corset-top',
    name: 'Raven Corset Top',
    category: 'tops',
    price: 1499,
    images: ['assets/raven-corset-top.svg'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Structured black satin with steel boning and silver hook-and-eye closure. Sculpts the waist and pairs with anything from jeans to full skirts.',
    color: 'black'
  },
  {
    id: 'thorn-lace-gloves',
    name: 'Thorn Lace Gloves',
    category: 'accessories',
    price: 599,
    images: ['assets/thorn-lace-gloves.svg'],
    sizes: ['One size'],
    description: 'Elbow-length black lace gloves with a floral pattern and a stretch fit. A small detail that finishes any outfit.',
    color: 'black'
  },
  {
    id: 'crimson-veil-cape',
    name: 'Crimson Veil Cape',
    category: 'outerwear',
    price: 2999,
    images: ['assets/crimson-veil-cape.svg'],
    sizes: ['S', 'M', 'L'],
    description: 'A long hooded cape in deep maroon velvet with a satin lining. Heavy enough to keep out the cold, dramatic enough to make an entrance.',
    color: 'crimson',
    sampleReviews: [{ id: 'sample-jon-crimson-veil', author: 'Jon D.', rating: 5, comment: 'The cape is heavy and warm and looks amazing. Shipping was quick and the packaging was beautiful.' }]
  },
  {
    id: 'vesper-platform-boots',
    name: 'Vesper Platform Boots',
    category: 'footwear',
    price: 3499,
    images: ['assets/vesper-platform-boots.svg'],
    sizes: ['36', '37', '38', '39', '40'],
    description: 'Knee-high black platform boots with heavy buckles and a chunky sole. Tall, sturdy and comfortable enough to dance in all night.',
    color: 'black',
    sampleReviews: [{ id: 'sample-ana-vesper-boots', author: 'Ana L.', rating: 4, comment: "Great quality boots and comfortable for dancing. They run a little small, so I'd size up." }]
  }
];

/* look a product up by id (used by the cart and the product page) */
window.findDravenProduct = (id) =>
  window.DRAVEN_PRODUCTS.find((p) => p.id === id) || null;
