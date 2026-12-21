import express from 'express'
const claimrouter = express.Router()

import { getMyClaim, submitClaim} from '../controllers/claimcontroller.js'


claimrouter.get('/:id/my-claim', getMyClaim);
claimrouter.post('/:id/claim',submitClaim);

export default claimrouter;