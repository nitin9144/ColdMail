import { Router } from "express";
import { protect } from "../middleware/protect.js";
import {
  beginGoogleMcpOAuth,
  finishGoogleMcpOAuth,
  GoogleMcpOAuthProvider,
} from "../utils/googleMcpOAuth.js";
import {
  createMcpClient,
  getIntegrationStatus,
  setMcpServiceAvailable,
} from "../utils/mcp.js";

const router = Router();

router.get("/", protect, (req, res, next) => {
  try {
    res.json(getIntegrationStatus());
  } catch (error) {
    next(error);
  }
});

router.get("/:service/connect", protect, async (req, res, next) => {
  const { service } = req.params;
  if (!["gmail", "calendar"].includes(service)) {
    return res.status(404).json({ message: "Integration not found" });
  }

  let client;
  try {
    const status = getIntegrationStatus()[service];
    if (!status.configured) {
      return res.status(400).json({
        message: `Set the ${service.toUpperCase()} MCP URL, OAuth client ID, and OAuth client secret in backend/.env.`,
      });
    }

    const provider = new GoogleMcpOAuthProvider(service);
    client = createMcpClient([service], { [service]: provider });
    const toolsets = await client.listToolsets();
    const serviceAvailable = Boolean(toolsets[service]?.length);
    setMcpServiceAvailable(service, serviceAvailable);
    const forceReauthorization = req.query.reauthorize === "true";

    if (provider.authorizationUrl) {
      return res.redirect(provider.authorizationUrl.toString());
    }
    if (serviceAvailable && status.connected && !forceReauthorization) {
      return res.redirect(`${process.env.CLIENT_URL || "http://localhost:3000"}/integrations?connected=${service}`);
    }
    const authorizationUrl = await beginGoogleMcpOAuth(service);
    return res.redirect(authorizationUrl.toString());
  } catch (error) {
    next(error);
  } finally {
    if (client) await client.close();
  }
});

router.get("/:service/callback", async (req, res, next) => {
  const { service } = req.params;
  if (!["gmail", "calendar"].includes(service)) {
    return res.status(404).json({ message: "Integration not found" });
  }
  if (req.query.error) {
    return res.redirect(
      `${process.env.CLIENT_URL || "http://localhost:3000"}/integrations?oauth=denied`
    );
  }

  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  if (!code || !state) {
    return res.status(400).json({ message: "OAuth code and state are required" });
  }

  try {
    await finishGoogleMcpOAuth(service, code, state);
    setMcpServiceAvailable(service, true);
    return res.redirect(
      `${process.env.CLIENT_URL || "http://localhost:3000"}/integrations?connected=${service}`
    );
  } catch (error) {
    next(error);
  }
});

export default router;
