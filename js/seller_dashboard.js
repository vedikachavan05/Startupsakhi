
  // 5. CATEGORY-BASED DEMO PRODUCTS

  const imagePath = "../../assets/seller_dashboard/images/";

  const demoProducts = {

    "Pottery & Ceramics": [
      {
        name: "Traditional Terracotta Pot",
        price: 850,
        stock: 12,
        image: "terracotta_heritage.jpeg"
      },
      {
        name: "Hand-Painted Ceramic Tableware",
        price: 1200,
        stock: 8,
        image: "ceramic_tableware.jpeg"
      },
      {
        name: "Decorative Clay Planters",
        price: 950,
        stock: 10,
        image: "decorative_planters.jpg"
      }
    ],

    "Handicrafts": [
      {
        name: "Bamboo Storage Baskets",
        price: 650,
        stock: 15,
        image: "bamboo_baskets.jpg"
      },
      {
        name: "Wooden Decorative Boxes",
        price: 950,
        stock: 7,
        image: "wooden_boxes.jpg"
      },
      {
        name: "Handcrafted Wooden Toys",
        price: 750,
        stock: 9,
        image: "wooden_toys.jpg"
      }
    ],

    "Homemade Food": [
      {
        name: "Homemade Chocolate Box",
        price: 450,
        stock: 20,
        image: "chocolates.jpeg"
      },
      {
        name: "Freshly Baked Cookies",
        price: 350,
        stock: 15,
        image: "cookies.jpeg"
      },
      {
        name: "Traditional Homemade Pickles",
        price: 250,
        stock: 18,
        image: "pickles.jpeg"
      }
    ],

    "Jewellery & Accessories": [
      {
        name: "Handmade Jewellery Collection",
        price: 450,
        stock: 14,
        image: null
      },
      {
        name: "Traditional Handmade Accessories",
        price: 750,
        stock: 10,
        image: null
      },
      {
        name: "Designer Handmade Earrings",
        price: 350,
        stock: 20,
        image: null
      }
    ],

    "Textiles & Fashion": [
      {
        name: "Embroidered Stoles",
        price: 950,
        stock: 8,
        image: "embroidered_stoles.jpeg"
      },
      {
        name: "Handloom Textiles",
        price: 1400,
        stock: 6,
        image: "handloomtexttiles.jpeg"
      },
      {
        name: "Handmade Cushion Covers",
        price: 650,
        stock: 10,
        image: "handmade_cushion_covers.jpg"
      }
    ],

    "Home Decor": [
      {
        name: "Brass Metal Decor",
        price: 850,
        stock: 12,
        image: "brass_metal_decor.jpeg"
      },
      {
        name: "Scented Handmade Candles",
        price: 550,
        stock: 7,
        image: "scented_candles.jpg"
      },
      {
        name: "Hand-Painted Wall Pieces",
        price: 650,
        stock: 10,
        image: "handpainted_wallpieces.jpeg"
      }
    ],

    "Beauty & Skincare": [
      {
        name: "Handmade Herbal Soaps",
        price: 180,
        stock: 25,
        image: "handmade_herbal_soaps.jpg"
      },
      {
        name: "Organic Lip Balms",
        price: 150,
        stock: 20,
        image: "organic_lipbalms.jpeg"
      },
      {
        name: "Natural Oil & Scrub Collection",
        price: 350,
        stock: 12,
        image: "natural_oil_scrubs.jpeg"
      }
    ],

    "Art & Paintings": [
      {
        name: "Madhubani & Warli Artwork",
        price: 1800,
        stock: 5,
        image: "madhubani_warli_folkarts.jpeg"
      },
      {
        name: "Handmade Canvas Painting",
        price: 2200,
        stock: 4,
        image: "canvaspaintings.jpeg"
      },
      {
        name: "Handcrafted Resin Art",
        price: 650,
        stock: 12,
        image: "resin_arts.jpeg"
      }
    ]

  };


 
  // 6. GENERATE PRODUCT CARDS

  const productsGrid = document.getElementById("productsGrid");

  function displayProducts() {

    if (!productsGrid) return;

    const selectedCategory = localStorage.getItem("sellerCategory");
    const selectedSpecialty = localStorage.getItem("sellerSpecialty");

    productsGrid.innerHTML = "";

    // Get products saved through Add Product / Edit Product
    let savedProducts = [];

    try {
      savedProducts = JSON.parse(
        localStorage.getItem("startupSakhiProducts")
      ) || [];
    } catch (error) {
      savedProducts = [];
    }

    // Show only published products belonging to seller's category
    const publishedProducts = savedProducts.filter(product =>
      product.status === "published" &&
      product.category === selectedCategory
    );

    // Use seller products if available, otherwise show demo products
    let productsToDisplay;

    if (publishedProducts.length > 0) {

      productsToDisplay = publishedProducts.map(product => ({
        id: product.id,
        name: product.productName,
        price: Number(product.sellingPrice) || 0,
        stock: Number(product.stockQuantity) || 0,
        image: product.imageData?.[0]?.data || null,
        isSellerProduct: true,
        imageNames: product.imageNames || []
      }));

    } else {

      productsToDisplay = (demoProducts[selectedCategory] || []).map(product => ({
        ...product,
        isSellerProduct: false
      }));

    }

    if (productsToDisplay.length === 0) {
      productsGrid.innerHTML =
        "<p>No products available for this category yet.</p>";
      return;
    }

    productsToDisplay.forEach(product => {

      const card = document.createElement("div");
      card.className = "product-card";

      // IMAGE CONTAINER
      const imageContainer = document.createElement("div");
      imageContainer.className = "product-placeholder";

     if (product.image) {

  const img = document.createElement("img");

  img.src = product.isSellerProduct
    ? product.image
    : imagePath + product.image;

  img.alt = product.name;

  img.addEventListener("error", () => {
    img.remove();
    imageContainer.textContent = "Product photo unavailable";
    imageContainer.style.display = "flex";
    imageContainer.style.alignItems = "center";
    imageContainer.style.justifyContent = "center";
    imageContainer.style.fontSize = "12px";
    imageContainer.style.color = "#907984";
  });

  imageContainer.appendChild(img);

} else {

  imageContainer.textContent = "Product photo";
  imageContainer.style.display = "flex";
  imageContainer.style.alignItems = "center";
  imageContainer.style.justifyContent = "center";
  imageContainer.style.color = "#907984";
  imageContainer.style.fontSize = "12px";

}
      // PRODUCT INFORMATION
      const info = document.createElement("div");
      info.className = "product-info";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const price = document.createElement("p");
      price.textContent =
        "₹" + product.price.toLocaleString("en-IN");

      const stock = document.createElement("span");

      stock.textContent =
        `In Stock · ${product.stock} pieces`;

      info.appendChild(name);
      info.appendChild(price);
      info.appendChild(stock);

      // EDIT BUTTON
      const editButton = document.createElement("button");
      editButton.className = "edit-product";

      if (product.isSellerProduct) {

        editButton.textContent = "Edit →";

        editButton.addEventListener("click", () => {
          window.location.href =
            "edit_product.html?id=" +
            encodeURIComponent(product.id);
        });

      } else {

        editButton.textContent = "View Products →";

        editButton.addEventListener("click", () => {
          window.location.href = "my_products.html";
        });

      }

      card.appendChild(imageContainer);
      card.appendChild(info);
      card.appendChild(editButton);

      productsGrid.appendChild(card);

    });

    console.log("Dashboard category:", selectedCategory);
    console.log("Dashboard specialty:", selectedSpecialty);
    console.log("Published seller products:", publishedProducts);

  }

  displayProducts();


  // =========================================
// MY PRODUCTS SUBMENU
// =========================================

const productsMenuToggle = document.getElementById("productsMenuToggle");
const productsNavGroup = productsMenuToggle?.closest(".nav-group");

if (productsMenuToggle && productsNavGroup) {

  productsMenuToggle.addEventListener("click", () => {

    const isOpen = productsNavGroup.classList.toggle("open");

    productsMenuToggle.setAttribute("aria-expanded", isOpen);

  });

}
