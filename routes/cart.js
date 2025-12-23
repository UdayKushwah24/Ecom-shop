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

router.get("/cart", isLoggedIn, (req, res) => {
  const cart = ensureCart(req);

  const items = Object.values(cart.items);
  res.render("cart/index.ejs", { items, cart });
});

router.post("/cart/add/:id", isLoggedIn, async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      req.flash("error", "Product not found");
      return res.redirect("/products");
    }

    const cart = ensureCart(req);

    if (!cart.items[id]) {
      cart.items[id] = {
        product: {
          _id: product._id,
          name: product.name,
          img: product.img,
          price: product.price,
        },
        qty: 0,
        linePrice: 0,
      };
    }

    cart.items[id].qty += 1;
    cart.items[id].linePrice = cart.items[id].qty * product.price;
    cart.totalQty += 1;
    cart.totalPrice += product.price;

    req.flash("success", "Added to cart");
    const back = req.get("referer");
    return res.redirect(back || `/products/${id}`);
  } catch (e) {
    return res.status(500).render("error", { err: e.message });
  }
});

router.post("/cart/remove/:id", isLoggedIn, (req, res) => {
  const { id } = req.params;
  const cart = ensureCart(req);

  const item = cart.items[id];
  if (!item) {
    req.flash("error", "Item not found in cart");
    return res.redirect("/cart");
  }

  item.qty -= 1;
  cart.totalQty -= 1;
  cart.totalPrice -= item.product.price;

  if (item.qty <= 0) {
    delete cart.items[id];
  } else {
    item.linePrice = item.qty * item.product.price;
  }

  req.flash("success", "Updated cart");
  return res.redirect("/cart");
});

router.post("/cart/delete/:id", isLoggedIn, (req, res) => {
  const { id } = req.params;
  const cart = ensureCart(req);

  const item = cart.items[id];
  if (item) {
    cart.totalQty -= item.qty;
    cart.totalPrice -= item.linePrice;
    delete cart.items[id];
  }

  req.flash("success", "Removed from cart");
  return res.redirect("/cart");
});

module.exports = router;
