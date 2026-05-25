import {Router} from 'express'

import {
    login,
    getSession,
    changePassword
} from '../controllers/Auth.controller.js'
import { protect } from '../middleware/auth.js'

const authRouter = Router()

authRouter.post("/login",login)
authRouter.get("/session",protect,getSession)
authRouter.post("/change-password",protect,changePassword)

export default authRouter