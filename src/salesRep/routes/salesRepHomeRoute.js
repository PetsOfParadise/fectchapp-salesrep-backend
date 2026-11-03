import express from "express";
import passport from 'passport'

import { check, validationResult } from "express-validator";
import SalesRepHomeService from "../service/salesRepHomeService";
import SalesRepHomeModel from "../models/salesRepHomeModel";

const salesRepHomeService = new SalesRepHomeService
const salesRepHomeModel = new SalesRepHomeModel





const failureRedirect = process.env.FAILUREREDIRECT
const router = express.Router();

// Full Focus Products list for the app's "See more" screen. Same query as the
// dashboard row, without the 10-item cap.
router.post('/focusProducts', passport.authenticate('jwt', { session: false, failureRedirect: failureRedirect }), (request, response) => {
    request.body.auth = request.user
    request.body.noLimit = true
    salesRepHomeModel.homeFocusProducts(request.body).then(function (result) {
        return response.send({
            error: !!result.error,
            statusCode: 200,
            message: result.error ? "Something went wrong" : "Success",
            focusProducts: result.data || []
        })
    })
})

router.post('/salesRepHome', [
    check('type').isIn(['MONTH', 'WEEK']).withMessage('Invalid type')
], passport.authenticate('jwt', { session: false, failureRedirect: failureRedirect }), (request, response) => {
    console.log("SalesRep called");
    const errors = validationResult(request)
    if (!errors.isEmpty()) {
        var errorArray = errors.array()
        var errorResponse = {}
        errorResponse.error = true
        errorResponse.message = errorArray[0].msg
        return response.send(errorResponse)
    }
    request.body.auth = request.user
    salesRepHomeService.salesRepHomeService(request.body, function (results) {
        return response.send(results)
    })
})



router.post('/notificationList', [
    check('pageNumber').trim().isNumeric().exists().isLength({ min: 1 }).withMessage('pageNumber is empty')
], passport.authenticate('jwt', { session: false, failureRedirect: failureRedirect }), (request, response) => {
    const errors = validationResult(request)
    if (!errors.isEmpty()) {
        var errorArray = errors.array()
        var errorResponse = {}
        errorResponse.error = true
        errorResponse.message = errorArray[0].msg
        return response.send(errorResponse)
    }
    request.body.auth = request.user
    salesRepHomeService.salesRepNotificationService(request.body, function (results) {
        return response.send(results)
    })
})





export default router;