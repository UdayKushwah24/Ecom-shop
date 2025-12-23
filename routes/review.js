const express = require("express");
const Review = require("../models/Review");
const Product = require("../models/Product");
const router = express.Router(); // mini instance
const { validateReview } = require("../middleware");

 
// add review in DB
router.post('/products/:id/review',validateReview, async (req, res) => {
    try{
        let { id } = req.params;
        let { rating, comment } = req.body;
        let product = await Product.findById(id);
        let review = new Review({ rating, comment })
        product.reviews.push(review);
        await review.save()
        await product.save()
        // req.flash('msg','Review added successfully')
        req.flash('success','Review added successfully')
        res.redirect(`/products/${id}`);
    } catch (e) {
        res.status(500).render("error", { err: e.message });
    }
})


module.exports = router;
