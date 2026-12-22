import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import {
  createUser,
  existingUser,
  createRefreshToken,
  getRefreshToken,
  revokeRefreshToken,
  logoutUser,
} from "../repository/user.repository.js";
import jwt from "jsonwebtoken";
import { generateRefreshToken, sha256 } from "../utils/auth.utils.js";
import { setTokenRevoked } from "../cache/tokenCache.js";

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { fullName, email, userRole, passwordHash, avatarUrl } =
      req.body ?? {};

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof userRole !== "string" ||
      typeof passwordHash !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !userRole.trim() ||
      !passwordHash.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "fullName, email, userRole, and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const foundUser = await existingUser(normalizedEmail);

    if (foundUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists, please try another email",
      });
    }

    const hashedPassword = await bcrypt.hash(passwordHash, 10);
    const normalizedAvatarUrl =
      typeof avatarUrl === "string" && avatarUrl.trim()
        ? avatarUrl.trim()
        : null;

    const user = await createUser({
      fullName: fullName.trim(),
      email: normalizedEmail,
      userRole: userRole.trim(),
      passwordHash: hashedPassword,
      avatarUrl: normalizedAvatarUrl,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Both email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const foundUser = await existingUser(normalizedEmail);

    if (
      !foundUser ||
      typeof foundUser.password_hash !== "string" ||
      !foundUser.password_hash
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(401).json({
        success: false,
        message: "The jwt secret is missing please tell developer to add it",
      });
    }

    const passwordCompare = await bcrypt.compare(
      password,
      foundUser.password_hash,
    );

    if (!passwordCompare) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const { password_hash: passwordHash, ...safeUser } = foundUser;

    const token = jwt.sign(
      { userId: foundUser.id, role: foundUser.user_role },
      secret,
      { expiresIn: "1d" },
    );

    const refreshToken = generateRefreshToken();
    const hashToken = sha256(refreshToken);
    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toDateString();

    await createRefreshToken(foundUser.id, hashToken, expiresAt);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: safeUser,
      token,
      refreshToken,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const refreshUserToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body ?? {};

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token not found please include it.",
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is missing.",
      });
    }

    const hashToken = sha256(refreshToken);
    const verifyRefreshToken = await getRefreshToken(hashToken);

    if (!verifyRefreshToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token.",
      });
    }

    if (verifyRefreshToken.revoked_at) {
      return res.status(500).json({
        success: false,
        message: "Refresh token has been revoked.",
      });
    }

    if (new Date(verifyRefreshToken.expires_at).getTime() <= Date.now()) {
      return res.status(401).json({
        success: false,
        message: "Refresh token has expired.",
      });
    }

    const userId = verifyRefreshToken.user_id;
    const role = verifyRefreshToken.user_role;

    const newAccessToken = jwt.sign({ userId: userId, role: role }, secret, {
      expiresIn: "1d",
    });

    const newRefreshToken = await generateRefreshToken();
    const newHashToken = sha256(newRefreshToken);
    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    await revokeRefreshToken(hashToken, newHashToken);

    await createRefreshToken(userId, newHashToken, expiresAt);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      token: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error("Refresh token error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const userLogout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body ?? {};

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Token is needed",
      });
    }

    const hashToken = sha256(refreshToken);
    await logoutUser(hashToken);

    // Revoke the token in redis
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      const accessToken = authHeader.slice(7).trim();
      if (accessToken) {
        const decoded = jwt.decode(accessToken) as { exp?: number } | null;
        await setTokenRevoked(accessToken, decoded?.exp);
      }
    }

    return res.status(200).json({
      success: true,
      message: "User Logout Successfully",
    });
  } catch (error) {
    console.log("Error", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
