const express = require("express");
const Product = require("../models/Product");
const router = express.Router(); // mini instance
const {
  isSeller,
  isLoggedIn,
  validateProduct,
  isProductAuthor,
  validateReview,
} = require("../middleware");

 

// to show all the products
router.get("/products",isLoggedIn, async (req, res) => {
    try {
      let products = await Product.find({});
      res.render("products/index.ejs", { products });
    } catch (e) {
      res.status(500).render("error", { err: e.message });
    }
});




// to show form for adding new products
router.get("/product/new",isLoggedIn, (req, res) => {
    try {
        res.render("products/new.ejs");
    } catch (e) {
        res.status(500).render("error", { err: e.message });
    }
});




// to create new product in database
router.post("/products",validateProduct, isLoggedIn, isSeller,async (req, res) => {
    try {
        // console.log(req.body);
        let { name, img, price, desc } = req.body;
        await Product.create({ name, img, price, desc ,author:req.user._id});
        req.flash("success", "Product added successfully");
        res.redirect("/products");
    } catch (e) {
        res.status(500).render("error", { err: e.message });
    }
});




// to display info of particular product
router.get("/products/:id",isLoggedIn, async (req, res) => {
  try {
    let { id } = req.params;
    let foundProduct = await Product.findById(id).populate("reviews");
    // console.log(foundProduct);

    res.render("products/show.ejs", { foundProduct, msg:req.flash('msg') });
  } catch (e) {
    res.status(500).render("error", { err: e.message });
  }
});




// show form to edit the product
router.get("/products/:id/edit",isLoggedIn, async (req, res) => {
  try {
    let { id } = req.params;
    let foundProduct = await Product.findById(id);
    res.render("products/edit.ejs", { foundProduct });
  } catch (e) {
    res.status(500).render("error", { err: e.message });
  }
});





// update the product detail in DB
router.patch("/products/:id", validateProduct, isLoggedIn,async (req, res) => {
  try {
    let { id } = req.params;
    let { name, img, price, desc } = req.body;
    await Product.findByIdAndUpdate(id, { name, img, price, desc });
    // req.flash('msg','Product edited successfully')
    req.flash('success','Product edited successfully')
    res.redirect(`/products/${id}`);
  } catch (e) {
    res.status(500).render("error", { err: e.message });
  }
});





// delete product
router.delete("/products/:id",isLoggedIn, isProductAuthor,async (req, res) => {
  try {
    let { id } = req.params;

    // method 1:  to delete product rating after delete product
    // const product = await Product.findById(id);
    // let reviews = product.reviews;
    // for (let id of reviews) {
    //    await Review.findByIdAndDelete(id)
    // }

    // method 2
    const product = await Product.findById(id);
    // continue in productSchema
       req.flash("success", "Product delete successfully");

    await Product.findByIdAndDelete(id);
    res.redirect("/products");
  } catch (e) {
    res.status(500).render("error", { err: e.message });
  }
});



module.exports = router;
