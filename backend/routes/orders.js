const express = require("express");
const userOrdersRoutes = require("./userOrders");

const router = express.Router();

/** Map intern/dev frontend paths → user-orders router */
const forward = (rewritePath) => (req, res, next) => {
  const savedUrl = req.url;
  req.url = rewritePath(req);
  userOrdersRoutes(req, res, (err) => {
    req.url = savedUrl;
    if (err) next(err);
  });
};

router.post(
  "/create",
  forward(() => "/")
);

router.get(
  "/my-orders",
  forward(() => "/")
);

router.get(
  "/tracking/:orderId",
  forward((req) => `/${req.params.orderId}/track`)
);

router.patch(
  "/:orderId/cancel",
  (req, res, next) => {
    req.method = "POST";
    req.body = {
      ...req.body,
      reason: req.body.cancellationReason || req.body.reason,
    };
    const savedUrl = req.url;
    req.url = `/${req.params.orderId}/cancel`;
    userOrdersRoutes(req, res, (err) => {
      req.url = savedUrl;
      if (err) next(err);
    });
  }
);

router.put(
  "/cancel/:orderId",
  (req, res, next) => {
    req.method = "POST";
    req.body = {
      ...req.body,
      reason: req.body.cancellationReason || req.body.reason,
    };
    const savedUrl = req.url;
    req.url = `/${req.params.orderId}/cancel`;
    userOrdersRoutes(req, res, (err) => {
      req.url = savedUrl;
      if (err) next(err);
    });
  }
);

router.get(
  "/:orderId",
  forward((req) => `/${req.params.orderId}`)
);

module.exports = router;
