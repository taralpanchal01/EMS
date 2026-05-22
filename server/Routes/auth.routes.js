import {Router} from 'express'

import {
    login,
    getSession,
    changePassword
} from '../controllers/AUTH.CONTROLLER.JS'
import { protect } from '../middleware/auth'

const authRouter = Router()

authRouter.post("/login",login)
authRouter.get("/session",protect,getSession)
authRouter.post("/change-password",protect,changePassword)

export default authRouter