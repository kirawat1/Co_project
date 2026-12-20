const router = require('express').Router();
router.post("/", verifyToken, upload.single('file'), (req, res) => res.json({ ok: true }));
module.exports = router;
