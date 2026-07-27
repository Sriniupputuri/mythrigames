import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { protect } from "../middleware/auth";
import { asyncHandler } from "../middleware/asyncHandler";

const router = Router();

const signToken = (id: string) =>
  jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: 60 * 60 * 24 * 7, // 7 days in seconds
  });

// Shared by Google/Facebook/Discord sign-in: find an existing account by provider
// id or email, link the provider id if missing, or create a brand new account.
async function findOrCreateSocialUser(
  provider: "googleId" | "facebookId" | "discordId",
  providerId: string,
  email: string,
  name?: string
) {
  const user = await User.findOne({ $or: [{ [provider]: providerId }, { email }] });
  if (user) {
    if (!user[provider]) {
      user[provider] = providerId;
      await user.save();
    }
    return user;
  }

  const base = (name || email.split("@")[0]).replace(/[^a-zA-Z0-9]/g, "").slice(0, 16) || "player";
  let username = base;
  let suffix = 0;
  while (await User.findOne({ username })) {
    suffix += 1;
    username = `${base}${suffix}`.slice(0, 20);
  }
  return User.create({ username, email, [provider]: providerId, role: "user" });
}

// POST /api/auth/register
router.post(
  "/register",
  [
    body("username").trim().isLength({ min: 3, max: 20 }).withMessage("Username must be 3–20 characters"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ message: errors.array()[0].msg });
      return;
    }
    const { username, email, password } = req.body;
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      res.status(409).json({ message: existing.email === email ? "Email already in use" : "Username already taken" });
      return;
    }
    const user = await User.create({ username, email, password });
    const token = signToken(user._id.toString());
    res.status(201).json({ token, user });
  })
);

// POST /api/auth/login
router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").notEmpty(),
  ],
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ message: "Invalid email or password" });
      return;
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    const token = signToken(user._id.toString());
    res.json({ token, user });
  })
);

// POST /api/auth/google — sign in or register using a Google OAuth2 access token
router.post("/google", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { accessToken } = req.body as { accessToken?: string };
  if (!accessToken) {
    res.status(400).json({ message: "Missing Google access token" });
    return;
  }

  let email: string | undefined;
  let googleId: string | undefined;
  let name: string | undefined;
  try {
    // Confirm the token was actually issued for our app before trusting it
    const tokenInfoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!tokenInfoRes.ok) throw new Error("invalid token");
    const tokenInfo = (await tokenInfoRes.json()) as { aud?: string };
    if (tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID) throw new Error("audience mismatch");

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) throw new Error("failed to fetch profile");
    const profile = (await profileRes.json()) as { sub?: string; email?: string; name?: string };
    email = profile.email;
    googleId = profile.sub;
    name = profile.name;
  } catch {
    res.status(401).json({ message: "Invalid Google access token" });
    return;
  }
  if (!email || !googleId) {
    res.status(401).json({ message: "Google account has no verified email" });
    return;
  }

  const user = await findOrCreateSocialUser("googleId", googleId, email, name);
  const token = signToken(user._id.toString());
  res.json({ token, user });
}));

// POST /api/auth/facebook — sign in or register using a Facebook OAuth access token
router.post("/facebook", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { accessToken } = req.body as { accessToken?: string };
  if (!accessToken) {
    res.status(400).json({ message: "Missing Facebook access token" });
    return;
  }

  let email: string | undefined;
  let facebookId: string | undefined;
  let name: string | undefined;
  try {
    // Confirm the token was actually issued for our app before trusting it
    const appToken = `${process.env.FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`;
    const debugRes = await fetch(
      `https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(accessToken)}&access_token=${encodeURIComponent(appToken)}`
    );
    if (!debugRes.ok) throw new Error("invalid token");
    const debugInfo = (await debugRes.json()) as { data?: { app_id?: string; is_valid?: boolean } };
    if (!debugInfo.data?.is_valid || debugInfo.data.app_id !== process.env.FACEBOOK_APP_ID) {
      throw new Error("audience mismatch");
    }

    const profileRes = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`
    );
    if (!profileRes.ok) throw new Error("failed to fetch profile");
    const profile = (await profileRes.json()) as { id?: string; email?: string; name?: string };
    email = profile.email;
    facebookId = profile.id;
    name = profile.name;
  } catch {
    res.status(401).json({ message: "Invalid Facebook access token" });
    return;
  }
  if (!email || !facebookId) {
    res.status(401).json({ message: "Facebook account has no verified email — grant email access and try again" });
    return;
  }

  const user = await findOrCreateSocialUser("facebookId", facebookId, email, name);
  const token = signToken(user._id.toString());
  res.json({ token, user });
}));

// POST /api/auth/discord — sign in or register using a Discord OAuth2 authorization code
router.post("/discord", asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { code, redirectUri } = req.body as { code?: string; redirectUri?: string };
  if (!code || !redirectUri) {
    res.status(400).json({ message: "Missing Discord authorization code" });
    return;
  }

  let email: string | undefined;
  let discordId: string | undefined;
  let name: string | undefined;
  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID as string,
        client_secret: process.env.DISCORD_CLIENT_SECRET as string,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });
    if (!tokenRes.ok) throw new Error("invalid code");
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) throw new Error("no access token");

    const profileRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileRes.ok) throw new Error("failed to fetch profile");
    const profile = (await profileRes.json()) as {
      id?: string;
      email?: string;
      verified?: boolean;
      username?: string;
      global_name?: string;
    };
    if (profile.verified) email = profile.email;
    discordId = profile.id;
    name = profile.global_name || profile.username;
  } catch {
    res.status(401).json({ message: "Invalid Discord authorization code" });
    return;
  }
  if (!email || !discordId) {
    res.status(401).json({ message: "Discord account has no verified email" });
    return;
  }

  const user = await findOrCreateSocialUser("discordId", discordId, email, name);
  const token = signToken(user._id.toString());
  res.json({ token, user });
}));

// GET /api/auth/me
router.get("/me", protect, (req: Request, res: Response): void => {
  res.json(req.user);
});

// POST /api/auth/admin-login — same credential check as /login, but rejects non-admin accounts
router.post(
  "/admin-login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").notEmpty(),
  ],
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ message: "Invalid email or password" });
      return;
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    if (user.role !== "admin") {
      res.status(403).json({ message: "This account does not have admin access" });
      return;
    }
    const token = signToken(user._id.toString());
    res.json({ token, user });
  })
);

export default router;
