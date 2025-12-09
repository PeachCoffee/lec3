const express = require('express');
const router = express.Router();
const ctrlLocations = require('../controllers/locations'); // 컨트롤러 불러오기
const ctrlOthers = require('../controllers/others'); 

/* Location page. */
router.get('/', ctrlLocations.homelist);
router.get('/location/:locationid', ctrlLocations.locationInfo);

// 리뷰 작성 폼 열기 (GET)
router.get('/location/:locationid/review/new', ctrlLocations.addReview);

// 리뷰 제출 처리 (POST)
router.post('/location/:locationid/review/new', ctrlLocations.doAddReview);

/* Other pages */
router.get('/about', ctrlOthers.about);

module.exports = router;
