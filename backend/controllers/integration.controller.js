import jwt from "jsonwebtoken";
import { google } from "googleapis";
import Integration from "../models/integration.model.js";
import { encrypt, decrypt } from "../utils/crypto.js";

function googleClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

export async function getIntegrations(req, res, next) {
  try {
    const googleIntegration = await Integration.findOne({
      userId: req.user._id,
      provider: "google",
    });
    const instagramIntegration = await Integration.findOne({
      userId: req.user._id,
      provider: "instagram",
    });
    res.json({
      gmail: {
        connected: Boolean(googleIntegration),
        accountName: googleIntegration?.accountName || "",
      },
      calendar: {
        connected: Boolean(googleIntegration),
        accountName: googleIntegration?.accountName || "",
      },
      instagram: {
        connected: Boolean(instagramIntegration),
        accountName: instagramIntegration?.accountName || "",
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function connectIntegration(req, res, next) {
  try {
    const { provider } = req.params;
    if (!["google", "instagram"].includes(provider)) {
      return res.status(404).json({ message: "Integration provider not found" });
    }
    const state = jwt.sign(
      { userId: req.user._id.toString(), provider },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    if (provider === "google") {
      const oauth2 = googleClient();
      const url = oauth2.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: [
          "https://www.googleapis.com/auth/gmail.readonly",
          "https://www.googleapis.com/auth/gmail.send",
          "https://www.googleapis.com/auth/calendar",
          "https://www.googleapis.com/auth/userinfo.email",
        ],
        state,
      });
      return res.json({ url });
    }

    const params = new URLSearchParams({
      client_id: process.env.META_APP_ID || "",
      redirect_uri: process.env.META_REDIRECT_URI || "",
      scope: "instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement",
      response_type: "code",
      state,
    });
    res.json({ url: `https://www.facebook.com/v20.0/dialog/oauth?${params}` });
  } catch (error) {
    next(error);
  }
}

export async function googleCallback(req, res, next) {
  try {
    const payload = jwt.verify(req.query.state, process.env.JWT_SECRET);
    if (payload.provider !== "google") {
      return res.status(400).json({ message: "Invalid OAuth state" });
    }
    const oauth2 = googleClient();
    const { tokens } = await oauth2.getToken(req.query.code);
    oauth2.setCredentials(tokens);
    const oauth2Api = google.oauth2({ version: "v2", auth: oauth2 });
    const profile = await oauth2Api.userinfo.get();

    await Integration.findOneAndUpdate(
      { userId: payload.userId, provider: "google" },
      {
        $set: {
          accessToken: encrypt(tokens.access_token || ""),
          refreshToken: encrypt(tokens.refresh_token || ""),
          expiryDate: tokens.expiry_date,
          accountName: profile.data.email || "",
          meta: { scopes: tokens.scope || "" },
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    res.redirect(`${process.env.CLIENT_URL || "http://localhost:3000"}/integrations`);
  } catch (error) {
    next(error);
  }
}

export async function instagramCallback(req, res, next) {
  try {
    const payload = jwt.verify(req.query.state, process.env.JWT_SECRET);
    if (!req.query.code) {
      return res.status(400).json({ message: "Instagram authorization code is missing" });
    }
    const tokenUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", process.env.META_APP_ID || "");
    tokenUrl.searchParams.set("client_secret", process.env.META_APP_SECRET || "");
    tokenUrl.searchParams.set("redirect_uri", process.env.META_REDIRECT_URI || "");
    tokenUrl.searchParams.set("code", req.query.code);
    const tokenResponse = await fetch(tokenUrl);
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
      throw new Error(tokenData.error?.message || "Instagram OAuth failed");
    }

    await Integration.findOneAndUpdate(
      { userId: payload.userId, provider: "instagram" },
      {
        $set: {
          accessToken: encrypt(tokenData.access_token),
          accountName: "Instagram Business Account",
          meta: { tokenType: tokenData.token_type || "bearer" },
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    res.redirect(`${process.env.CLIENT_URL || "http://localhost:3000"}/integrations`);
  } catch (error) {
    next(error);
  }
}

export async function disconnectIntegration(req, res, next) {
  try {
    const providerMap = { gmail: "google", google: "google", calendar: "google", instagram: "instagram" };
    const provider = providerMap[req.params.provider];
    if (!provider) {
      return res.status(404).json({ message: "Integration provider not found" });
    }
    await Integration.findOneAndDelete({ userId: req.user._id, provider });
    res.json({ message: "Integration disconnected successfully" });
  } catch (error) {
    next(error);
  }
}

export async function getGoogleClient(userId) {
  const integration = await Integration.findOne({ userId, provider: "google" });
  if (!integration) return null;
  const oauth2 = googleClient();
  oauth2.setCredentials({
    access_token: decrypt(integration.accessToken),
    refresh_token: decrypt(integration.refreshToken),
    expiry_date: integration.expiryDate,
  });
  return oauth2;
}
