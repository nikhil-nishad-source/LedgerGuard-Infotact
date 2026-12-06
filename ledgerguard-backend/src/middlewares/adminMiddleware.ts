import { Response, NextFunction } from "express";
import { AuthRequest } from "./authMiddleware";

export const superAdminProtect = (req: AuthRequest, res: Response, next: NextFunction) => {
  // Note: User ka role humein JWT se lena hoga ya DB se check karna hoga.
  // Filhal hum JWT mein role daal rahe hain (Step 3 mein dekhte hain)
  const userRole = (req as any).user?.role; 

  if (userRole !== 'superadmin') {
    res.status(403).json({ message: "Access denied. Super Admin only." });
    return;
  }
  next();
};