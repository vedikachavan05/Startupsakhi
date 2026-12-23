
/* =====================================================
   STARTUPSAKHI - CUSTOMER PRODUCT DATA
   11 PRODUCTS WITH LOCAL IMAGE PATHS
===================================================== */

const startupSakhiProducts = [
    {
        id: 101,
        name: "Pearl Necklace",
        price: 799,
        category: "Jewellery",
        seller: "Sakhi Creations",
        description: "A beautiful handcrafted pearl necklace made with care.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/pearl-necklace.jpg"
    },
    {
        id: 102,
        name: "Oxidised Earrings",
        price: 499,
        category: "Jewellery",
        seller: "Artisan Jewels",
        description: "Elegant oxidised earrings for traditional and everyday looks.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/oxidised-earrings.jpg"
    },
    {
        id: 103,
        name: "Cotton Kurti",
        price: 999,
        category: "Clothing",
        seller: "Sakhi Fashion",
        description: "A comfortable cotton kurti with a beautiful printed design.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/cotton-kurti.jpg"
    },
    {
        id: 104,
        name: "Ceramic Vase",
        price: 699,
        category: "Home Decor",
        seller: "Creative Hands",
        description: "A handmade ceramic vase to add charm to your home.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/ceramic-vase.jpg"
    },
    {
        id: 105,
        name: "Wall Hanging",
        price: 599,
        category: "Home Decor",
        seller: "Handmade Stories",
        description: "A decorative handmade wall hanging for your living space.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/wall-hanging.jpg"
    },
    {
        id: 106,
        name: "Handmade Soap Set",
        price: 349,
        category: "Beauty",
        seller: "Natural Glow",
        description: "A lovely handmade soap set for your daily self-care routine.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/handmade-soap-set.jpg"
    },
    {
        id: 107,
        name: "Handcrafted Bracelet",
        price: 399,
        category: "Jewellery",
        seller: "Sakhi Creations",
        description: "A stylish handcrafted bracelet made by a women entrepreneur.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/handcrafted-bracelet.jpg"
    },
    {
        id: 108,
        name: "Printed Cushion",
        price: 549,
        category: "Home Decor",
        seller: "Creative Hands",
        description: "A colourful printed cushion to brighten your home.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/printed-cushion.jpg"
    },
    {
        id: 109,
        name: "Handmade Tote Bag",
        price: 449,
        category: "Art & Crafts",
        seller: "Sakhi Crafts",
        description: "A reusable handmade tote bag for everyday use.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/handmade-tote-bag.jpg"
    },
    {
        id: 110,
        name: "Homemade Chocolate Box",
        price: 499,
        category: "Food & Bakery",
        seller: "Sweet Sakhi",
        description: "A delicious assorted homemade chocolate gift box.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/homemade-chocolate-box.jpg"
    },
    {
        id: 111,
        name: "Homemade Cookies",
        price: 299,
        category: "Food & Bakery",
        seller: "Bake With Love",
        description: "Fresh homemade cookies prepared with love.",
        image: "../../assets/customer_home/images/startupsakhi_product_images/homemade-cookies.jpg"
    }
];

// Find a product using its ID
function getStartupSakhiProduct(id) {
    return startupSakhiProducts.find(
        product => product.id === Number(id)
    );
}
