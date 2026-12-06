// Tells TypeScript about the field requireAdmin adds to every admin request,
// so routes can use req.admin without a cast.

import type { AdminDoc } from "../models/Admin";
import type { CustomerDoc } from "../models/Customer";

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAdmin; present on every route behind it. */
      admin?: AdminDoc;
      /** Set by requireCustomer / loadCustomer (Google sign-in). */
      customer?: CustomerDoc;
    }
  }
}

export {};
