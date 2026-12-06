import { Response, NextFunction } from "express";
import { AuthRequest } from "./authMiddleware";

export const superAdminProtect = (req: AuthRequest, res: Response, next: NextFunction) => {
  const userRole = req.user?.role; // <-- 'as any' hata diya

  if (userRole !== 'superadmin') {
    res.status(403).json({ message: "Access denied. Super Admin only." });
    return;
  }
  next();
};