(() => {
  const placeholderDescriptions = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Full product details and pricing are coming soon.";
  const placeholderDefinitions = [
    ["featured-5", "Lorem Ipsum Piece", "accessories"],
    ["lorem-ipsum-necklace", "Lorem Ipsum Necklace", "accessories"],
    ["lorem-ipsum-jacket", "Lorem Ipsum Jacket", "tops"],
    ["room-1", "Gallery Frame 1", "art"],
    ["room-2", "Gallery Frame 2", "art"],
    ["room-3", "Gallery Frame 3", "art"],
    ["room-4", "Gallery Frame 4", "art"],
    ["gallery-1", "Gallery Artwork 1", "art"],
    ["gallery-2", "Gallery Artwork 2", "art"],
    ["gallery-3", "Gallery Artwork 3", "art"],
    ["gallery-4", "Gallery Artwork 4", "art"],
    ["gallery-5", "Gallery Artwork 5", "art"],
    ["gallery-6", "Gallery Artwork 6", "art"],
    ["gallery-7", "Gallery Artwork 7", "art"],
    ["gallery-8", "Gallery Artwork 8", "art"],
    ["related-placeholder-1", "Related Collection Piece 1", "accessories"],
    ["related-placeholder-2", "Related Collection Piece 2", "accessories"],
    ["related-placeholder-3", "Related Collection Piece 3", "accessories"],
    ["related-placeholder-4", "Related Collection Piece 4", "accessories"],
    ["related-placeholder-5", "Related Collection Piece 5", "accessories"],
  ];
  const placeholderProducts = Object.fromEntries(placeholderDefinitions.map(([id, name, category]) => [id, Object.freeze({
    id,
    name,
    category,
    description: placeholderDescriptions,
    price: 0,
    defaultColor: "black",
    isPlaceholder: true,
  })]));

  window.DRAVEN_PRODUCTS = Object.freeze({
    ...placeholderProducts,
    "nocturne-dress": Object.freeze({
      id: "nocturne-dress",
      name: "Nocturne Dress",
      category: "dresses",
      price: 249900,
      description: "Midnight-black lace over a fitted bodice, with a floor-length skirt that moves like smoke. Corset-style lacing at the back and delicate bell sleeves.",
      defaultColor: "black",
    }),
    "raven-corset-top": Object.freeze({
      id: "raven-corset-top",
      name: "Raven Corset Top",
      category: "tops",
      price: 149900,
      description: "Structured black satin with steel boning and silver hook-and-eye closure. Sculpts the waist and pairs with anything from jeans to full skirts.",
      defaultColor: "black",
    }),
    "crimson-veil-cape": Object.freeze({
      id: "crimson-veil-cape",
      name: "Crimson Veil Cape",
      category: "outerwear",
      price: 299900,
      description: "A long hooded cape in deep maroon velvet with a satin lining. Heavy enough to keep out the cold, dramatic enough to make an entrance.",
      defaultColor: "crimson",
    }),
    "thorn-lace-gloves": Object.freeze({
      id: "thorn-lace-gloves",
      name: "Thorn Lace Gloves",
      category: "accessories",
      price: 59900,
      description: "Elbow-length black lace gloves with a floral pattern and a stretch fit. A small detail that finishes any outfit.",
      defaultColor: "black",
    }),
    "vesper-platform-boots": Object.freeze({
      id: "vesper-platform-boots",
      name: "Vesper Platform Boots",
      category: "footwear",
      price: 349900,
      description: "Knee-high black platform boots with heavy buckles and a chunky sole. Tall, sturdy and comfortable enough to dance in all night.",
      defaultColor: "black",
    }),
  });
})();
