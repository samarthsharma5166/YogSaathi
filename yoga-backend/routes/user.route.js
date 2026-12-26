import express  from 'express';
import {
    getUserSubscription,
    getTrialInterestStatus,
    submitTrialInterestPreference,
} from '../controllers/user.controller.js';
const router = express.Router();

router.get("/subscription/:userId", getUserSubscription);
router.get("/trial-interest", getTrialInterestStatus);
router.post("/trial-interest", submitTrialInterestPreference);


export default router