const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const { isLoggedIn } = require("../middleware");

function ensureCart(req) {
  if (!req.session.cart) {
    req.session.cart = {
      items: {},
      totalQty: 0,
      totalPrice: 0,
    };
  }
  return req.session.cart;
}

function clearCart(req) {
  req.session.cart = {
    items: {},
    totalQty: 0,
    totalPrice: 0,
  };
}

router.get("/checkout", isLoggedIn, (req, res) => {
  const cart = ensureCart(req);
  const items = Object.values(cart.items);

  if (!items.length) {
    req.flash("error", "Your cart is empty");
    return res.redirect("/products");
  }

  return res.render("checkout/index.ejs", { items, cart });
});

// Buy now: reset cart to just this product, then go to checkout
router.post("/checkout/buy/:id", isLoggedIn, async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      req.flash("error", "Product not found");
      return res.redirect("/products");
    }

    clearCart(req);
    const cart = ensureCart(req);

    cart.items[id] = {
      product: {
        _id: product._id,
        name: product.name,
        img: product.img,
        price: product.price,
      },
      qty: 1,
      linePrice: product.price,
    };
    cart.totalQty = 1;
    cart.totalPrice = product.price;

    return res.redirect("/checkout");
  } catch (e) {
    return res.status(500).render("error", { err: e.message });
  }
});

// Mock payment: clears cart and shows success
router.post("/checkout/pay", isLoggedIn, (req, res) => {
  const cart = ensureCart(req);
  const items = Object.values(cart.items);

  if (!items.length) {
    req.flash("error", "Your cart is empty");
    return res.redirect("/products");
  }

  clearCart(req);
  req.flash("success", "Payment successful. Order placed!");
  return res.redirect("/products");
});

module.exports = router;
