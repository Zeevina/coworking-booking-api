import { permissions } from "../roles.js";

export const authorizePermission = (permission) => {
    return (req, res, next) => {
        //[req.user?.role] = Frågetecknet Skyddar mot TypeError[500] om jag skulle missa authenticateToken i en route. Ger istället error 403
        const allowed = permissions[req.user?.role] ?? [];

        if (!allowed.includes(permission)) {
            return res.status(403).json({
                message: "Åtkomst nekad. Behörighet saknas!"
            });
        }

        next(); // Om rollen har rättigheten: skicka vidare till rutten
    };
};